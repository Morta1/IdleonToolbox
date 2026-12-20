import { NextSeo } from 'next-seo';
import React, { useContext, useState } from 'react';
import { Box, Stack } from '@mui/material';
import Button from '@mui/material/Button';
import { useLocalStorage } from '@mantine/hooks';
import { AppContext } from '@components/common/context/AppProvider';
import Notice from '@components/common/Notice';
import PageSettings, { usePageSettings } from '@components/common/PageSettings';
import HeaderCharacterPicker from '@components/tools/HeaderCharacterPicker';
import { MissingSections } from '@components/common/styles';
import { notify } from '@components/common/Overlays/notify';
import useFormatDate from '@hooks/useFormatDate';
import useToolbarState from '@hooks/useToolbarState';
import useNow from '@hooks/useNow';
import { cleanUnderscore } from '@utility/helpers';
import { format, isSameDay } from 'date-fns';
import Tracker, { TRACKER_TOOLBAR } from '@components/tools/active-calculator/Tracker';
import { RunCard, RunHero, RunList } from '@components/tools/active-calculator/RunPanels';
import {
  bestRunHere,
  groupOfId,
  mapNameOf,
  ownedMatches,
  getRunRows,
  runGroups,
  runHours,
  saveTimeOf,
  summarizeRun,
  takeRunSnapshot,
  totalKills
} from '@parsers/misc/activeRun';
import {
  fitGoals,
  fitPins,
  fitRunsToBudget,
  GOALS_KEY,
  PINS_KEY,
  reachedStorage,
  RUN_KEY,
  RUNS_KEY
} from '@utility/activeRunStorage';

// The signed-out page's tracker: what a run tracks, at zero
const SAMPLE_ROWS = [
  { id: 'kills', group: 'Kills', name: 'Kills on each map you fight on', icon: 'KillsSkull', fact: 'Includes bonus kills from kills per kill', kind: 'whole', kills: true },
  { id: 'exp', group: 'EXP', name: 'Class EXP', icon: 'ExpBalloon1', kind: 'amount' },
  { id: 'items', group: 'Drops', name: 'Items', icon: 'Copper', fact: 'Every item you pick up, bag and chest together', kind: 'whole' },
  { id: 'card', group: 'Drops', name: 'Cards', icon: 'CardsA0', fact: 'Each card that dropped, with its next star', kind: 'whole' },
  { id: 'obolFragments', group: 'Drops', name: 'Obol Fragments', icon: 'ObolFrag', fact: 'Counts every source: auto trash, trashing by hand and the arcade', kind: 'whole' },
  { id: 'coins', group: 'Drops', name: 'Coins', icon: 'Coins3', kind: 'whole' }
].map((row) => ({ ...row, before: 0, now: 0, gained: 0 }));
const SECTION_NAMES = {
  storage: 'Storage', cards: 'Cards', obols: 'Obols', alchemy: 'Alchemy', breeding: 'Breeding',
  royalGuardian: 'Royal Guardian', tesseract: 'Tesseract'
};
// The groups whose rows come from a section that can fail on its own
// The sections a group's rows come from that can fail on their own: Drops holds both cards and obols
const GROUP_SECTIONS = [['Drops', 'cards', 'Cards'], ['Drops', 'obols', 'Obols']];
const SETTINGS = { compare: 'none', unit: 'hour' };
// A save older than this when a run starts holds play that would count in the run
const STALE_MS = 10 * 60 * 1000;
const COLUMNS_SX = {
  containerType: 'inline-size',
  '& > .cols': {
    display: 'grid', gap: 1, gridTemplateColumns: 'minmax(0, 1fr)',
    '@container (min-width: 960px)': { gridTemplateColumns: '340px minmax(0, 1fr)', alignItems: 'start', gap: 2.5 }
  },
  // Each column's own grid takes its width, never its content's: the runs strip scrolls inside it on a phone
  '& .side': {
    display: 'grid', gap: 1, minWidth: 0, gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'start',
    '@container (min-width: 960px)': { position: 'sticky', top: 72, gap: 1.25 }
  },
  '& .main': { display: 'grid', gap: 1, minWidth: 0, gridTemplateColumns: 'minmax(0, 1fr)', '@container (min-width: 960px)': { gap: 1.25 } }
};

const ActiveStuffCalculator = () => {
  const { state } = useContext(AppContext);
  const formatDate = useFormatDate();
  const [run, setRun, removeRun] = useLocalStorage({ key: RUN_KEY });
  const [runs, setRuns] = useLocalStorage({ key: RUNS_KEY, defaultValue: [] });
  const [pins, setPins] = useLocalStorage({ key: PINS_KEY, defaultValue: [] });
  const [goals, setGoals] = useLocalStorage({ key: GOALS_KEY, defaultValue: {} });
  const [pickedChar, setPickedChar] = useLocalStorage({ key: 'active-stuff-calculator:character' });
  const [toolbar, setToolbar] = useToolbarState('active-stuff-calculator', TRACKER_TOOLBAR);
  const [settings, setSettings, resetSettings] = usePageSettings('active-stuff-calculator', SETTINGS);
  const [viewing, setViewing] = useState(null);
  const [measure, setMeasure] = useState('kills');
  const [storageFull, setStorageFull] = useState(false);
  // The clock for "3m ago" and the stale save warning
  const now = useNow(30000);

  const account = state?.account;
  const characters = state?.characters;
  const validRun = run?.v === 2 ? run : null;
  const selectedChar = String(characters?.[pickedChar] ? pickedChar : validRun?.playerId ?? characters?.[0]?.playerId ?? 0);
  const character = characters?.[selectedChar];
  const ownRun = validRun && `${validRun.playerId}` === selectedChar ? validRun : null;
  const runOwner = validRun ? characters?.[validRun.playerId] : null;
  const saveTime = saveTimeOf(account);
  const hours = ownRun ? runHours(ownRun, account) : null;
  // Pinned rows and rows with a goal stay listed in every run, changed or not
  const keepIds = [...(Array.isArray(pins) ? pins : []), ...Object.keys(goals ?? {}).filter((id) => id !== 'expLevel')];
  const rows = ownRun ? getRunRows(ownRun, account, character, keepIds, characters) : [];
  const kills = totalKills(rows);
  const live = ownRun && hours ? summarizeRun(ownRun, rows, hours) : null;
  const pastRuns = Array.isArray(runs) ? runs : [];
  const viewed = viewing ? pastRuns.find((entry) => entry.id === viewing) : null;
  const shownRun = viewed ?? live;
  const allRuns = [...(live ? [live] : []), ...pastRuns];
  const best = shownRun ? bestRunHere(allRuns, shownRun.playerId, shownRun.mapIndex) : null;
  const runsHere = shownRun ? allRuns.filter((entry) => entry.playerId === shownRun.playerId && entry.mapIndex === shownRun.mapIndex).length : 0;
  const compareRun = settings.compare === 'previous' ? pastRuns.find((entry) => entry.playerId === live?.playerId) ?? null
    : settings.compare === 'best' && best?.id !== live?.id ? best : null;
  const mode = viewed ? 'past' : !ownRun ? (validRun && runOwner ? 'other' : 'start') : hours ? 'measured' : 'waiting';
  // Before a run: the tracker as a run would start it now, so pins and goals can be set first
  const preview = mode === 'start' || mode === 'other';
  const previewSnapshot = preview && character ? takeRunSnapshot(account, character) : null;
  const previewRows = previewSnapshot ? getRunRows(previewSnapshot, account, character, keepIds, characters) : [];
  // Find also lists items the player owns that haven't dropped, so they can be pinned or given a goal before they do
  const baseRows = preview ? previewRows : rows;
  const foundRows = !viewed && (ownRun || preview) ? ownedMatches(account, character, toolbar.search ?? '',
    (ownRun ?? previewSnapshot)?.items ?? null, new Set(baseRows.map(({ id }) => id))) : [];
  // A run on another character still shows in Your runs
  const ownerHours = !ownRun && validRun && runOwner ? runHours(validRun, account) : null;
  const ownerLive = ownerHours ? summarizeRun(validRun, getRunRows(validRun, account, runOwner), ownerHours) : null;
  const compareNote = settings.compare === 'best' && live && best?.id === live.id
    ? 'This is your best run here, so there is nothing to compare it with' : null;

  const write = (key, setter, value) => {
    setter(value);
    setStorageFull(!reachedStorage(key, value));
  };
  const keepRuns = (next) => write(RUNS_KEY, setRuns, fitRunsToBudget(next));
  const archiveLive = () => {
    if (!validRun) return;
    const owner = characters?.[validRun.playerId];
    const ownerRows = owner ? getRunRows(validRun, account, owner) : [];
    const summary = summarizeRun(validRun, ownerRows, runHours(validRun, account));
    if (summary) keepRuns([summary, ...pastRuns.filter((entry) => entry.id !== summary.id)]);
  };
  // New run and Cancel both act on one tap, so each can be undone
  const startRun = () => {
    const before = { run, runs: pastRuns };
    archiveLive();
    setViewing(null);
    write(RUN_KEY, setRun, takeRunSnapshot(account, character));
    notify(`Measuring ${character?.name ?? 'this character'} from the ${formatTime(saveTime)} save`, {
      undo: () => {
        write(RUN_KEY, setRun, before.run ?? null);
        keepRuns(before.runs);
      }
    });
  };
  const cancelRun = () => {
    const before = run;
    removeRun();
    notify('Run cancelled', { undo: () => write(RUN_KEY, setRun, before) });
  };
  const removePast = (run) => {
    setViewing(null);
    keepRuns(pastRuns.filter((entry) => entry.id !== run.id));
    notify('Run removed', { undo: () => keepRuns([...pastRuns]) });
  };
  // Today 14:02, or Nov 30 21:40: the year only crowds out the run's length
  const runDate = (time) => `${now && isSameDay(time, now) ? 'Today' : format(time, 'MMM d')} ${formatDate(time, { timeOnly: true, showSeconds: false })}`;
  const togglePin = (id) => write(PINS_KEY, setPins, fitPins(pins.includes(id) ? pins.filter((pin) => pin !== id) : [...pins, id]));
  const setGoal = (id, value) => {
    const { [id]: _, ...rest } = goals ?? {};
    write(GOALS_KEY, setGoals, fitGoals(value ? { ...rest, [id]: value } : rest));
  };

  // A past run keeps gains only: its rows are named from what it kept
  const pastRows = viewed ? Object.entries(viewed.rows).map(([id, gained]) => {
    const [name, icon] = viewed.names?.[id] ?? [id, null];
    return { id, name, icon, group: groupOfId(id), gained, before: null, now: null, kind: 'amount', kills: id.startsWith('kills:'), coins: id === 'coins' };
  }) : [];
  const topLoot = (entries) => entries.filter((entry) => entry.id.startsWith('item:') && entry.gained > 0)
    .toSorted((a, b) => b.gained - a.gained)[0];
  const topRow = topLoot(viewed ? pastRows : rows);
  const groups = runGroups(viewed ? characters?.[viewed.playerId]?.class : character?.class)
    .filter((group) => !viewed || pastRows.some((entry) => entry.group === group));
  const failedNames = GROUP_SECTIONS
    .filter(([, section]) => account?.failedSections?.includes(section) || account?.failedSections?.includes('*'))
    .reduce((res, [group, , name]) => ({ ...res, [group]: res[group] ? `${res[group]} and ${name}` : name }), {});
  // A save from today reads as its time; any other day carries its date, so a 2 day run doesn't read as one afternoon
  const formatTime = (time) => {
    if (!time) return '-';
    const clock = formatDate(time, { timeOnly: true, showSeconds: false });
    return now && isSameDay(time, now) ? clock : `${format(time, 'MMM d')} ${clock}`;
  };
  const stale = now && saveTime ? now - saveTime > STALE_MS : false;
  const skillsChar = character?.skillsInfo?.character;

  return <>
    <NextSeo
      title="Active Stuff Calculator | Idleon Toolbox"
      description="Calculate active gameplay item drops, resource gains, and efficiency for your Legends of Idleon characters"
    />
    <MissingSections account={account} names={SECTION_NAMES}/>
    {storageFull ? <Notice tone={'missing'} sx={{ mb: 2 }}>
      Your browser&apos;s storage for this site is full, so your last change here may not be kept after you close the page.
    </Notice> : null}
    {state?.emptyAccount && !character ? <>
      <Notice tone={'signin'} sx={{ mb: 2 }}>Sign in to measure what you gain while you play.</Notice>
      <Box sx={COLUMNS_SX}>
        <div className={'cols'}>
          <div className={'side'}><RunCard mode={'signedout'}/></div>
          <div className={'main'}>
            <Tracker rows={SAMPLE_ROWS} groups={['Kills', 'EXP', 'Drops']} mode={'sample'} hours={null} kills={0}
                     toolbar={toolbar} setToolbar={setToolbar} unit={'hour'} pins={[]} togglePin={() => {}} goals={{}}
                     setGoal={() => {}}/>
          </div>
        </div>
      </Box>
    </> : null}
    {character ? <>
      {/* Its settings change the rates of a measured run: before one they would change nothing */}
      {mode === 'measured' || mode === 'past' ? <PageSettings state={settings} defaults={SETTINGS} onChange={setSettings} onReset={resetSettings}>
        <PageSettings.Select name={'compare'} label={'Compare with'} defaultValue={'none'}
                             options={[['none', 'None'], ['previous', 'Previous run'], ['best', 'Best run here']]}
                             help={'Each row shows its rate in that run beside this one.'}/>
        <PageSettings.Select name={'unit'} label={'Rate'} defaultValue={'hour'}
                             options={[['hour', 'Per hour'], ['kills', 'Per 1,000 kills']]}
                             help={'Per 1,000 kills compares drops between runs of different speed. Kills stay per hour.'}/>
      </PageSettings> : null}
      <HeaderCharacterPicker characters={characters} value={selectedChar} onChange={(next) => {
        setViewing(null);
        setPickedChar(next);
      }}/>
      <Box sx={COLUMNS_SX}>
        <div className={'cols'}>
          <div className={'side'}>
            <RunCard mode={mode === 'past' ? (ownRun ? (hours ? 'measured' : 'waiting') : validRun && runOwner ? 'other' : 'start') : mode}
                     name={character?.name} ownerName={runOwner?.name} saveTime={saveTime} startTime={validRun?.start} now={now}
                     hours={validRun ? runHours(validRun, account) : null} mapIndex={(live ?? ownerLive)?.mapIndex ?? validRun?.mapIndex} formatTime={formatTime}
                     stale={stale} onStart={startRun} onCancel={cancelRun}
                     onShowOwner={() => setPickedChar(String(validRun?.playerId))}/>
            <RunList runs={pastRuns} live={live ?? ownerLive} best={best} viewing={viewed?.id ?? live?.id} formatDate={runDate}
                     onView={(id) => {
                       if (id === ownerLive?.id) setPickedChar(String(validRun?.playerId));
                       setViewing(id === live?.id || id === ownerLive?.id ? null : id);
                     }}/>
          </div>
          <div className={'main'}>
            {viewed ? <Stack direction={'row'} gap={1.5} rowGap={0.75} alignItems={'center'} flexWrap={'wrap'} justifyContent={'space-between'}
                             sx={{ bgcolor: 'primary.soft', border: '1px solid', borderColor: 'primary.edge', borderRadius: '10px', p: '8px 12px', fontSize: 13 }}>
              <span>Viewing a past run of <b>{cleanUnderscore(viewed.name)}</b> on {mapNameOf(viewed.mapIndex)}. Saved runs keep gains only, goals show on the live run.</span>
              <Stack direction={'row'} gap={1}>
                <Button size={'small'} color={'error'} onClick={() => removePast(viewed)}>Remove run</Button>
                <Button size={'small'} variant={'contained'} onClick={() => setViewing(null)}>{live ? 'Back to this run' : 'Close'}</Button>
              </Stack>
            </Stack> : null}
            {shownRun ? <RunHero run={shownRun} measure={measure} setMeasure={setMeasure} topRow={topRow} best={best} runsHere={runsHere}
                                 compareRun={viewed ? null : compareRun}
                                 compareLabel={settings.compare === 'previous' ? 'Previous run' : 'Best run here'}/> : null}
            <Tracker rows={viewed ? pastRows : [...baseRows, ...foundRows]} groups={groups} mode={preview ? 'preview' : mode}
                     hours={viewed ? viewed.hours : hours} compareNote={compareNote}
                     kills={viewed ? viewed.kills : kills} toolbar={toolbar} setToolbar={setToolbar}
                     unit={settings.unit} compareRun={compareRun}
                     compareLabel={settings.compare === 'previous' ? 'Previous run' : 'Best here'} pins={pins} togglePin={togglePin}
                     goals={goals} setGoal={setGoal} level={skillsChar?.level} expReq={skillsChar?.expReq}
                     failedNames={failedNames}/>
          </div>
        </div>
      </Box>
    </> : null}
  </>;
};

export default ActiveStuffCalculator;
