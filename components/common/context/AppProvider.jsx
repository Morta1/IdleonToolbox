import { createContext, useEffect, useReducer, useRef, useState } from 'react';
import { firebaseRequested, loadFirebase } from '../../../firebase/lazy';
import { useRouter } from 'next/router';
import useInterval from '@hooks/useInterval';
import { getUserToken } from '../../../services/auth/google';
import { geAppleStatus } from '../../../services/auth/apple';
import { getProfile } from '../../../services/profiles';
import { setRawJson } from '@utility/helpers';
import { errorMessage, trackEvent } from '@utility/analytics';
import { readAuthHint, writeAuthHint } from '@utility/auth-hint';
import { routeNeedsAccount } from '@utility/account-routes';
import { releaseBandSlot } from '@utility/band-slot';
import { readLocalStorageValue } from '@mantine/hooks';
import { simulatedCompanionsKey } from '@components/constants';
import { parseSave } from '@utility/parseSave';
import { removeDeadStorageKeys } from '@utility/deadStorageKeys';
import { describeLoginError, toLoginError } from '@utility/loginErrors';

export const AppContext = createContext({});

export const ACTION_TYPES = {
  LOGIN: 'login',
  DATA: 'data',
  LOGOUT: 'logout',
  DISPLAYED_CHARACTERS: 'displayedCharacters',
  FILTERS: 'filters',
  SEARCH_FILTERS: 'searchFilters',
  PLANNER: 'planner',
  TRACKERS: 'trackers',
  GOD_PLANNER: 'godPlanner',
  LOGIN_ERROR: 'loginError',
  SET_LOADING: 'setLoading',
  SETTINGS: 'settings',
  HYDRATE_STORAGE: 'hydrateStorage'
};

// What the characters page shows until the player changes something: the first character with these sections. Only
// ever derived, so a first visit stores nothing; the first change stores these plus that change.
const FIRST_VISIT_SECTIONS = { Stats: true, Talents: true, Cards: true, Skills: true, Equipment: true };
const FIRST_VISIT_CHARACTERS = { all: false, 0: true };

export const savedFilters = (state) => state?.filters ?? FIRST_VISIT_SECTIONS;
export const shownCharacters = (state) => state?.displayedCharacters ?? FIRST_VISIT_CHARACTERS;

// The characters page sections to show: the saved chips plus any the quick search turned on for
// this visit, which are never written to storage
export const shownFilters = (state) => state?.searchFilters
  ? { ...savedFilters(state), ...state.searchFilters }
  : savedFilters(state);

export function appReducer(state, action) {
  const actionHandlers = {
    [ACTION_TYPES.LOGIN]: () => ({ ...state, ...action.data }),
    [ACTION_TYPES.DATA]: () => ({ ...state, ...action.data }),
    // Keeps UI preferences, drops everything else. A blocklist was tried and rotted immediately:
    // spreading state and naming the account keys to clear missed loginType/loginData, which the
    // auth poll below reads whenever waitingForAuth is set. Both login components arm that flag
    // before their fresh credentials arrive, so a second sign-in re-subscribed with the previous
    // user's uid and token. A whitelist drops any future session key by default. storageHydrated
    // rides along too, or the persist effect would skip every write after a logout.
    [ACTION_TYPES.LOGOUT]: () => {
      const { filters, displayedCharacters, trackers, godPlanner, planner, settings, storageHydrated } = state;
      return {
        filters, displayedCharacters, trackers, godPlanner, planner, settings,
        storageHydrated,
        signedIn: false,
        isLoading: false
      };
    },
    // localStorage is merged here, never during render, so the build and the first client
    // render start from the same constant.
    [ACTION_TYPES.HYDRATE_STORAGE]: () => ({ ...state, ...action.data, storageHydrated: true }),
    [ACTION_TYPES.DISPLAYED_CHARACTERS]: () => ({ ...state, displayedCharacters: action.data }),
    // A chip the player picks replaces the search's temporary ones (see shownFilters)
    [ACTION_TYPES.FILTERS]: () => ({ ...state, filters: action.data, searchFilters: undefined }),
    [ACTION_TYPES.SEARCH_FILTERS]: () => ({ ...state, searchFilters: action.data }),
    [ACTION_TYPES.PLANNER]: () => ({ ...state, planner: action.data }),
    [ACTION_TYPES.TRACKERS]: () => ({ ...state, trackers: action.data }),
    [ACTION_TYPES.GOD_PLANNER]: () => ({ ...state, godPlanner: action.data }),
    [ACTION_TYPES.LOGIN_ERROR]: () => ({ ...state, loginError: action.data }),
    [ACTION_TYPES.SET_LOADING]: () => ({ ...state, isLoading: action.data }),
    [ACTION_TYPES.SETTINGS]: () => ({ ...state, settings: action.data })
  };

  const handler = actionHandlers[action.type];
  if (!handler) {
    throw new Error(`Unhandled action type: ${action.type}`);
  }

  return handler();
}

const STORAGE_KEYS = [
  'filters',
  'displayedCharacters',
  'trackers',
  'godPlanner',
  'manualImport',
  'lastUpdated',
  'planner',
  'settings'
];

// Identical on the build machine and on the client: anything only the client can know
// (localStorage) is merged by HYDRATE_STORAGE in an effect, which the init and persist effects
// wait for via storageHydrated.
export const DEFAULT_STATE = {
  isLoading: true,
  storageHydrated: false
};

// Call only from an effect: reading storage during render would make the first client render
// differ from the export, and React answers a mismatch by re-rendering the whole page.
export const readStoredState = () => STORAGE_KEYS.reduce((state, key) => {
  try {
    const value = localStorage.getItem(key);
    if (value) {
      state[key] = JSON.parse(value);
    }
  } catch (err) {
    console.warn(`Failed to parse ${key} from localStorage:`, err);
  }
  return state;
}, {});

// A visitor with site data blocked gets a SecurityError from every localStorage touch, and the
// persist effect runs on the first render of every page, so an unguarded write would reach the
// root ErrorBoundary and take the whole site down.
export const writeStored = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to write ${key} to localStorage:`, err);
  }
};

// Same guard for the clear side: logout() calls it, so a SecurityError here would abort before
// loadEmptyAccount and leave every data page loading forever.
export const removeStored = (key, storage = 'local') => {
  try {
    (storage === 'session' ? sessionStorage : localStorage).removeItem(key);
  } catch (err) {
    console.warn(`Failed to remove ${key} from storage:`, err);
  }
};

// Pets page simulation. Only ever applied to the user's own save - a profile view or the demo
// account must show what that account really has.
const getOwnAccountParseOptions = () => ({
  simulatedCompanions: readLocalStorageValue({ key: simulatedCompanionsKey, defaultValue: [] })
});

// Waits before asking again for a save that failed to load on arrival: one dropped connection fails the reads at once.
const RESTORE_RETRY_DELAYS = [2000, 5000];

const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, DEFAULT_STATE);
  const router = useRouter();
  const [authCounter, setAuthCounter] = useState(0);
  const [waitingForAuth, setWaitingForAuth] = useState(false);
  const unsubscribeRef = useRef(null);
  // A profile that never arrived has moved the visitor to the 404: their own save lands behind it, leaving the URL alone.
  const leftProfile = useRef(false);
  // The account whose save GA was told about. The game saves every few minutes and each save lands here: reporting all
  // of them made an idle tab look like a new visit every half hour.
  const reportedSave = useRef(null);

  const handleCloudUpdate = async (
    data, 
    charNames, 
    companion, 
    guildData, 
    tournament,
    serverVars, 
    accountCreateTime, 
    uid,
    accessToken,
    updateTime
  ) => {
    // The player's own save replaces a viewed profile or the sample account, so drop both from the URL
    // (they are session params and would otherwise reload the other account).
    if (!leftProfile.current && (router?.query?.profile || router?.query?.demo)) {
      const { profile, demo, ...rest } = router.query;
      router.replace({ query: rest });
    }

    const accountCreateTimeInSeconds = accountCreateTime?.seconds;
    const lastUpdated = new Date().getTime();
    // When the save reached Firebase; lastUpdated is when it reached this page, the clock the timers count from
    const savedAt = updateTime?.toMillis?.() > 0 ? updateTime.toMillis() : undefined;

    setRawJson({
      data,
      charNames,
      companion,
      guildData,
      tournament,
      serverVars,
      accountCreateTime: accountCreateTimeInSeconds * 1000,
      lastUpdated,
      savedAt
    });

    let parsedData = await parseSave(
      data,
      charNames,
      companion,
      guildData,
      serverVars,
      accountCreateTimeInSeconds * 1000,
      tournament,
      getOwnAccountParseOptions()
    );

    localStorage.setItem('manualImport', JSON.stringify(false));

    dispatch({
      type: ACTION_TYPES.DATA,
      data: {
        ...parsedData,
        signedIn: true,
        emptyAccount: false,
        manualImport: false,
        profile: false,
        demo: false,
        lastUpdated,
        savedAt,
        tournament,
        serverVars,
        uid,
        accessToken,
        accountCreateTime: accountCreateTimeInSeconds * 1000,
        isLoading: false
      }
    });

    if (reportedSave.current !== uid && typeof window?.gtag !== 'undefined') {
      reportedSave.current = uid;
      window.gtag('event', 'save_imported', {
        event_category: 'engagement',
        event_label: 'cloud',
        value: parsedData?.characters?.length ?? 0
      });
    }

    parsedData = null;
  };

  const loadEmptyAccount = async () => {
    const parsedData = await parseSave(undefined, [], null, null, undefined, undefined, null);
    dispatch({
      type: ACTION_TYPES.DATA,
      data: { ...parsedData, signedIn: false, emptyAccount: true, isLoading: false }
    });
  };

  // An anonymous visit settles on flags alone. The empty account itself is parsed only once the
  // visitor is on a route that reads it (the effect below), so wiki and other static pages never
  // download the parsers and website-data.
  const markAnonymous = () => {
    dispatch({
      type: ACTION_TYPES.DATA,
      data: { signedIn: false, emptyAccount: true, isLoading: false }
    });
  };

  const signOutEmptyAccount = async () => {
    try {
      const { userSignOut } = await loadFirebase();
      await userSignOut();
      writeAuthHint('no');
    } catch (err) {
      console.warn('Sign-out skipped:', err);
    }
  };

  const logout = async (manualImport, data) => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }

    // Firebase loads on demand, so an anonymous visitor has nothing to sign out of. Never throw
    // here: this runs from handleUnauthenticatedUser's catch, and an error before dispatch(LOGOUT)
    // and loadEmptyAccount would leave every data page loading forever.
    if (firebaseRequested()) {
      try {
        const { userSignOut } = await loadFirebase();
        userSignOut();
      } catch (err) {
        console.warn('Sign-out skipped:', err);
      }
    }

    reportedSave.current = null;
    if (typeof window?.gtag !== 'undefined') {
      window.gtag('event', 'logout', {
        action: 'logout',
        category: 'engagement',
        value: 1
      });
    }
    
    removeStored('charactersData');
    removeStored('rawJson', 'session');
    // The save a player pasted stays: only the session goes.
    dispatch(manualImport ? { type: ACTION_TYPES.DATA, data } : { type: ACTION_TYPES.LOGOUT });
    writeAuthHint('no');
    setWaitingForAuth(false);

    if (manualImport) return;

    await loadEmptyAccount();
  };

  // The init effect below is held off by its own `state.storageHydrated` guard, not by this
  // effect's position: dispatching here flips the flag and re-runs it with the stored values.
  useEffect(() => {
    removeDeadStorageKeys();
    dispatch({ type: ACTION_TYPES.HYDRATE_STORAGE, data: readStoredState() });
  }, []);

  useEffect(() => {
    if (!router.isReady || !state.storageHydrated) return;

    // The page's links lead on from where this lands, so the visitor carries on as themselves: as a guest, or with their
    // own save. Left with no account at all, every data page behind those links would wait forever.
    const leaveProfile = async (navigate, reason, as) => {
      leftProfile.current = true;
      await navigate({ pathname: '/404', query: { reason, name: router?.query?.profile } }, as);
      await handleUnauthenticatedUser();
    };

    const handleProfile = async () => {
      try {
        const content = await getProfile({ mainChar: router?.query?.profile });
        if (!content) {
          trackEvent('import_failed', { import_source: 'profile', error_message: 'No such profile' });
          // Masked with a bare `as`: the 404 still reads reason/name off router.query (Next derives
          // it from the href, not from `as`), but the address bar stays /404. Spelling them into the
          // URL put them in router.query for every link built afterwards, which is how Search Console
          // ended up with hundreds of /leaderboards?reason=profile&name=... duplicates.
          await leaveProfile(router.push, 'profile', '/404');
          return;
        }

        let parsedData;

        if (!Object.keys(content).includes('serverVars')) {
          parsedData = await parseSave(content);
        } else {
          const { data, charNames, companion, guildData, serverVars, lastUpdated, accountCreateTime, tournament } = content;
          parsedData = await parseSave(data, charNames, companion, guildData, serverVars, accountCreateTime, tournament);
          const timestamp = lastUpdated || new Date().getTime();

          parsedData = { ...parsedData, lastUpdated: timestamp };

          setRawJson({
            data,
            charNames,
            companion,
            guildData,
            serverVars,
            accountCreateTime,
            tournament,
            lastUpdated: timestamp
          });
        }

        localStorage.setItem('manualImport', 'false');
        const lastUpdated = parsedData?.lastUpdated || new Date().getTime();
        // Skip only on an explicit 'no': an absent hint means undecided, and treating that as
        // anonymous would show a signed-in visitor "Login" with no way back to their account.
        const askedFirebase = readAuthHint() !== 'no';
        const user = askedFirebase ? await (await loadFirebase()).checkUserStatus() : null;
        // Only on the branch that actually asked, and only ever 'no': nothing subscribes here, so
        // 'yes' would be a claim this path never verified.
        if (askedFirebase && !user) writeAuthHint('no');

        dispatch({
          type: ACTION_TYPES.DATA,
          data: {
            ...parsedData,
            profile: true,
            manualImport: false,
            signedIn: !!user,
            emptyAccount: false,
            lastUpdated,
            isLoading: false
          }
        });

        if (typeof window?.gtag !== 'undefined') {
          window.gtag('event', 'save_imported', {
            event_category: 'engagement',
            event_label: 'profile',
            value: parsedData?.characters?.length ?? 0
          });
        }
      } catch (err) {
        console.error('Failed to load data from profile api', err);
        trackEvent('import_failed', { import_source: 'profile', error_message: errorMessage(err) });
        // The address stays the link the visitor followed, so a reload asks again: the page's Retry, or the browser's.
        await leaveProfile(router.replace, 'profile-failed', router.asPath);
      }
    };

    const handleDemoData = async () => {
      const demoJson = (await import('../../../data/raw.json')).default;
      const { data, charNames, companion, guildData, serverVars, lastUpdated, accountCreateTime, tournament } = demoJson;
      const timestamp = lastUpdated || new Date().getTime();

      // The demo save carries a tournament doc snapshot too; without it the tournament page (and its
      // Pet Mart rotation) reads as an account that never entered one.
      const parsedData = await parseSave(data, charNames, companion, guildData, serverVars, accountCreateTime, tournament ?? null);
      dispatch({
        type: ACTION_TYPES.DATA,
        data: {
          ...parsedData,
          serverVars,
          lastUpdated: timestamp,
          demo: true,
          emptyAccount: false,
          isLoading: false
        }
      });

      if (typeof window?.gtag !== 'undefined') {
        window.gtag('event', 'save_imported', {
          event_category: 'engagement',
          event_label: 'demo',
          value: parsedData?.characters?.length ?? 0
        });
      }
    };

    const restoreSession = async (subscribe, user, attempt = 0) => {
      try {
        return await subscribe(user?.uid, user?.accessToken, handleCloudUpdate);
      } catch (error) {
        const delay = RESTORE_RETRY_DELAYS[attempt];
        if (error?.code !== 'SAVE_LOAD_FAILED' || delay === undefined) throw error;
        await new Promise((resolve) => setTimeout(resolve, delay));
        // The visitor signed in from the dialog meanwhile
        if (unsubscribeRef.current) return unsubscribeRef.current;
        return restoreSession(subscribe, user, attempt + 1);
      }
    };

    const handleUnauthenticatedUser = async () => {
      let hadSession = false;
      try {
        // 'no' is only ever written after firebase itself reported no session, or on logout, so
        // a visitor carrying it has nothing to restore and skips the SDK download. Absent is
        // undecided: ask firebase.
        if (readAuthHint() === 'no') {
          markAnonymous();
          return;
        }
        const { checkUserStatus, subscribe } = await loadFirebase();
        const user = await checkUserStatus();
        // Written the moment firebase answers, never after subscribe: subscribe throws by design
        // on "No characters found", which would leave a signed-in visitor marked 'no' and skipping
        // the SDK on every later visit.
        writeAuthHint(user ? 'yes' : 'no');
        hadSession = !!user;
        // No guest's band is coming. Closed now, over the loader: in the save's commit it would move with the whole page.
        if (user) releaseBandSlot();
        if (!state?.account && user) {
          unsubscribeRef.current = await restoreSession(subscribe, user);
        } else if (!user) {
          markAnonymous();
        } else {
          await loadEmptyAccount();
        }
      } catch (error) {
        console.error(error);
        dispatch({ type: ACTION_TYPES.SET_LOADING, data: false });
        const loginError = toLoginError(error);
        const noCharacters = loginError.code === 'NO_CHARACTERS';
        if (noCharacters) {
          await logout();
        } else {
          // Neither the session nor the hint is touched: anything can land here (blocked SDK download, offline
          // first paint, firebase outage), and signing out would cost the visitor a valid session.
          removeStored('rawJson', 'session');
          await loadEmptyAccount();
        }
        // Only a visitor who had a session hears about it: a failed SDK download says nothing
        // about whether anyone was signed in.
        if (hadSession) {
          dispatch({
            type: ACTION_TYPES.DATA,
            data: { loginNotice: noCharacters ? loginError : describeLoginError('SAVE_LOAD_FAILED') }
          });
        }
      }
    };

    const initializeApp = async () => {
      if (router?.query?.profile) {
        await handleProfile();
      } else if (router?.query?.demo) {
        await handleDemoData();
      } else if (!state?.signedIn) {
        await handleUnauthenticatedUser();
      } else {
        dispatch({ type: ACTION_TYPES.SET_LOADING, data: false });
      }
    };

    initializeApp();

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [router.isReady, state.storageHydrated]);

  // Parses the anonymous visitor's empty account on the first route that reads it: on landing, or
  // on a client-side navigation from a static page. Once per anonymous session.
  const emptyParseRequested = useRef(false);
  useEffect(() => {
    if (!state.emptyAccount) {
      emptyParseRequested.current = false;
      return;
    }
    if (state.account || emptyParseRequested.current || !routeNeedsAccount(router.pathname)) return;
    emptyParseRequested.current = true;
    loadEmptyAccount();
  }, [state.emptyAccount, state.account, router.pathname]);

  useEffect(() => {
    // Nothing to persist until storage has been merged in: before that, every value here is
    // DEFAULT_STATE, and writing it would wipe what the visitor saved.
    if (!state.storageHydrated) return;

    if (state?.filters) {
      writeStored('filters', state.filters);
    }
    if (state?.displayedCharacters) {
      writeStored('displayedCharacters', state.displayedCharacters);
    }
    if (state?.planner) {
      writeStored('planner', state.planner);
    }
    if (state?.trackers) {
      writeStored('trackers', state.trackers);
    }
    if (state?.godPlanner) {
      writeStored('godPlanner', state.godPlanner);
    }
    if (state?.manualImport) {
      writeStored('manualImport', state.manualImport);
    }
  }, [
    state?.trackers,
    state?.filters,
    state?.displayedCharacters,
    state?.planner,
    state?.manualImport,
    state?.godPlanner
  ]);

  if (!waitingForAuth && authCounter !== 0) {
    setAuthCounter(0);
  }

  useInterval(
    async () => {
      try {
        if (state?.signedIn) return;
        
        let id_token, uid, accessToken;
        
        if (state?.loginType === 'steam') {
          const { signInWithCustom } = await loadFirebase();
          const userData = await signInWithCustom(state?.loginData?.token);
          accessToken = userData?.accessToken;
          id_token = userData?.accessToken;
          uid = userData?.uid;
        } else if (state?.loginType === 'email') {
          id_token = state?.loginData?.accessToken;
          uid = state?.loginData?.uid;
          accessToken = id_token;
        } else {
          if (state?.loginType === 'apple') {
            const appleCredential = await geAppleStatus(state?.loginData);
            if (appleCredential?.id_token) {
              id_token = appleCredential;
            }
          } else if (state?.loginType === 'google') {
            // Anything else (a poll armed a tick before loginType landed) falls through to the
            // counter checks below instead of hitting google with an undefined device code.
            const user = (await getUserToken(state?.loginData?.deviceCode)) || {};
            id_token = user?.id_token;

            if (!id_token && user?.error && user.error !== 'authorization_pending' && user.error !== 'slow_down') {
              const code = user.error === 'access_denied'
                ? 'GOOGLE_CANCELLED'
                : user.error === 'expired_token' ? 'LOGIN_CODE_EXPIRED' : 'GOOGLE_UNREACHABLE';
              setWaitingForAuth(false);
              dispatch({ type: ACTION_TYPES.LOGIN_ERROR, data: describeLoginError(code) });
              return;
            }
          }
          if (id_token) {
            const { signInWithToken } = await loadFirebase();
            const userData = await signInWithToken(id_token, state?.loginType);
            uid = userData?.uid;
            // The profile upload needs Firebase's own token: google's is not the one the worker reads, and apple's
            // has no user_id, so an upload right after either sign-in was refused until a reload.
            accessToken = userData?.accessToken;
          }
        }

        if (id_token) {
          // Before subscribe, not after: the sign-in has already resolved, and subscribe can throw
          // on an account with no characters, which would leave a signed-in visitor marked 'no'.
          writeAuthHint('yes');
          const { subscribe } = await loadFirebase();
          const unsub = await subscribe(uid, accessToken, handleCloudUpdate);
          unsubscribeRef.current = unsub;

          if (typeof window?.gtag !== 'undefined') {
            window.gtag('event', 'login', {
              action: 'login',
              category: 'engagement',
              // GA's own field for a login's method; `value` takes numbers only, so the method never showed there.
              // 'email-password' is the label older reports already use for email sign-ins.
              method: state?.loginType === 'email' ? 'email-password' : state?.loginType
            });
          }
          
          setWaitingForAuth(false);
          setAuthCounter(0);
        } else if (state?.loginData?.expiresAt && Date.now() > state.loginData.expiresAt) {
          setWaitingForAuth(false);
          dispatch({ type: ACTION_TYPES.LOGIN_ERROR, data: describeLoginError('LOGIN_CODE_EXPIRED') });
        } else if (!state?.loginData?.expiresAt && authCounter > 12) {
          setWaitingForAuth(false);
          dispatch({ type: ACTION_TYPES.LOGIN_ERROR, data: describeLoginError('LOGIN_TIMEOUT') });
        }

        setAuthCounter((counter) => counter + 1);
      } catch (error) {
        console.error('Error during authentication:', error);
        setWaitingForAuth(false);
        setAuthCounter(0);
        const loginError = toLoginError(error);
        // Signed in to an account with no save: drop that session, or the next visit restores it
        // only to log out again.
        if (loginError.code === 'NO_CHARACTERS') {
          await signOutEmptyAccount();
        }
        dispatch({ type: ACTION_TYPES.LOGIN_ERROR, data: loginError });
      }
    },
    waitingForAuth ? (authCounter === 0 ? 1000 : 5000) : null
  );

  // Re-runs the parsers over the cached raw save so a companion simulation change takes effect
  // without a round trip to the cloud. Without a cached save there's nothing to re-parse, so fall
  // back to a reload, which re-fetches and picks up the new setting on the way in.
  const reparseOwnAccount = async () => {
    let rawJson;
    try {
      rawJson = JSON.parse(sessionStorage.getItem('rawJson'));
    } catch (err) {
      console.warn('Could not read cached raw save:', err);
    }

    if (!rawJson?.data) {
      window.location.reload();
      return;
    }

    dispatch({ type: ACTION_TYPES.SET_LOADING, data: true });
    const { data, charNames, companion, guildData, serverVars, accountCreateTime, tournament, lastUpdated, savedAt } = rawJson;
    const parsedData = await parseSave(data, charNames, companion, guildData, serverVars, accountCreateTime, tournament,
      getOwnAccountParseOptions());

    dispatch({
      type: ACTION_TYPES.DATA,
      data: {
        ...parsedData,
        lastUpdated: lastUpdated ?? state?.lastUpdated,
        savedAt: savedAt ?? state?.savedAt,
        isLoading: false
      }
    });
  };

  const providerValue = {
    state,
    dispatch,
    logout,
    waitingForAuth,
    setWaitingForAuth,
    reparseOwnAccount
  };

  return (
    <AppContext.Provider value={providerValue}>
      {children}
    </AppContext.Provider>
  );
};

export default AppProvider;
