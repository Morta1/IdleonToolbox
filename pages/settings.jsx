import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '@components/common/context/AppProvider';
import { PreferencesContext } from '@components/common/context/PreferencesProvider';
import useFormatDate from '@hooks/useFormatDate';
import useNow from '@hooks/useNow';
import { useThemeMode } from '@components/common/NavBar/ThemeRows';
import {
  Box,
  Button,
  Checkbox,
  Collapse,
  Container,
  FormControlLabel,
  Stack,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { NextSeo } from 'next-seo';
import {
  IconDatabase,
  IconDownload,
  IconPalette,
  IconUserCircle
} from '@tabler/icons-react';
import { styled } from '@mui/material/styles';
import Notice from '@components/common/Notice';
import Panel from '@components/common/cards/Panel';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { useRouter } from 'next/router';
import { isValid } from 'date-fns';
import { deleteProfile, getProfileStatus } from '../services/profiles';
import useProfileUpload, { HOUR_MS, isShown } from '@hooks/useProfileUpload';
import { currentToken } from '../firebase/lazy';
import { expandLeaderboardInfo } from '../services/leaderboardInfo';
import { copyForSupport, copyRawData, downloadFile, formatNum, sortKeys } from '@utility/helpers';
import { buildBackup, readBackup, restoreBackup } from '@utility/settingsBackup';
import FileUploadButton from '@components/common/DownloadButton';
import RestoreSettingsDialog from '@components/settings/RestoreSettingsDialog';
import { formatGame } from '@utility/gameNotation';
import { errorMessage } from '@utility/analytics';
import { CLIPBOARD_ERROR_MESSAGE, copyText } from '@utility/clipboard';
import { notify } from '@components/common/Overlays/notify';
import AppDialog from '@components/common/Overlays/AppDialog';
import Timer from '@components/common/Timer';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { readLocalStorageValue, useLocalStorage } from '@mantine/hooks';

const WAIT_TIME = HOUR_MS;
const NOT_A_BACKUP = 'That file is not an Idleon Toolbox settings backup';

// Off is no longer a choice (a profile that should not show is deleted), but an upload made as Off is still named.
const ACCESS_LABELS = { off: 'Off', public: 'Public', anonymous: 'Anonymous' };
// Shown under the control for the value picked, so it is read before the Upload button below it.
const ACCESS_DESCRIPTIONS = {
  public: "Anyone with your character's name can view it.",
  anonymous: 'Only people with your anonymous ID can view it.'
};

// A light line between options gives the eye a path from a label across to its control at the panel's far side.
const OPTIONS_SX = { px: 2, '& > * + *': { borderTop: 1, borderColor: 'divider' } };

const SettingRow = ({ label, description, children }) => (
  <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }}
         justifyContent="space-between" gap={1} sx={{ py: 1.5 }}>
    <Stack sx={{ minWidth: 0 }}>
      <Typography variant="body2" component="div" sx={{ fontWeight: 'fontWeightMedium' }}>{label}</Typography>
      {description && <Typography variant="body2" color="text.secondary" component="div">{description}</Typography>}
    </Stack>
    {children}
  </Stack>
);


// Computed only while its dialog is open: it runs getMaxDamage per character, and a section that throws there stays inside
// the dialog. Lane A where the game has a key for the number (TotalStats, Player*, the villagers'
// Holes.VillagerExpPerHour, Summoning.TomePTS: each read in N.js); whole for what the game counts.
const StatsDialogBody = ({ account, characters }) => {
  const {
    dropRate, defence, accuracy, hp, mp, logBook, totalShinyLevels, slab, greenMushroomKills, totalBoats, totalTomePoints,
    highestVillagerExpPerHour, totalVillagerExpPerHour
  } = expandLeaderboardInfo(account, characters);
  const rows = [
    ['Drop rate', `${formatGame(dropRate, 'TotalStats.Drop_Rarity')}x`],
    ['Defence', formatGame(defence, 'TotalStats.Defence')],
    ['Accuracy', formatGame(accuracy, 'PlayerAccTot')],
    ['HP', formatNum(hp)],
    ['MP', formatNum(mp)],
    ['Log book', formatNum(logBook, 'whole')],
    ['Total shiny levels', formatNum(totalShinyLevels, 'whole')],
    ['Slab', formatNum(slab, 'whole')],
    ['Green mushroom kills', formatNum(greenMushroomKills, 'whole')],
    ['Total boat levels', formatNum(totalBoats, 'whole')],
    ['Total tome points', formatGame(totalTomePoints, 'Summoning.TomePTS')],
    ['Highest villager EXP per hour', formatGame(highestVillagerExpPerHour, 'Holes.VillagerExpPerHour')],
    ['Total villager EXP per hour', formatGame(totalVillagerExpPerHour, 'Holes.VillagerExpPerHour')]
  ];
  return <Stack sx={{ mx: -2, '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
    {rows.map(([label, value]) => <Panel.KV key={label} label={label} value={value}/>)}
  </Stack>;
};

const ButtonStyle = styled(Button)`
  text-transform: none;
`;

const Settings = () => {
  const router = useRouter();
  const { state } = useContext(AppContext);
  const { dateFormat, setDateFormat, timeFormat, setTimeFormat } = useContext(PreferencesContext);
  const { mode, setMode } = useThemeMode();
  const formatDate = useFormatDate();

  // Profile management state
  const [showClearOptions, setShowClearOptions] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const {
    upload, lastUpload, lastUploadAccess, lastUploadParticipation, lastUploadTrigger, anonId, autoUpload, setAutoUpload,
    autoHours, autoFailed, setShown, adopt
  } = useProfileUpload();
  const [, , removeLastUpload] = useLocalStorage({ key: `${state?.uid}/lastUpload` });
  const [, , removeAnonId] = useLocalStorage({ key: `${state?.uid}/anonId` });
  const [, , removeLastUploadAccess] = useLocalStorage({ key: `${state?.uid}/lastUploadAccess` });
  const [, , removeLastUploadParticipation] = useLocalStorage({ key: `${state?.uid}/lastUploadParticipation` });
  const now = useNow(10000);
  // The hour is the worker's wait after an upload by hand; an automatic upload does not start it.
  const isDisabled = Boolean(lastUpload) && lastUploadTrigger !== 'auto' && now > 0 && (WAIT_TIME - (now - lastUpload)) > 0;
  // No default: nothing is picked until the player picks. A stored 'off' (the old third choice) reads as nothing picked.
  const [storedAccess, setProfileAccess] = useLocalStorage({ key: 'data:profileAccess' });
  const profileAccess = ACCESS_DESCRIPTIONS[storedAccess] ? storedAccess : null;
  const [leaderboardParticipation, setLeaderboardParticipation] = useLocalStorage({
    key: 'data:leaderboardParticipation',
    defaultValue: 'off'
  });
  const [removeGemsInfo, setRemoveGemsInfo] = useLocalStorage({ key: 'data:removeGemsInfo', defaultValue: true });
  const [, setMigrated] = useLocalStorage({ key: 'profileAccess:migrated' });
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  // What the server holds for this account. undefined until it answers: the Delete row waits for a yes.
  const [serverProfile, setServerProfile] = useState();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  // The backup a picked file holds, while its dialog is open
  const [backup, setBackup] = useState(null);
  const [restoreError, setRestoreError] = useState(null);

  // Not on the token: it is renewed every hour, and the request fetches a current one itself.
  useEffect(() => {
    if (!state?.signedIn || !state?.uid) return;
    let cancelled = false;
    currentToken(state?.accessToken)
      .then(({ token, source }) => getProfileStatus(token, source))
      .then((res) => {
        if (cancelled) return;
        setServerProfile(res);
        adopt(res);
        // Nothing picked in this browser yet: show what the account is uploaded as, not an empty choice.
        if (res?.exists && isShown(res.profileAccess) && !readLocalStorageValue({ key: 'data:profileAccess' })) {
          setProfileAccess(res.profileAccess);
          setLeaderboardParticipation(res.leaderboardParticipation === 'on' ? 'on' : 'off');
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [state?.signedIn, state?.uid]);

  // One-time migration: derive new profileAccess + leaderboardParticipation
  // from the old profileVisibility + leaderboardConsent localStorage keys.
  useEffect(() => {
    if (readLocalStorageValue({ key: 'profileAccess:migrated' })) return;
    setMigrated('1');

    let oldConsent = readLocalStorageValue({ key: 'data:leaderboardConsent' });
    const oldVis = readLocalStorageValue({ key: 'data:profileVisibility' });

    // Normalize legacy boolean consent
    if (oldConsent === true) oldConsent = 'public';
    if (oldConsent === false) oldConsent = 'off';
    if (oldConsent == null) oldConsent = 'off';

    let newAccess;
    let newParticipation;
    if (oldConsent === 'anonymous') {
      newAccess = 'anonymous';
      newParticipation = 'on';
    } else if (oldVis === 'off') {
      newAccess = 'off';
      newParticipation = 'off';
    } else if (oldConsent === 'public') {
      newAccess = 'public';
      newParticipation = 'on';
    } else if (oldVis === 'on') {
      newAccess = 'public';
      newParticipation = 'off';
    } else {
      newAccess = 'off';
      newParticipation = 'off';
    }

    setProfileAccess(newAccess);
    setLeaderboardParticipation(newParticipation);
  }, []);

  // The snackbar says how the copy went, so it shows once the write has resolved.
  const runCopy = async (copy, successMessage) => {
    let copied = false;
    try {
      copied = await copy();
    } catch (err) {
      console.error(err);
    }
    notify(copied ? successMessage : CLIPBOARD_ERROR_MESSAGE);
  };

  const handleCopyITRaw = async () => {
    await runCopy(() => copyForSupport(state?.account, state?.characters), 'Copied to clipboard');
  };

  const handleCopyRaw = async () => {
    await runCopy(() => copyRawData(), 'Copied to clipboard');
  };

  const handleCopyLink = async () => {
    const charName = state?.characters?.[0]?.name;
    if (!charName) return;
    await runCopy(() => copyText(`${process.env.NEXT_PUBLIC_IT_URL}/account/misc/general?profile=${encodeURIComponent(charName)}`), 'Copied the profile link');
  };

  const handleStorageClear = (keys) => {
    keys.forEach((storageKey) => {
      if (storageKey === 'all') {
        Object.keys(localStorage).forEach(k => {
          if (!k.includes('lastUpload')) {
            localStorage.removeItem(k);
          }
        });
      } else if (storageKey === 'last-upload-time') {
        removeLastUpload();
        removeLastUploadAccess();
        removeLastUploadParticipation();
      } else {
        localStorage.removeItem(storageKey);
        if (storageKey === 'trackers') localStorage.removeItem('trackers-legacy-backup');
      }
    });
    router.reload();
  };

  const handleBackup = () => {
    const data = buildBackup(localStorage);
    downloadFile(JSON.stringify(data, null, 2), `idleon-toolbox-settings-${data.exportedAt.slice(0, 10)}.json`);
  };

  const handleBackupFile = (data) => {
    const read = readBackup(data, localStorage);
    if (!read) {
      notify(NOT_A_BACKUP);
    } else if (read.groups.length === 0) {
      notify('That backup holds no settings');
    } else {
      setRestoreError(null);
      setBackup(read);
    }
  };

  const handleRestore = (groupIds) => {
    const result = restoreBackup(backup, groupIds, localStorage);
    if (result.ok) {
      router.reload();
    } else {
      setRestoreError('This browser could not save the settings, so nothing was changed.');
    }
  };

  const handleUpdate = async () => {
    setUploaded(false);
    if (lastUpload && (WAIT_TIME - (Date.now() - lastUpload)) >= 0) return;
    setLoading(true);
    setError('');
    try {
      await upload({ profileAccess, leaderboardParticipation, removeGems: removeGemsInfo });
      setUploaded(true);
      setServerProfile({ exists: true });
    } catch (err) {
      setError(err);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      const { token, source } = await currentToken(state?.accessToken);
      await deleteProfile(token, source);
      setServerProfile({ exists: false });
      setShown('no');
      setAutoUpload(false);
      setUploaded(false);
      // The hour between uploads stays on the server, so the time stays here; what the upload was sent as goes.
      removeAnonId();
      removeLastUploadAccess();
      removeLastUploadParticipation();
      notify('Profile deleted');
    } catch (err) {
      setDeleteError(err);
    }
    setDeleting(false);
    setDeleteOpen(false);
  };

  // A guest can still set the date and time formats. isLoading is true on the export and the first render, so the note
  // never flashes at an account that is still loading, and both renders match.
  const hasAccount = Boolean(state?.signedIn || state?.profile || state?.manualImport || state?.demo);
  const effectiveParticipation = profileAccess ? leaderboardParticipation : 'off';
  // Automatic upload: on this browser, and only once an upload by hand shows the profile to someone.
  const canAuto = isShown(lastUploadAccess);
  const autoOn = canAuto && autoUpload;
  const sameDay = (time) => new Date(time).toDateString() === new Date(now).toDateString();
  const when = (time) => (sameDay(time)
    ? `today at ${formatDate(time, { timeOnly: true, showSeconds: false })}`
    : formatDate(time, { showSeconds: false }));
  const autoStatus = !canAuto ? null
    : !autoUpload ? 'Off on this browser.'
      : autoHours <= 0 ? 'Automatic uploads are paused for everyone right now.'
        : autoFailed?.kind === 'auth' ? 'Paused, sign in again.'
          : !now ? null
            : lastUploadTrigger === 'auto' && isValid(parseInt(lastUpload)) ? `Uploaded automatically ${when(parseInt(lastUpload))}.`
              : isValid(parseInt(lastUpload)) ? `Next one on a visit after ${when(parseInt(lastUpload) + autoHours * HOUR_MS)}.`
                : null;
  const settingsChangedSinceUpload = lastUploadAccess && profileAccess
    && (lastUploadAccess !== profileAccess || lastUploadParticipation !== effectiveParticipation);

  return <>
    <NextSeo title="Settings | Idleon Toolbox" description="Configure your Idleon Toolbox preferences and manage your profile"/>
    {/* Its title's box 14 px under whatever is above it, as on every page: main's 24 px padding less 10 */}
    <Container maxWidth="md" disableGutters sx={{ mt: '-10px', mb: 3, mx: 0 }}>
      <Typography variant="pageTitle" component="h1" sx={{ mb: 3 }}>Settings</Typography>
      {!hasAccount && !state?.isLoading
        ? <Notice tone={'signin'} sx={{ mb: 3 }}>Your profile and data settings show here once you sign in.</Notice>
        : null}
      <Stack gap={2}>
        <Panel icon={<IconPalette size={22}/>} title="Display">
          <Box sx={OPTIONS_SX}>
            <SettingRow label="Theme" description="Dark is the default. System follows your device">
              <ToggleButtonGroup
                value={mode}
                exclusive
                onChange={(_, val) => { if (val) setMode(val); }}
                size="small"
              >
                <ToggleButton value="dark">Dark</ToggleButton>
                <ToggleButton value="light">Light</ToggleButton>
                <ToggleButton value="system">System</ToggleButton>
              </ToggleButtonGroup>
            </SettingRow>
            <SettingRow label="Date format" description="How dates appear across the site">
              <ToggleButtonGroup
                value={dateFormat}
                exclusive
                onChange={(_, val) => { if (val) setDateFormat(val); }}
                size="small"
              >
                <ToggleButton value="DMY">DD/MM</ToggleButton>
                <ToggleButton value="MDY">MM/DD</ToggleButton>
              </ToggleButtonGroup>
            </SettingRow>
            <SettingRow label="Time format" description="12-hour or 24-hour clock">
              <ToggleButtonGroup
                value={timeFormat}
                exclusive
                onChange={(_, val) => { if (val) setTimeFormat(val); }}
                size="small"
              >
                <ToggleButton value="24h">24h</ToggleButton>
                <ToggleButton value="12h">12h</ToggleButton>
              </ToggleButtonGroup>
            </SettingRow>
          </Box>
        </Panel>

        {/* Profile: only for the account owner, not public profiles */}
        {hasAccount && state?.characters && !router.query.profile ? <Panel icon={<IconUserCircle size={22}/>} title="Profile"><Box sx={OPTIONS_SX}>
          <SettingRow label="Profile link" description="Share this link so others can view your profile">
            <ButtonStyle component="span" variant="outlined" size="small" startIcon={<FileCopyIcon/>}
                         onClick={handleCopyLink}>
              Copy link
            </ButtonStyle>
          </SettingRow>

          {/* What an upload sends, then the button that sends it: a setting under the button is read after the press,
              and the next upload is an hour away. */}
          <SettingRow label="Profile access" description={ACCESS_DESCRIPTIONS[profileAccess] ?? 'Choose who can see your profile.'}>
            <ToggleButtonGroup
              value={profileAccess}
              exclusive
              onChange={(_, val) => { if (val) setProfileAccess(val); }}
              size="small"
            >
              <ToggleButton value="public">Public</ToggleButton>
              <ToggleButton value="anonymous">Anonymous</ToggleButton>
            </ToggleButtonGroup>
          </SettingRow>

          <SettingRow label="Leaderboard participation"
                      description={profileAccess ? 'Appear in public rankings' : 'Set Profile access to Public or Anonymous first.'}>
            <Switch
              checked={effectiveParticipation === 'on'}
              disabled={!profileAccess}
              inputProps={{ 'aria-label': 'Leaderboard participation' }}
              onChange={() => {
                setLeaderboardParticipation(leaderboardParticipation === 'on' ? 'off' : 'on');
              }}
            />
          </SettingRow>
          <SettingRow label="Hide gem info" description="Remove gems and bundle data from uploads">
            <Switch checked={removeGemsInfo} onChange={() => setRemoveGemsInfo(!removeGemsInfo)} inputProps={{ 'aria-label': 'Hide gem info' }}/>
          </SettingRow>

          <Box>
            <SettingRow
              label="Upload profile"
              description={<Stack alignItems="flex-start" gap={0.25} component="span">
                {profileAccess ? <span>
                  Updates once an hour.
                  {isValid(parseInt(lastUpload)) ? <> Last uploaded {lastUploadTrigger === 'auto' ? 'automatically ' : ''}{formatDate(parseInt(lastUpload), { showSeconds: false })}
                    {isDisabled ? <>, next in <Timer type={'countdown'} date={parseInt(lastUpload) + WAIT_TIME} placeholder={'now'}/></> : null}
                    {lastUploadAccess ? <>, as <strong>{ACCESS_LABELS[lastUploadAccess] ?? lastUploadAccess}</strong></> : null}
                    {lastUploadParticipation ? <> with the leaderboard <strong>{lastUploadParticipation === 'on' ? 'on' : 'off'}</strong></> : null}.</> : null}
                </span> : <span>Choose Public or Anonymous above first.</span>}
                {settingsChangedSinceUpload ? <Typography component="span" variant="body2" color="text.warning">
                  Now set to <strong>{ACCESS_LABELS[profileAccess] ?? profileAccess}</strong> with the leaderboard
                  {' '}<strong>{effectiveParticipation === 'on' ? 'on' : 'off'}</strong>: upload again to apply.
                </Typography> : null}
                {anonId ? <span>Your anonymous ID is <strong>{anonId}</strong>.</span> : null}
                <Button variant="text" size="small" onClick={() => setStatsOpen(true)} sx={{ p: 0, minWidth: 0 }}>
                  View calculated stats
                </Button>
              </Stack>}
            >
              <Stack direction="row" alignItems="center" gap={1}>
                <ButtonStyle disabled={isDisabled || !profileAccess} loading={loading} onClick={handleUpdate}
                             variant="contained" size="small">Upload</ButtonStyle>
                {uploaded && <CheckCircleIcon fontSize="small" sx={{ color: 'text.success' }}/>}
              </Stack>
            </SettingRow>
            {error ? <Notice tone={'error'} sx={{ mb: 1.5 }}>{errorMessage(error)}</Notice> : null}
            <AppDialog open={statsOpen} onClose={() => setStatsOpen(false)} size="l" title="Calculated stats">
              {statsOpen ? <ErrorBoundary title={'The calculated stats didn\'t load'}>
                <StatsDialogBody account={state?.account} characters={state?.characters}/>
              </ErrorBoundary> : null}
            </AppDialog>
          </Box>

          <SettingRow label="Upload automatically while the toolbox is open"
                      description={<Stack alignItems="flex-start" gap={0.25} component="span">
                        <span>{canAuto ? `As ${ACCESS_LABELS[lastUploadAccess]}, on this browser.` : 'Upload once manually to turn this on.'}</span>
                        {autoStatus ? <span>{autoStatus}</span> : null}
                      </Stack>}>
            <Switch checked={autoOn} disabled={!canAuto} inputProps={{ 'aria-label': 'Upload automatically' }}
                    onChange={() => setAutoUpload(!autoOn)}/>
          </SettingRow>

          {serverProfile?.exists ? <Box>
            <SettingRow label="Delete profile" description="Remove your uploaded profile and your leaderboard ranks">
              <ButtonStyle variant="outlined" color="error" size="small" loading={deleting}
                           onClick={() => setDeleteOpen(true)}>Delete</ButtonStyle>
            </SettingRow>
            <AppDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} size="s" title="Delete your profile?"
                       actions={[
                         { label: 'Cancel' },
                         { label: 'Delete profile', main: true, danger: true, disabled: deleting, onClick: handleDelete }
                       ]}>
              <Typography variant="body2" sx={{ mb: 1.5 }}>
                Your profile link stops working now, and you leave the leaderboards within 30 minutes. A record of your
                past leaderboard ranks is kept for 30 days, then deleted.
              </Typography>
              <Typography variant="body2">
                Your game save and your settings here are not touched. You can upload again later.
              </Typography>
            </AppDialog>
          </Box> : null}
          {deleteError ? <Notice tone={'error'} sx={{ mb: 1.5 }}>{errorMessage(deleteError)}</Notice> : null}
        </Box></Panel> : null}

        {/* Data */}
        {hasAccount ? <Panel icon={<IconDatabase size={22}/>} title="Data"><Box sx={OPTIONS_SX}>
          <SettingRow label="Support data" description="Copy Idleon Toolbox formatted data for troubleshooting">
            <ButtonStyle component="span" variant="outlined" size="small" startIcon={<FileCopyIcon/>}
                         onClick={handleCopyITRaw}>
              Copy for support
            </ButtonStyle>
          </SettingRow>

          <SettingRow label="Raw game data" description="View or copy the raw JSON data from the game">
            <ButtonStyle component="span" variant="outlined" size="small"
                         onClick={() => setOpen(true)}>
              View
            </ButtonStyle>
          </SettingRow>

          <AppDialog open={open} onClose={() => setOpen(false)} size="l" title="Raw game data"
                     actions={[{ label: 'Copy raw data', main: true, onClick: handleCopyRaw }]}>
            <div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }}>
              {open ? JSON.stringify(sortKeys(JSON.parse(sessionStorage.getItem('rawJson'))?.data), null, 2) : null}
            </div>
          </AppDialog>

          <SettingRow label="Back up settings" description="Download every site setting in this browser as one file">
            <ButtonStyle variant="outlined" size="small" startIcon={<IconDownload size={18}/>} onClick={handleBackup}>
              Download
            </ButtonStyle>
          </SettingRow>

          <SettingRow label="Restore settings" description="Load a backup file from another device or browser">
            <FileUploadButton onFileUpload={handleBackupFile} onInvalidFile={() => notify(NOT_A_BACKUP)}>
              Choose file
            </FileUploadButton>
          </SettingRow>
          {backup ? <RestoreSettingsDialog backup={backup} error={restoreError} onRestore={handleRestore}
                                           onClose={() => setBackup(null)}/> : null}

          <Box>
            <SettingRow label="Clear local data" description="Remove locally stored configurations">
              <ButtonStyle size="small" variant="outlined"
                           onClick={() => { setShowClearOptions(!showClearOptions); setSelectedKeys([]); }}>
                {showClearOptions ? 'Hide' : 'Manage'}
              </ButtonStyle>
            </SettingRow>
            <Collapse in={showClearOptions}>
              <Stack sx={{ pl: 2, mb: 1.5, borderLeft: '2px solid', borderColor: 'divider' }}>
                {[
                  { key: 'filters', label: 'Character filters' },
                  { key: 'trackers', label: 'Dashboard config' },
                  { key: 'planner', label: 'Item Planner' },
                  { key: 'material-tracker', label: 'Material tracker' },
                  { key: 'last-upload-time', label: 'Last upload time' },
                  { key: 'pinnedPages', label: 'Pinned pages' }
                ].map(({ key: storageKey, label }) => (
                  <FormControlLabel
                    key={storageKey}
                    label={<Typography variant="body2">{label}</Typography>}
                    control={
                      <Checkbox
                        size="small"
                        checked={selectedKeys.includes(storageKey)}
                        onChange={(e) => {
                          setSelectedKeys(e.target.checked
                            ? [...selectedKeys, storageKey]
                            : selectedKeys.filter(k => k !== storageKey));
                        }}
                      />
                    }
                  />
                ))}
                <Stack direction="row" gap={1} sx={{ mt: 1 }}>
                  <ButtonStyle size="small" variant="outlined"
                               disabled={selectedKeys.length === 0}
                               onClick={() => handleStorageClear(selectedKeys)}>
                    Clear selected
                  </ButtonStyle>
                  <ButtonStyle size="small" variant="text"
                               onClick={() => handleStorageClear(['all'])}>
                    Clear all
                  </ButtonStyle>
                </Stack>
              </Stack>
            </Collapse>
          </Box>
        </Box></Panel> : null}
      </Stack>
    </Container>
  </>;
};

export default Settings;
