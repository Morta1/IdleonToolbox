import { Box, IconButton, Stack, Typography, useMediaQuery } from '@mui/material';
import { IconChevronLeft, IconChevronRight, IconPin, IconPinFilled } from '@tabler/icons-react';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { AppContext } from 'components/common/context/AppProvider';
import { cleanUnderscore, formatNum, getCoinsArray } from '@utility/helpers';
import { formatGame, gameBonusText } from '@utility/gameNotation';
import CoinDisplay from 'components/common/CoinDisplay';
import DataTable from '@components/common/DataTable';
import { sortRows } from '@components/common/DataTable/layout';
import GameIcon from '@components/common/GameIcon';
import { NextSeo } from 'next-seo';
import { isRiftBonusUnlocked } from '@parsers/world-4/rift';
import { MissingData, isParseFailed, isSectionFailed } from '@components/common/styles';
import { NOTE_ANCHOR, SharedNote } from '@components/common/InfoButton';
import PageSummary from '@components/common/cards/PageSummary';
import StatTile from '@components/common/cards/StatTile';
import CardGrid from '@components/common/cards/CardGrid';
import IconTile from '@components/common/cards/IconTile';
import AppDrawer from '@components/common/Overlays/AppDrawer';
import ItemCard from '@components/common/cards/ItemCard';
import Panel from '@components/common/cards/Panel';
import StatusText from '@components/common/StatusText';
import Toolbar from '@components/common/Toolbar';
import PageSettings, { usePageSettings } from '@components/common/PageSettings';
import useToolbarState from '@hooks/useToolbarState';
import usePageTop, { SCROLL_TARGET_MARGIN } from '@hooks/usePageTop';
import {
  calcStampLevels,
  countStampRaises,
  evaluateStamp,
  getStampBonus,
  getStampRaises,
  getStamps,
  getStampsPerDay,
  MAX_STAMP_REDUCTION,
  SIGIL_MERIT_INDEX,
  STAMP_MERIT_INDEX,
  unobtainableStamps,
  updateStamps
} from '@parsers/world-1/stamps';
import Link from '@mui/material/Link';
import { useLocalStorage } from '@mantine/hooks';
import { isValid } from 'date-fns';
import useFormatDate from '@hooks/useFormatDate';
import { getExaltedStampBonus } from '@parsers/world-1/stamps';
import { OPT } from '@parsers/accountOptions';
import { openWikiEntity } from '@utility/wiki/item-page';
import { getUpgradeVaultBonus } from '@parsers/misc/upgradeVault';
import { getCharmBonus } from '@parsers/world-6/sneaking';
import { Breakdown } from '@components/common/Breakdown/Breakdown';
import { createBreakdown, multiplier as multiplierLine } from '@parsers/breakdown';

// The game's reducer grows by the Hydrogen atom's daily bonus up to 90% (Atom Collider): the what-if steps it can take
const reducerSteps = (account) => {
  const hydrogen = account?.atoms?.atoms?.[0];
  const perDay = (hydrogen?.baseBonus ?? 0) * (hydrogen?.level ?? 0);
  if (!(perDay > 0)) return [0];
  const steps = Array.from({ length: 6 }, (_, index) => index * Math.max(20, perDay)).filter((step) => step <= 90);
  return steps.at(-1) === 90 || steps.length >= 6 ? steps : [...steps, 90];
};

// A stamp's state, each stamp exactly one, as [key, its words, its tiles' edge], in the Show pills' order: one pill each,
// as the old page's switches, in the same words as the stamp's note, so a state reads one way. 'reduction' is a max-level
// raise whose material still fits at the reducer step below yours. Over carry capacity (the old page's word) is fixed by a
// higher reducer; out of reach, by none up to the cap. The three a player acts on stamp by stamp (level it, wait for
// coins, farm the material) tint their tiles' edges, so the pills' dots are the grid's legend. Carry capacity is the
// account's limit, not the stamp's, and most of a late account's stamps are past it: tinted, they hid the rest. A stamp
// not found greys whole.
const STAMP_STATES = [
  ['upgradable', 'Can level up', 'success.main'],
  ['reduction', 'Levels at prev. reducer', 'success.main'],
  ['money', 'Short on coins', 'warning.main'],
  ['materials', 'Short on materials', 'error.main'],
  ['player', 'Over carry capacity'],
  ['impossible', 'Out of reach'],
  ['equipments', 'Costs gear'],
  ['level', 'Not found yet']
];
const STATE_LABELS = Object.fromEntries(STAMP_STATES.map(([key, words]) => [key, words]));
const EDGE_OF = Object.fromEntries(STAMP_STATES.map(([key, , edge]) => [key, edge]));
// The state's word in a stamp's details: the two that level up are ready, a shortfall a problem, the rest a to-do
const STATE_TONES = { upgradable: 'ready', reduction: 'ready', equipments: 'needs', level: 'needs' };
// Show takes several states at once: [] shows every stamp. A single pick saved before that ('materials') reads as that one.
// view: each category a column, 4 a row as in the game's stamp book, or a row across the page (the shorter page, 4.0's
// layout). Not "Stacked": a stack is a pile of items in Idleon, a greenstack on this very page. A phone shows one
// category a row either way, so its switch holds one name for both. The table compares what each stamp's raises need.
const STAMPS_TOOLBAR = { show: [], view: 'columns', exaltedOnly: false, pinnedOnly: false };
const STAMP_VIEWS = [['columns', 'Columns'], ['rows', 'Rows'], ['table', 'Table']];
const PHONE_VIEWS = [['columns', 'Tiles'], ['table', 'Table']];
// The smallest reduction first: book order opens a late account's table on stamps that are out of reach
const TABLE_SORT = { key: 'need', order: 'asc' };
// The table's six columns, pins and all, read at this width: stretched across a wide page, a row is hard to follow
const TABLE_WIDTH = 1040;
const picksOf = (show) => (Array.isArray(show) ? show : show && show !== 'all' ? [show] : []);
// The game's stamp book: four a row, three rows a screen, each category its own book. A tile here sits in the same column
const BOOK_COLUMNS = 4;
// The three books side by side, each at most as wide as its four tiles at the usual 72 px (three 8 px gaps, 12 px padding
// a side, two 1 px edges): stretched to a third of any row, a tile grew to 140 px wide on a 2560 screen. Narrower (1366's
// 1,002 px) they share the row down to 300 px each, then two, then one. A filter's empty book keeps its column, so the
// rest don't widen. A Panel keeps its own height beside a taller one
const BOOK_WIDTH = BOOK_COLUMNS * 72 + (BOOK_COLUMNS - 1) * 8 + 2 * 12 + 2;
const BOOKS_SX = {
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))', maxWidth: 3 * BOOK_WIDTH + 2 * 16, alignItems: 'start'
};
// A stamp's details open beside the grid: at 420 px, the other drawers' width, a 1920 page's last tile column sits half under it.
const DRAWER_WIDTH = 380;
// Beside a side ad the drawer sits over the ad's rail and reaches at most this far into the page, the page at its narrowest
// between two ads: at least 45 px of a tile stays clear, so the grid stays put. Past this the page took the rail's room (a
// blocker, or no ad under 850 px) and the drawer would cover whole columns, so the grid makes room while it's open.
const RAIL_REACH = 65;
const TILE = '[data-stamp]';
// A click that keeps the drawer open: a stamp to swap to, or a pin
const KEEPS_DRAWER = `${TILE}, [data-stamp-pin]`;
const tileOf = (rawName) => document.querySelector(`[data-stamp="${rawName}"]`);
// A tile brought into view stops short of the bar, the band and the Toolbar, and of the anchor ad
const TILE_SCROLL_SX = { [`& ${TILE}`]: { scrollMarginTop: SCROLL_TARGET_MARGIN + 64, scrollMarginBottom: 'calc(16px + var(--nitro-ad-height, 0px))' } };
const STEP_SX = { display: { xs: 'inline-flex', sm: 'none' }, width: 36, height: 36, border: 1, borderColor: 'outline', borderRadius: '6px', color: 'text.primary' };
// A caption's height, with a thumb's room around it on a coarse pointer
const WIKI_LINK_SX = { position: 'relative', '@media (pointer: coarse)': { '&::before': { content: '""', position: 'absolute', inset: '-12px -4px' } } };

const Stamps = () => {
  const { state } = useContext(AppContext);
  const formatDate = useFormatDate();
  const [levelsSnapshot, setLevelsSnapshot] = useLocalStorage({
    key: 'stamps:levels',
    defaultValue: { snapshotTime: null, levels: {} }
  });
  const stampsFailed = isSectionFailed(state?.account, 'stamps');
  const atomsFailed = isSectionFailed(state?.account, 'atoms');
  const compassFailed = isSectionFailed(state?.account, 'compass');
  const riftFailed = isSectionFailed(state?.account, 'rift');
  // The page also reads the reducer (atoms), the exalted stamps (compass) and the gilded stamps' unlock (rift): one
  // note, naming the first that failed
  const failedName = stampsFailed ? 'Stamps' : atomsFailed ? 'Atom Collider' : compassFailed ? 'Compass'
    : riftFailed ? 'the Rift' : null;
  // A failed section lists every stamp at zero (the parser's catalog with no save), with no state
  const account = stampsFailed && !Object.keys(state?.account?.stamps ?? {}).length
    ? { ...state?.account, stamps: getStamps({}, {}) }
    : state?.account;
  const gildedStamps = isRiftBonusUnlocked(account?.rift, 'Stamp_Mastery')
    ? account?.accountOptions?.[OPT.gildedStamps] ?? 0
    : 0;
  const stampReducer = account?.atoms?.stampReducer ?? 0;
  const steps = reducerSteps(account);
  // gilded follows the account until the player changes it: a default that moves with the save, stored only as an edit
  // The two Meritocracy what-ifs follow the merit you have active, like gilded follows your gilded stamps
  const merits = account?.voteBallot?.meritocracyBonuses;
  const stampDefaults = {
    gilded: gildedStamps > 0, stampMerit: Boolean(merits?.[STAMP_MERIT_INDEX]?.selected),
    sigilMerit: Boolean(merits?.[SIGIL_MERIT_INDEX]?.selected), reducer: null, keepGreenstacks: false, bestCarry: false,
    showGained: true, showMaterial: false
  };
  const [settings, setSettings, resetSettings] = usePageSettings('stamps', stampDefaults);
  // A failed section's page has no settings, so a saved reducer prices nothing there
  const reducerSet = !stampsFailed && settings?.reducer !== null && settings?.reducer !== undefined;
  const reducer = reducerSet ? settings.reducer : stampReducer;
  // A failed atoms section leaves the reducer unknown: a material cost at 0% isn't the player's
  const reducerUnknown = atomsFailed && !reducerSet;
  const [view, setView, resetView] = useToolbarState('stamps', STAMPS_TOOLBAR);
  // Kept in this browser by raw name, under the prefix the settings backup takes along
  const [pins, setPins] = useLocalStorage({ key: 'stamps:pinned', defaultValue: [] });
  const [tableSort, setTableSort] = useState(TABLE_SORT);
  const [toolbarBottom, setToolbarBottom] = useState(null);
  const pageTop = usePageTop();
  const [picked, setPicked] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [drawerCover, setDrawerCover] = useState(0);
  const gridRef = useRef(null);
  const detailsRef = useRef(null);
  const isPhone = useMediaQuery((theme) => theme.breakpoints.down('sm'));
  const stampsPerDay = getStampsPerDay(account);
  const pricedMerits = { stamp: Boolean(settings?.stampMerit), sigil: Boolean(settings?.sigilMerit) };
  const localStamps = updateStamps(account, state?.characters, settings?.gilded, reducer, settings?.bestCarry, true, pricedMerits);
  const exaltedMulti = getExaltedStampBonus(account);
  const exaltedFailed = atomsFailed || compassFailed;
  const remainingExalted = account?.compass?.remainingExaltedStamps ?? 0;
  const usedExalted = account?.compass?.usedExaltedStamps ?? 0;

  const stateOptions = {
    keepGreenstacks: settings?.keepGreenstacks, steps, reducer, account, characters: state?.characters,
    gilded: settings?.gilded, bestCarry: settings?.bestCarry, merits: pricedMerits
  };
  // Each stamp's state by category and index; the failed section's catalog has none, and shows whole
  const states = Object.fromEntries(Object.entries(localStamps ?? {}).map(([category, list]) => [category,
    list.map((stamp) => (stampsFailed || (reducerUnknown && stamp.level >= stamp.maxLevel) ? null
      : stampState(stamp, stamp.level < stamp.maxLevel ? 'money' : 'material', stateOptions)))]));
  const allStates = Object.values(states).flat();
  const counts = Object.fromEntries(STAMP_STATES.map(([key]) => [key, allStates.filter((type) => type === key).length]));
  const show = stampsFailed ? [] : picksOf(view?.show);
  const asRows = view?.view === 'rows';
  const asTable = view?.view === 'table' && !stampsFailed;
  const isShownState = (type) => show.length === 0 || show.includes(type);
  // Exalted only narrows whichever states are picked; a failed compass knows no exalted stamp, so it shows them all
  const exaltedOnly = Boolean(view?.exaltedOnly) && !compassFailed;
  const isPinned = ({ rawName }) => pins.includes(rawName);
  const togglePin = ({ rawName }) => setPins((current) => (current.includes(rawName)
    ? current.filter((pin) => pin !== rawName)
    : [...current, rawName]));
  const pinnedOnly = Boolean(view?.pinnedOnly);
  const isShown = (stamp) => isShownState(stamp.state) && (!exaltedOnly || stamp.exalted) && (!pinnedOnly || isPinned(stamp));

  const handleSnapshot = () => {
    const levels = Object.entries(state?.account?.stamps ?? {}).reduce((result, [key, values]) => {
      return {
        ...result,
        [key]: values.map(({ level }) => level)
      }
    }, {})
    setLevelsSnapshot({ levels, snapshotTime: new Date().getTime() });
  }

  const perDayText = `${formatNum(stampsPerDay?.value ?? 0)} per day`;
  const exaltedText = formatNum(1 + (exaltedMulti?.value ?? 0) / 100, 'mult');
  const pricedGilded = Boolean(settings?.gilded) !== stampDefaults.gilded;
  const gildedSub = stampsFailed ? undefined : pricedGilded
    ? settings?.gilded ? 'Priced with gilded stamps' : 'Priced without gilded stamps'
    : `${formatNum(calcStampLevels(account?.stamps) / 100, 'pct')} chance`;

  // The levels a stamp gained since the snapshot, when Show levels gained is on
  const gainedOf = (category, index, level) => {
    const before = levelsSnapshot?.levels?.[category]?.[index];
    return settings?.showGained && !stampsFailed && level > before ? level - before : 0;
  };
  const categories = Object.entries(localStamps ?? {}).map(([category, list]) => {
    const all = list.map((stamp, index) => ({
      ...stamp,
      category,
      state: states[category]?.[index],
      gained: gainedOf(category, index, stamp.level),
      bonus: getStampBonus(account, category, stamp.rawName, stamp.bestCharacter),
      exalted: Boolean(account?.compass?.exaltedStamps?.[category]?.[index])
    }));
    return {
      category,
      levels: list.reduce((sum, { level }) => sum + (level ?? 0), 0),
      all,
      shown: all.filter(isShown)
    };
  });
  // Decision 3 (b): a note per tile could not show the Next levels table's four columns (a tile's note is 260 px), so
  // one drawer shows the picked stamp. It holds that stamp while it slides out, even one a filter just took off the grid.
  // A failed section has no details
  const openStamp = ({ rawName }) => {
    setPicked(rawName);
    setDetailsOpen(true);
  };
  const columns = tableColumns({
    sort: tableSort, isPinned, togglePin, openStamp, openName: detailsOpen ? picked : null, reducerUnknown,
    keepGreenstacks: settings?.keepGreenstacks, gildedStamps: riftFailed ? null : gildedStamps
  });
  const tableRows = asTable ? sortRows(categories.flatMap(({ shown }) => shown).map((stamp) => {
    const raises = getStampRaises(stamp, account, pricedMerits);
    return { ...stamp, next: raises[0], counts: countStampRaises(raises, reducer) };
  }), columns, tableSort, notFound) : [];
  // Pinned rows lead, as in Guilds and the breakdowns, each band in the table's sort
  const bands = [
    { key: 'pinned', label: 'Pinned', rows: tableRows.filter(isPinned) },
    { key: 'rest', label: 'Other stamps', rows: tableRows.filter((stamp) => !isPinned(stamp)) }
  ].filter(({ rows }) => rows.length);
  // In the order on screen, which a phone's Previous and Next walk
  const shownStamps = stampsFailed ? [] : asTable ? bands.flatMap(({ rows }) => rows) : categories.flatMap(({ shown }) => shown);
  const shownCount = shownStamps.length;
  const pickedStamp = categories.flatMap(({ all }) => all).find(({ rawName }) => rawName === picked);
  const pickedIndex = shownStamps.findIndex(({ rawName }) => rawName === picked);
  const drawerOpen = detailsOpen && pickedIndex >= 0;
  // A tile half under the drawer still reads; a table's last column of numbers doesn't
  const railReach = asTable ? 0 : RAIL_REACH;
  const clearance = drawerOpen && !isPhone ? drawerCover : 0;
  const detailsContext = {
    keepGreenstacks: settings?.keepGreenstacks, reducer, reducerUnknown, exaltedText: exaltedFailed ? null : exaltedText,
    exaltedMulti: 1 + (exaltedMulti?.value ?? 0) / 100,
    vaultBonus: getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 16),
    charmBonus: getCharmBonus(account, 'Liqorice_Rolle')
  };

  // The fixed drawer's left edge against the grid's right one, read while it's open. The grid's own padding moves neither.
  // A blocker's answer widens the page with no resize, and a resize moves a centred page with no change of width: both listen.
  useEffect(() => {
    const grid = gridRef.current;
    if (!drawerOpen || !grid || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      const reach = grid.getBoundingClientRect().right - (document.documentElement.clientWidth - DRAWER_WIDTH);
      setDrawerCover(reach > railReach ? reach : 0);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [drawerOpen, railReach]);

  // Making room rewraps the grid, and a tile can leave the screen either way: the picked one stays in view
  useEffect(() => {
    if (picked && !isPhone) tileOf(picked)?.scrollIntoView({ block: 'nearest' });
  }, [clearance, picked, isPhone]);

  // A swapped stamp's details start at their top
  useEffect(() => {
    const body = detailsRef.current?.parentElement;
    if (body) body.scrollTop = 0;
  }, [picked]);

  return (
    (<div>
      <NextSeo
        title="Stamps | Idleon Toolbox"
        description="Track your stamp levels, upgrade costs, and bonus effects across all stamp categories in Legends of Idleon"
      />
      {failedName ? <MissingData name={failedName} failed atZero={stampsFailed}/> : null}
      {/* A failed section's settings would price nothing, and its snapshot would save every level as 0 */}
      {stampsFailed ? null : <PageSettings state={settings} defaults={stampDefaults} onChange={setSettings}
                                           onReset={resetSettings}>
        <PageSettings.Toggle name={'gilded'} label={'Price with gilded stamps'}
                             help={`Costs as if each upgrade uses a gilded stamp.${riftFailed ? '' : ` You have ${formatNum(gildedStamps)}.`}`}/>
        <PageSettings.Toggle name={'stampMerit'} label={'Price with the Meritocracy stamp bonus'}
                             help={meritHelp(merits?.[STAMP_MERIT_INDEX], (mult) => `Max level material costs are ${mult} lower.`)}/>
        <PageSettings.Toggle name={'sigilMerit'} label={'Price with the Meritocracy sigil bonus'}
                             help={meritHelp(merits?.[SIGIL_MERIT_INDEX], (mult) => `Sigils give a ${mult} higher bonus, so Envelope Pile cuts max level material costs more.`)}/>
        <PageSettings.Number name={'reducer'} label={'Stamp reducer'} defaultValue={stampReducer} min={0} max={MAX_STAMP_REDUCTION}
                             integer
                             help={`Material costs at this reducer.${atomsFailed ? '' : ` Yours is ${formatNum(stampReducer, 'pct')}.`}`}/>
        <PageSettings.Toggle name={'keepGreenstacks'} label={'Keep a greenstack'}
                             help={'A material counts only what you own past 10M, so a greenstack stays.'}/>
        <PageSettings.Toggle name={'bestCarry'} label={'Best carry capacity'}
                             help={'Carry capacity as at its best: Ruck Sack on, Zerg Rushogen off, the VMan talent, the three carry star signs and a Nanochip if you own one.'}/>
        <PageSettings.Toggle name={'showGained'} label={'Show levels gained'}
                             help={'Each stamp that levelled since your snapshot shows how many levels.'}/>
        <PageSettings.Toggle name={'showMaterial'} label={'Show material under each stamp'}
                             help={'A stamp at its max level shows the material that upgrades it: what you own over what it needs.'}/>
      </PageSettings>}
      <PageSummary>
        <StatTile label={'Gilded stamps'} icon={'data/GildedStamp.png'} value={riftFailed ? '-' : formatNum(gildedStamps)}
                  sub={gildedSub}/>
        {/* The save keeps no record of the stamp it picked: the snapshot is how a player finds it */}
        <StatTile label={'No Stamp Left Behind'} value={perDayText} failed={isParseFailed(state?.account)}
                  breakdown={stampsPerDay?.breakdown ? { ...stampsPerDay.breakdown, totalValue: perDayText } : undefined}
                  breakdownTitle={'No Stamp Left Behind'}
                  info={'Every day, No Stamp Left Behind gives all its levels to one random stamp you own. Save a snapshot of your levels: the stamps that levelled since then show how many levels they gained.'}
                  sub={stampsFailed ? undefined : <Stack component={'span'} sx={{ alignItems: 'flex-start' }}>
                    <Link component={'button'} type={'button'} variant={'caption'} onClick={handleSnapshot}>Save levels snapshot</Link>
                    <span>{isValid(levelsSnapshot?.snapshotTime) ? `Saved ${formatDate(levelsSnapshot.snapshotTime)}` : 'No snapshot yet'}</span>
                  </Stack>}/>
        <StatTile label={'Exalted multi'} value={exaltedFailed ? '-' : exaltedText}
                  breakdown={!exaltedFailed && exaltedMulti?.breakdown ? { ...exaltedMulti.breakdown, totalValue: exaltedText } : undefined}
                  breakdownTitle={'Exalted multi'}/>
        {/* No sprite: Hydrogen's Atom0 reads as a dot at a tile's size */}
        <StatTile label={'Stamp reducer'}
                  value={atomsFailed && !reducerSet ? '-' : formatNum(reducer, 'pct')}
                  sub={reducerSet && !atomsFailed ? `Yours is ${formatNum(stampReducer, 'pct')}` : undefined}/>
        <StatTile label={'Exalted stamps'} icon={'etc/Exalted_Stamp_Frame.png'}
                  value={compassFailed ? '-' : `${formatNum(remainingExalted)} / ${formatNum(remainingExalted + usedExalted)}`}/>
      </PageSummary>
      <Box>
        {stampsFailed ? null : <Toolbar state={{ ...view, show }} defaults={STAMPS_TOOLBAR} onChange={setView} onReset={resetView}
                                        total={allStates.length} shown={shownCount} noun={'stamps'}
                                        onStickyBottom={setToolbarBottom}>
          {/* A phone's row holds the Lead and the Filters button. A mouse previews a stamp's details over it, so the line
              is for a tap */}
          {shownCount ? <Toolbar.Lead><PickLine sx={{ display: { xs: 'flex', sm: 'none' }, order: 1 }}/></Toolbar.Lead> : null}
          <Toolbar.Show multiple pills options={[['all', 'All stamps', allStates.length],
            // A state no stamp is in has no pill (over carry capacity at the reducer's cap), unless it's picked, so it can be
            // taken off: the six to eight left hold one line at 1920 where the account allows
            ...STAMP_STATES.filter(([key]) => counts[key] > 0 || show.includes(key))
              .map(([key, label, edge]) => [key, label, counts[key], key === 'impossible'
                ? `An out of reach stamp costs more than your best carry capacity even at the ${MAX_STAMP_REDUCTION}% reducer cap, so no reducer unlocks it. Being short on the material itself is Short on materials.`
                : undefined, edge])]}/>
          {compassFailed ? null : <Toolbar.Filter name={'exaltedOnly'} label={'Exalted only'}/>}
          {/* With nothing pinned it would only empty the page: a stamp's details hold the pin */}
          {pins.length || pinnedOnly ? <Toolbar.Filter name={'pinnedOnly'} label={'Pinned only'}/> : null}
          <Toolbar.View options={STAMP_VIEWS} phone={PHONE_VIEWS}/>
        </Toolbar>}
        {/* A mouse over a tile previews its details; a click opens them all in the drawer, which the preview gives way to */}
        {stampsFailed || drawerOpen || asTable ? null : <SharedNote key={show.join()} anchor={null} onClose={noop}>
          {(rawName) => {
            const stamp = shownStamps.find((candidate) => candidate.rawName === rawName);
            return stamp ? stampNote(stamp, detailsContext) : null;
          }}
        </SharedNote>}
        {asTable ? <Box ref={gridRef} sx={[TILE_SCROLL_SX, clearance > 0 && { pr: `${clearance}px` }]}>
          {shownCount ? <Box sx={{ containerType: 'inline-size', maxWidth: TABLE_WIDTH }}>
            <DataTable
              columns={columns}
              {...(bands[0]?.key === 'pinned' ? { bands } : { rows: tableRows })}
              rowKey={'rawName'}
              rowLabel={({ displayName }) => cleanUnderscore(displayName)}
              mutedWord={(stamp) => (notFound(stamp) ? STATE_LABELS.level : null)}
              sort={tableSort}
              onSortChange={setTableSort}
              surface={'card'}
              stickyTop={toolbarBottom ?? pageTop}
              sx={TABLE_SX}
            />
          </Box> : null}
        </Box> : null}
        {/* The three books side by side where they fit, each a Panel as tall as its own stamps, or one a row */}
        {asTable ? null : <CardGrid ref={gridRef} size={'m'} sx={[TILE_SCROLL_SX, asRows ? { gridTemplateColumns: '1fr' } : BOOKS_SX,
          clearance > 0 && { pr: `${clearance}px` }]}>
          {categories.map(({ category, levels, shown }) => {
            // A category with no stamp in the picked state draws no Panel over nothing
            if (!shown.length) return null;
            return <Panel key={category} title={category.capitalize()} meta={stampsFailed ? '-' : `${formatNum(levels)} levels`}>
              {/* 8 px on a phone, so four tiles fit its 336 px Panel */}
              <Box sx={{ p: { xs: 1, sm: 1.5 } }}>
                <CardGrid size={'icon'} columns={asRows ? undefined : BOOK_COLUMNS} fill>
                  {shown.map((stamp) => stampTile(stamp, {
                    failed: stampsFailed,
                    material: settings?.showMaterial && !stampsFailed ? materialLines(stamp, detailsContext) : undefined,
                    selected: drawerOpen && stamp.rawName === picked,
                    onSelect: stampsFailed ? undefined : () => openStamp(stamp)
                  }))}
                </CardGrid>
              </Box>
            </Panel>;
          })}
        </CardGrid>}
      </Box>
      {stampsFailed ? null : <AppDrawer open={drawerOpen} onClose={() => setDetailsOpen(false)} width={DRAWER_WIDTH} keepOpenOn={KEEPS_DRAWER}
                                        focusBack={() => tileOf(picked)}
                                        title={pickedStamp ? cleanUnderscore(pickedStamp.displayName) : ''}
                                        icon={pickedStamp ? <GameIcon src={`data/${pickedStamp.rawName}.png`} size={isPhone ? 24 : 32} alt={''}
                                                                      frame={pickedStamp.exalted ? 'etc/Exalted_Stamp_Frame.png' : undefined}/> : null}
                                        subtitle={pickedStamp ? <>
                                          {pickedStamp.maxLevel > 0 ? `${formatNum(pickedStamp.level, 'level', { max: pickedStamp.maxLevel })} · ` : null}
                                          <Link component={'button'} variant={'caption'} onClick={() => openWikiEntity(`item:${pickedStamp.rawName}`)} sx={WIKI_LINK_SX}>Wiki page ›</Link>
                                        </> : null}
                                        controls={<Stack direction={'row'} gap={0.5} alignItems={'center'}>
                                          {pickedStamp ? <PinButton stamp={pickedStamp} pinned={isPinned(pickedStamp)} onToggle={togglePin}/> : null}
                                          <IconButton aria-label={'Previous stamp'} disabled={pickedIndex <= 0} sx={STEP_SX}
                                                      onClick={() => setPicked(shownStamps[pickedIndex - 1].rawName)}>
                                            <IconChevronLeft size={18}/>
                                          </IconButton>
                                          <IconButton aria-label={'Next stamp'} disabled={pickedIndex < 0 || pickedIndex >= shownStamps.length - 1} sx={STEP_SX}
                                                      onClick={() => setPicked(shownStamps[pickedIndex + 1].rawName)}>
                                            <IconChevronRight size={18}/>
                                          </IconButton>
                                        </Stack>}>
        {pickedStamp ? <Box ref={detailsRef} sx={{ display: 'grid', gap: 1.5, px: 3, pb: 3 }}>{stampDetails(pickedStamp, detailsContext, getStampRaises(pickedStamp, account, pricedMerits))}</Box> : null}
      </AppDrawer>}
    </div>)
  );
};

// A phone shows nothing until a tile is picked, so the Toolbar says how
const PickLine = ({ sx }) => <Typography variant={'body2'} color={'text.secondary'} component={'div'}
                                         sx={[{ alignItems: 'center', minHeight: { xs: 44, sm: 40 } }, sx]}>
  Pick a stamp to see its details
</Typography>;

const noop = () => {};

// A stamp's sentence, filled as the game fills it
const bonusLine = ({ effect, bonus }) => `+${cleanUnderscore((effect ?? '').replace('+{', gameBonusText(bonus)))}`;

const notFound = ({ level }) => !(level > 0);

const PinButton = ({ stamp, pinned, onToggle, sx }) => <IconButton
  size={'small'}
  data-stamp-pin
  aria-label={`${pinned ? 'Unpin' : 'Pin'} ${cleanUnderscore(stamp.displayName)}`}
  aria-pressed={pinned}
  onClick={() => onToggle(stamp)}
  sx={{ width: 32, height: 32, flexShrink: 0, color: pinned ? 'primary.main' : 'text.secondary', '@media (pointer: coarse)': { width: 40, height: 44 }, ...sx }}
>
  {pinned ? <IconPinFilled size={16}/> : <IconPin size={16}/>}
</IconButton>;

// A phone row's details start under the stamp's name, past the pin as well as the sprite. While the Sort field shows the
// way, the sorted heading drops its arrow: with it the two columns outgrew a 360 phone
const TABLE_SX = {
  '& .detail-list': { pl: '56px', '@media (pointer: coarse)': { pl: '64px' } },
  '@container (max-width: 939.95px)': { '& th .MuiTableSortLabel-icon': { display: 'none' } }
};

// What a raise needs to fit carry capacity, the least of it first: nothing, a reducer (a gilded stamp always does as
// much: 95% off against the reducer's 90% cap), a gilded stamp, both, or more than both give
const needText = ({ plain, gilded }) => {
  if (plain === 0) return 'None';
  if (plain != null) return `${formatNum(plain, 'pct')} or gilded`;
  if (gilded === 0) return 'Gilded';
  return gilded != null ? `Gilded + ${formatNum(gilded, 'pct')}` : STATE_LABELS.impossible;
};
// The same order as a number, the stamp with more raises first among equals. Out of reach has none, so it stays last
const needOrder = ({ next, counts }) => {
  if (!next || next.gilded == null) return null;
  return (next.plain ?? 100 + next.gilded) - counts.gilded / 1000;
};

// The table's columns join by the room round it, the least read last. The sorted one takes the first spot, which a phone
// keeps beside the name: two columns there outgrow it
const JOIN_ORDER = ['need', 'level', 'gilded', 'raises', 'material'];
const JOIN_ROOMS = [460, 600, 720, 940];
const tableColumns = ({ sort, isPinned, togglePin, openStamp, openName, reducerUnknown, keepGreenstacks, gildedStamps }) => [
  {
    key: 'name',
    label: 'Stamp',
    sortable: true,
    value: ({ displayName }) => cleanUnderscore(displayName),
    icon: (stamp) => <>
      <PinButton stamp={stamp} pinned={isPinned(stamp)} onToggle={togglePin} sx={{ ml: -1, mr: -1.5 }}/>
      <GameIcon src={`data/${stamp.rawName}.png`} size={24} alt={''} frame={stamp.exalted ? 'etc/Exalted_Stamp_Frame.png' : undefined}/>
    </>,
    render: (stamp) => <Stack sx={{ alignItems: 'flex-start' }}>
      <Link component={'button'} type={'button'} variant={'body2'} underline={'hover'} data-stamp={stamp.rawName}
            color={openName === stamp.rawName ? 'primary' : 'inherit'} sx={{ textAlign: 'left' }}
            onClick={() => openStamp(stamp)}>
        {cleanUnderscore(stamp.displayName)}
      </Link>
      <Typography variant={'caption'} color={'text.secondary'}>{bonusLine(stamp)}</Typography>
    </Stack>
  },
  {
    key: 'level',
    label: 'Level',
    numeric: true,
    sortable: true,
    value: ({ level }) => level,
    render: ({ level, maxLevel }) => (level < maxLevel ? formatNum(level, 'level', { max: maxLevel }) : formatNum(level))
  },
  {
    key: 'material',
    label: 'Material',
    render: ({ level, maxLevel, goldCost, itemReq, materialCost, ownedMats, greenStackOwnedMats }) => {
      if (level < maxLevel) return <CoinDisplay dense maxCoins={2} money={getCoinsArray(goldCost)}/>;
      if (reducerUnknown) return null;
      const owned = (keepGreenstacks ? greenStackOwnedMats : ownedMats) ?? 0;
      return <Stack component={'span'} direction={'row'} sx={{ alignItems: 'center', gap: 1, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
        <GameIcon src={`data/${itemReq?.rawName}.png`} size={24} alt={cleanUnderscore(itemReq?.name ?? '')}/>
        <span>
          <Box component={'span'} sx={{ color: owned >= materialCost ? 'text.success' : 'text.error' }}>{shortCount(owned)}</Box>
          {` / ${shortCount(materialCost ?? 0)}`}
        </span>
      </Stack>;
    }
  },
  {
    key: 'need',
    label: 'Reduction needed',
    sortable: true,
    sortValue: needOrder,
    info: 'The least that fits the next max level upgrade into your best carry capacity. A percent is the stamp reducer. The gilded and reducer settings don\'t change it.',
    render: ({ next }) => (next ? needText(next) : null)
  },
  {
    key: 'raises',
    label: 'Upgrades without gilded',
    numeric: true,
    sortable: true,
    info: 'How many times in a row you can upgrade the max level without gilded stamps, by carry capacity alone. It doesn\'t check the materials or coins you own. Your reducer helps only the first: each upgrade sets it back to 0%.',
    value: ({ counts }) => counts.plain,
    render: ({ counts }) => formatNum(counts.plain)
  },
  {
    key: 'gilded',
    label: 'Upgrades with gilded',
    numeric: true,
    sortable: true,
    info: `The same, with a gilded stamp on every upgrade, even if you own fewer.${gildedStamps == null ? '' : ` You have ${formatNum(gildedStamps)}.`}`,
    value: ({ counts }) => counts.gilded,
    render: ({ counts }) => formatNum(counts.gilded)
  }
].map((column) => {
  const spot = [sort?.key, ...JOIN_ORDER.filter((key) => key !== sort?.key)].filter((key) => key !== 'name').indexOf(column.key);
  if (spot < 0) return column;
  return spot ? { ...column, from: { room: JOIN_ROOMS[spot - 1] } } : { ...column, phone: true };
});

// A stamp as a tile (Decision 3): its level, the exalted frame, grey until found, its edge in its group's tone, the
// triangle while it can level up (at the reducer in use or the step below), and the levels gained since the snapshot as a
// count, which wins over it. A mouse over it previews its details (NOTE_ANCHOR, a mark only: a click opens the drawer, so
// the tile stays a pressed button, not a note's). A tap picks it for the details drawer, which it keeps open and swaps
const stampTile = (stamp, { failed, material, selected, onSelect }) => <IconTile
  key={stamp.rawName}
  icon={`data/${stamp.rawName}.png`}
  alt={cleanUnderscore(stamp.displayName)}
  value={formatNum(stamp.level)}
  sub={material}
  height={material ? MATERIAL_TILE_HEIGHT : undefined}
  frame={stamp.exalted ? 'etc/Exalted_Stamp_Frame.png' : undefined}
  status={failed || stamp.level > 0 ? undefined : 'missing'}
  edge={failed ? undefined : EDGE_OF[stamp.state]}
  badge={stamp.gained > 0 ? `+${formatNum(stamp.gained)}` : STATE_TONES[stamp.state] === 'ready' ? 'up' : undefined}
  selected={selected}
  onSelect={onSelect}
  buttonProps={{ 'data-stamp': stamp.rawName, ...(failed ? {} : { [NOTE_ANCHOR]: stamp.rawName }) }}/>;

// Two sub lines fit a 72 px tile where "12.3M / 45.6M" on one does not: the sprite and what you own, then what it needs
const MATERIAL_TILE_HEIGHT = 102;
const shortCount = (value) => (value >= 1e4 ? formatGame(value, 'Big', { whole: true }) : formatNum(value, 'whole'));
// Only a stamp at its max level costs its material (a level below costs coins); every other tile gets no lines, so the
// grid's tiles keep one height
const materialLines = ({ level, maxLevel, itemReq, materialCost, ownedMats, greenStackOwnedMats }, { keepGreenstacks, reducerUnknown }) => {
  if (!(level > 0) || level < maxLevel || reducerUnknown || !itemReq?.rawName) return [];
  const owned = (keepGreenstacks ? greenStackOwnedMats : ownedMats) ?? 0;
  return [
    <Stack key={'owned'} component={'span'} direction={'row'} sx={{ alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
      <GameIcon src={`data/${itemReq.rawName}.png`} size={16} alt={cleanUnderscore(itemReq.name ?? '')}/>
      {shortCount(owned)}
    </Stack>,
    `/ ${shortCount(materialCost ?? 0)}`
  ];
};

// The preview a mouse gets: the drawer's first part, the stamp's sentence, its state and what its next level costs
const stampNote = (stamp, { keepGreenstacks, reducerUnknown }) => {
  const { displayName, level, maxLevel, state: type, goldCost, materialCost, ownedMats, greenStackOwnedMats,
    hasMoney, itemReq, bestCharacter } = stamp;
  const atMax = level >= maxLevel;
  const owned = (keepGreenstacks ? greenStackOwnedMats : ownedMats) ?? 0;
  const carrier = atMax && bestCharacter?.character ? bestCharacter : null;
  return <Stack gap={1}>
    <Box>
      <Typography variant={'cardTitle'} component={'div'}>{cleanUnderscore(displayName)}</Typography>
      {maxLevel > 0 ? <Typography variant={'body2'} color={'text.secondary'}>
        {formatNum(level, 'level', { max: maxLevel })}</Typography> : null}
    </Box>
    <Typography variant={'body2'} component={'div'}>{bonusLine(stamp)}</Typography>
    {type ? <StatusText status={STATE_TONES[type] ?? 'problem'} wrap>{STATE_LABELS[type]}</StatusText> : null}
    {level > 0 && !(atMax && reducerUnknown) ? <ItemCard.Section label={atMax ? 'Upgrade the max level' : 'Next level'}>
      {atMax
        ? <ItemCard.Cost icon={`data/${itemReq?.rawName}.png`} iconAlt={cleanUnderscore(itemReq?.name ?? '')}
                         need={materialCost} have={owned}/>
        : <Stack direction={'row'} alignItems={'center'} gap={1} flexWrap={'wrap'}>
          <Typography variant={'body2'} component={'span'}>
            <CoinDisplay dense maxCoins={3} money={getCoinsArray(goldCost)}/>
          </Typography>
          {hasMoney ? null : <StatusText status={'problem'}>Short</StatusText>}
        </Stack>}
      {carrier ? <Stack direction={'row'} alignItems={'center'} gap={1} flexWrap={'wrap'}>
        <Typography variant={'body2'} component={'span'}>
          {`Best capacity: ${carrier.character} (${formatNum(carrier.maxCapacity ?? 0, 'whole')})`}
        </Typography>
        {carrier.maxCapacity >= materialCost ? null : <StatusText status={'problem'}>Short</StatusText>}
      </Stack> : null}
    </ItemCard.Section> : null}
    <Typography variant={'caption'} color={'text.secondary'}>Click for the next levels and carry capacity</Typography>
  </Stack>;
};

// What a stamp costs to carry at the reducer in use: the smallest reducer that fits it, or none up to the cap
const reducerLine = (minReduction, reducer) => {
  if (!minReduction) return null;
  const { reduction } = minReduction;
  if (reduction == null) return `Over your carry capacity even at a ${MAX_STAMP_REDUCTION}% reducer`;
  if (reduction <= 0) return null;
  return reduction > reducer ? `Needs a ${formatNum(reduction, 'pct')} reducer to carry` : `Carries from a ${formatNum(reduction, 'pct')} reducer`;
};

// Every factor a stamp's bonus holds beside its base, as getStampBonus multiplies them (the game's StampBonusOfTypeX):
// the lab's doubler and the Liqorice Rolle charm on combat and skill stamps, Stamp Bonanza on the four base stats,
// the exalted multi. A factor fed by a failed section has no value
const BASE_STATS = ['BaseDmg', 'BaseHP', 'BaseAcc', 'BaseDef'];
const stampBoosts = ({ category, multiplier, stat, exalted }, { exaltedMulti, exaltedText, vaultBonus, charmBonus }) => [
  category !== 'misc' && multiplier > 1 ? { name: 'Certified Stamp Book', value: multiplier } : null,
  BASE_STATS.includes(stat) && vaultBonus > 0 ? { name: 'Stamp Bonanza', value: 1 + vaultBonus / 100 } : null,
  category !== 'misc' && charmBonus > 0 ? { name: 'Liqorice Rolle', value: 1 + charmBonus / 100 } : null,
  exalted ? { name: 'Exalted Stamps', value: exaltedText ? exaltedMulti : null } : null
].filter(Boolean);

// Up to two factors read as words; more open as a breakdown from their product, each factor named on the line
const boostLine = (boosts, stampName) => {
  const known = boosts.every(({ value }) => value != null);
  if (boosts.length <= 2 || !known) {
    return boosts.map(({ name, value }) => (value != null ? `${formatNum(value, 'mult')} from ${name}` : name)).join(', ');
  }
  const productText = formatNum(boosts.reduce((product, { value }) => product * value, 1), 'mult');
  const names = boosts.map(({ name }) => name);
  return <>
    <Breakdown asValue title={`${stampName} boosts`}
               data={createBreakdown(`${stampName} boosts`, productText, boosts.map(({ name, value }) => multiplierLine(name, value)))}>
      {productText}
    </Breakdown>
    {` from ${names.slice(0, -1).join(', ')} and ${names.at(-1)}`}
  </>;
};

// The picked stamp's details, under its name: its sentence filled as the game fills it, its state in words, what the
// next level costs against what you own, the next levels' costs and each top character's carry capacity
const stampDetails = (stamp, { keepGreenstacks, reducer, reducerUnknown, exaltedText, exaltedMulti, vaultBonus, charmBonus }, raises) => {
  const {
    displayName, level, maxLevel, gained, state: type, goldCost, materialCost,
    bestCharacter, ownedMats, greenStackOwnedMats, hasMoney, itemReq, minReduction
  } = stamp;
  // Below the max level a level costs coins; at it, raising the max costs the material
  const atMax = level >= maxLevel;
  const owned = (keepGreenstacks ? greenStackOwnedMats : ownedMats) ?? 0;
  const boosts = level > 0 ? stampBoosts(stamp, { exaltedMulti, exaltedText, vaultBonus, charmBonus }) : [];
  const costUnknown = atMax && reducerUnknown;
  const reducerText = level > 0 && atMax && !costUnknown ? reducerLine(minReduction, reducer) : null;
  return <>
    <Stack gap={1}>
      <Typography variant={'body2'} component={'div'}>
        {bonusLine(stamp)}</Typography>
      {boosts.length ? <Typography variant={'body2'} color={'text.secondary'} component={'div'}>
        {boostLine(boosts, cleanUnderscore(displayName))}</Typography> : null}
      {unobtainableStamps[displayName] ? <StatusText status={'locked'}>Unobtainable</StatusText> : null}
      {type ? <StatusText status={STATE_TONES[type] ?? 'problem'} wrap>{STATE_LABELS[type]}</StatusText> : null}
    </Stack>
    {level > 0 ? <ItemCard.Section label={atMax ? 'Upgrade the max level' : 'Next level'}>
      {costUnknown ? '-' : atMax
        ? <ItemCard.Cost icon={`data/${itemReq?.rawName}.png`} iconAlt={cleanUnderscore(itemReq?.name ?? '')}
                         need={materialCost} have={owned}/>
        : <Stack direction={'row'} alignItems={'center'} gap={1} flexWrap={'wrap'}>
          <Typography variant={'body2'} component={'span'}>
            <CoinDisplay dense maxCoins={3} money={getCoinsArray(goldCost)}/>
          </Typography>
          {hasMoney ? null : <StatusText status={'problem'}>Short</StatusText>}
        </Stack>}
      {reducerText ? <Typography variant={'body2'} color={'text.secondary'} component={'div'}>{reducerText}</Typography> : null}
    </ItemCard.Section> : null}
    {raises.length ? <ItemCard.Section label={'Next max levels'}>
      <NextRaises raises={raises.slice(0, RAISES_SHOWN)}/>
      <Typography variant={'caption'} color={'text.secondary'} component={'div'}>
        Each cost is for that upgrade alone, with a gilded stamp and no reducer. Coins cover the levels up to the new max. Each upgrade uses one gilded stamp and sets your reducer back to 0%.
      </Typography>
    </ItemCard.Section> : null}
    {level > 0 ? <ItemCard.Section label={'Carry capacity'}>
      <ItemCard.Facts rows={[
        ...(bestCharacter?.topCharacters ?? []).map(({ character, maxCapacity }) => [character,
          costUnknown || maxCapacity >= materialCost ? formatNum(maxCapacity ?? 0, 'whole')
            : <>{formatNum(maxCapacity ?? 0, 'whole')} <StatusText status={'problem'}>Short</StatusText></>]),
        ['In storage', formatNum(owned, 'whole')],
        gained > 0 ? ['Levels gained since your snapshot', formatNum(gained)] : null
      ]}/>
    </ItemCard.Section> : null}
  </>;
};

// Absent entirely when a caller skipped the calculation, versus present with a null reduction,
// which is the real "no reducer value fits this in carry capacity" answer.
const isOutOfReach = (minReduction) => Boolean(minReduction) && minReduction.reduction == null;

// A Meritocracy what-if's help: the merit's size at your Meritocracy multi, and whether it is the one active now
const meritHelp = (merit, effect) => {
  const size = merit?.bonus ? ` ${effect(formatNum(1 + merit.bonus / 100, 'mult'))}` : '';
  return `Costs as if this Meritocracy bonus were the active one.${size}${merit?.selected ? ' It is active now.' : ''}`;
};

// One of STAMP_STATES for a stamp; mode is 'money' below its max level, 'material' at it.
const stampState = (stamp, mode, { keepGreenstacks, steps, reducer, account, characters, gilded, bestCarry, merits }) => {
  const { materials, level, hasMoney, hasMaterials, greenStackHasMaterials, enoughPlayerStorage, minReduction } = stamp;
  if (level <= 0) return 'level';
  if (!hasMoney && mode === 'money') return 'money';
  // Out of reach outranks everything below, gear cost included: no reducer value fits the cost in
  // carry capacity, so nothing about the cost's shape is actionable yet. Stored materials are
  // deliberately not part of it: a material shortage is 'materials'.
  if (mode === 'material' && isOutOfReach(minReduction)) return 'impossible';
  // Equipment cost before every remaining material state: the parser only fills `materials` when the
  // required item is gear (isEquipmentItem), and that gate outranks how many sub-materials happen to
  // be on hand.
  if (materials?.length > 0) return 'equipments';
  if (!enoughPlayerStorage && mode === 'material') return 'player';
  if (mode === 'material' && (!hasMaterials || (keepGreenstacks && !greenStackHasMaterials))) return 'materials';
  if (!hasMoney) return 'money';
  // A level below the max costs coins, which no reducer changes: only a max raise's material can fit a lower one. (The old
  // page asked this of coin levels too, so nearly every coin level read "at the previous reducer".)
  if (mode === 'money') return 'upgradable';
  // The step below the reducer in use: a typed reducer between two steps still has one before it
  const previous = steps.filter((step) => step < reducer).at(-1);
  const atPrevious = reducer !== 0 && previous !== undefined
    ? evaluateStamp(stamp, account, characters, gilded, previous, bestCarry, false, merits)
    : null;
  if (atPrevious?.materials?.length === 0 && atPrevious?.hasMaterials && atPrevious?.enoughPlayerStorage && atPrevious?.hasMoney) {
    return 'reduction';
  }
  return 'upgradable';
};

// Past these the drawer is a wall of numbers no one is about to pay
const RAISES_SHOWN = 15;

// Each raise of the max level: every row pays the same material, named above the table
const NextRaises = ({ raises }) => <DataTable
  fits
  rows={raises}
  rowKey={'level'}
  columns={[
    { key: 'level', label: 'To', value: ({ level }) => level },
    { key: 'material', label: 'Cost', numeric: true, render: ({ materialCost }) => shortCount(materialCost) },
    {
      key: 'coins',
      label: 'Coins',
      numeric: true,
      // Kruker Stamp's coins overflow to Infinity late on, which draws no coins at all
      render: ({ goldCost }) => (Number.isFinite(goldCost) ? <CoinDisplay dense maxCoins={2} money={getCoinsArray(goldCost)}/> : null)
    },
    { key: 'need', label: 'Needs', numeric: true, render: needText }
  ]}
/>;

export default Stamps;
