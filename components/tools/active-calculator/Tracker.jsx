import React, { useEffect, useRef, useState } from 'react';
import { Box, InputBase, Stack, Typography } from '@mui/material';
import Button from '@mui/material/Button';
import { IconPin, IconPinFilled, IconSearch, IconTarget } from '@tabler/icons-react';
import GameIcon from '@components/common/GameIcon';
import NumberField from '@components/common/NumberField';
import CoinDisplay from '@components/common/CoinDisplay';
import { cardSurface } from '@components/common/cards/tokens';
import { formatDuration, formatNum, getCoinsArray } from '@utility/helpers';
import { getExpForLevel, GROUPS } from '@parsers/misc/activeRun';
import { getKillsForMapMulti } from '@parsers/class-specific/tesseract';

export const TRACKER_TOOLBAR = { search: '', group: 'all', beforeNow: false };
const SUBS = {
  waiting: 'gains appear after your next cloud save', preview: 'what a run will track, as of your last save',
  past: 'saved gains', sample: 'sign in to see your own'
};

const finite = (value) => value !== null && value !== undefined && Number.isFinite(value);

// Coins in a cell: the two highest tiers on one line, as the hero reads them; five tiers overran the column
const coins = (value) => (finite(value) ? <Box component={'span'} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, whiteSpace: 'nowrap' }}>
  {value < 0 ? '-' : null}<CoinDisplay dense maxCoins={2} money={getCoinsArray(Math.abs(value))}/>
</Box> : null);

const multiText = (value) => formatNum(value, 'mult', { precise: true });

const amount = (row, value) => (!finite(value) ? '-' : row.coins ? coins(value) : formatNum(value, row.kind));
const signed = (row, value) => {
  if (!finite(value)) return '-';
  if (row.coins) return coins(value);
  return `${value > 0 ? '+' : ''}${formatNum(value, row.kind)}`;
};

// A row's rate in a run: per hour, or per 1,000 kills for what kills drop (a kill row is always per hour)
export const rateIn = (row, gained, hours, kills, unit) => {
  if (!finite(gained) || !hours) return null;
  if (unit === 'kills' && !row.kills) return kills > 0 ? (gained / kills) * 1000 : null;
  return gained / hours;
};
const unitOf = (row, unit) => (unit === 'kills' && !row.kills ? '/1k kills' : '/hr');
const pctChange = (mine, theirs) => (theirs ? ((mine / theirs) - 1) * 100 : null);

const Bar = ({ before, gained, label }) => <Box role={'progressbar'} aria-label={label} aria-valuemin={0} aria-valuemax={100}
                                                aria-valuenow={Math.round((before + gained) * 100)}
                                                sx={{ position: 'relative', height: 6, borderRadius: 3, bgcolor: 'action.hover', overflow: 'hidden' }}>
  <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: `${before * 100}%`, bgcolor: 'primary.main' }}/>
  <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: `${before * 100}%`, width: `${gained * 100}%`, bgcolor: 'success.main' }}/>
</Box>;

const LINK_SX = {
  background: 'none', border: 0, p: 0, font: 'inherit', fontSize: 12, color: 'primary.main', cursor: 'pointer',
  textDecoration: 'underline dotted', textUnderlineOffset: '3px'
};
const TextButton = ({ onClick, children, sx }) => <Box component={'button'} type={'button'} onClick={onClick} sx={[LINK_SX, sx]}>{children}</Box>;

// pending: what the time-left slot says before a run has a rate (waiting), or nothing before a run starts
const etaOf = (left, perHour, measured, etaHours, pending) => {
  if (left <= 0) return <span className={'eta'}>Reached</span>;
  if (!measured) return pending ? <span className={'eta slow'}>{pending}</span> : null;
  const hours = etaHours !== undefined ? etaHours : perHour > 0 ? left / perHour : null;
  if (hours > 0) return <span className={'eta'}>{formatDuration(hours * 3600)} left</span>;
  return <span className={'eta slow'}>{perHour < 0 ? 'Going down' : 'No gain yet'}</span>;
};

// Opens with the field focused; Escape leaves it as it was
const GoalForm = ({ label, placeholder, value, onSave, onCancel, extra, integer = true, min = 0, max }) => {
  const [draft, setDraft] = useState(value ?? null);
  const formRef = useRef(null);
  useEffect(() => {
    formRef.current?.querySelector('input')?.focus();
  }, []);
  return <Stack component={'form'} ref={formRef} direction={'row'} gap={0.75} alignItems={'center'} flexWrap={'wrap'}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') onCancel();
                }}
                onSubmit={(event) => {
                  event.preventDefault();
                  onSave(draft);
                }}>
    <NumberField ariaLabel={label} placeholder={placeholder} value={draft} onChange={setDraft} integer={integer} min={min} max={max} help={false} sx={{ width: 120 }}/>
    <Stack direction={'row'} gap={0.5}>
      <Button type={'submit'} size={'small'} variant={'contained'}>Save</Button>
      {extra}
      <Button size={'small'} onClick={onCancel}>Cancel</Button>
    </Stack>
  </Stack>;
};

// Total EXP from the start of a level to the start of another
const expBetween = (fromLevel, toLevel) => {
  let total = 0;
  for (let level = fromLevel; level < toLevel; level++) total += getExpForLevel(level);
  return total;
};

// The goal column: the game's own target, or the player's, with its two-tone bar and time left. rate and versus ride along
// on a phone, where the rate column is gone.
const GoalCell = ({ row, measured, pending, hours, goals, setGoal, editing, setEditing, level, expReq, rate, versus }) => {
  const perHour = measured && hours && finite(row.gained) ? row.gained / hours : 0;
  const goal = row.goal;
  const top = (what, eta) => <div className={'top'}>{rate}<span className={'what'}>{what}</span>{eta}</div>;
  const tail = versus ? <span className={'cmpm'}>{versus}</span> : null;
  if (!goal) return rate || tail ? <>{top(null, null)}{tail}</> : null;
  if (goal.kind === 'exp') {
    const target = goals?.expLevel > level ? goals.expLevel : null;
    if (editing === row.id) {
      return <GoalForm label={'Target level'} placeholder={'Level'} value={target} onCancel={() => setEditing(null)}
                       onSave={(next) => {
                         setGoal('expLevel', next > level ? next : null);
                         setEditing(null);
                       }}
                       extra={<Button size={'small'} onClick={() => {
                         setGoal('expLevel', null);
                         setEditing(null);
                       }}>Clear target</Button>}/>;
    }
    if (!finite(row.now) || !finite(level)) return tail;
    const need = target ? expReq + expBetween(level + 1, target) : expReq;
    const left = need - row.now;
    const share = need > 0 ? Math.min(1, row.now / need) : 0;
    // A level up resets the bar, so a run that levelled gained everything in this one
    const gainedShare = measured ? Math.min(share, Math.max(0, (row.gained ?? 0) / need)) : 0;
    return <>
      {top(<TextButton onClick={() => setEditing(row.id)}>
        {target ? `Lv ${target}: ${formatNum(left, 'whole')} EXP to go` : `Lv ${level + 1} (next level): ${formatNum(share * 100, 'pct')}`}
      </TextButton>, etaOf(left, perHour, measured, undefined, pending))}
      <Bar before={share - gainedShare} gained={gainedShare} label={`${row.name} goal`}/>
      {tail}
    </>;
  }
  let target = goal.target;
  const multi = goal.kind === 'multi' ? goals?.[row.id] : null;
  if (goal.kind === 'item' || goal.kind === 'multi') {
    target = goals?.[row.id];
    if (editing === row.id && goal.kind === 'multi') {
      return <GoalForm label={`Target multiplier for ${row.name}`} placeholder={'1.5x'} value={multi} integer={false} min={1} max={goal.max}
                       onCancel={() => setEditing(null)} onSave={(next) => {
                         setGoal(row.id, next > 1 ? next : null);
                         setEditing(null);
                       }}/>;
    }
    if (editing === row.id) {
      return <GoalForm label={`Own how many ${row.name}?`} placeholder={'How many?'} value={target} onCancel={() => setEditing(null)} onSave={(next) => {
        setGoal(row.id, next > 0 ? next : null);
        setEditing(null);
      }}/>;
    }
    // No goal yet: a small target button, so 30 rows don't each shout "Set a goal"
    if (!target) {
      return <>{top(<button type={'button'} className={'goalbtn'} aria-label={`Set a goal for ${row.name}`}
                            onClick={() => setEditing(row.id)}><IconTarget size={16}/></button>, null)}{tail}</>;
    }
  }
  if (!target || !finite(row.now)) return tail;
  // A goal saved before the cap was lower, or by a character with a higher one: no number of kills reaches it
  if (multi > goal.max) {
    return <>{top(<TextButton onClick={() => setEditing(row.id)}>{multiText(multi)}</TextButton>,
      <span className={'eta slow'}>Your cap is {multiText(goal.max)}</span>)}{tail}</>;
  }
  if (multi) target = getKillsForMapMulti(100 * (multi - 1));
  const left = target - row.now;
  const before = Math.min(1, Math.max(0, (row.before ?? 0) / target));
  const gained = measured ? Math.min(1 - before, Math.max(0, (row.gained ?? 0) / target)) : 0;
  const label = multi ? multiText(multi) : goal.label;
  const words = <>{label ? `${label}: ` : ''}{row.coins ? coins(target) : `${formatNum(row.now, 'whole')} of ${formatNum(target, 'whole')}`}</>;
  return <>
    {top(goal.kind !== 'auto' ? <TextButton onClick={() => setEditing(row.id)}>{words}</TextButton> : words,
      etaOf(left, perHour, measured, row.etaHours, pending))}
    <Bar before={before} gained={gained} label={`${row.name} goal`}/>
    {tail}
  </>;
};

// An item's line is what you own, bag and chest together; one found by a search says it hasn't dropped this run
const factOf = (row) => {
  if (row.found) return `Not gained this run, ${formatNum(row.now, 'whole')} owned`;
  if (row.bag !== undefined) return row.now ? `${formatNum(row.now, 'whole')} owned` : 'None left';
  if (finite(row.multi)) return `${multiText(row.multi)} now, ${row.fact}`;
  return row.fact;
};

const DETAIL_KIND = { 'Militia per hour': 'rate', 'Yours per hour': 'rate' };

// Three drops or fewer say nothing about a drop rate: no per kill line and no rate for them
const FEW = 3;
const perKillText = (row, kills) => {
  if (!row.id.startsWith('item:') && row.id !== 'obolFragments' || !(row.gained > FEW) || !(kills > 0)) return null;
  const each = row.gained / kills;
  return each >= 0.01 ? `${formatNum(each, 'amount')} per kill` : `1 per ${formatNum(1 / each, 'whole')} kills`;
};

const GRID = {
  plain: { cols: '32px minmax(180px, 1.6fr) 84px 150px minmax(190px, 1.3fr)', areas: ['pin', 'name', 'gain', 'rate', 'goal'] },
  beforeNow: { cols: '32px minmax(150px, 1.4fr) 84px 84px 80px 130px minmax(160px, 1fr)', areas: ['pin', 'name', 'snap', 'nowc', 'gain', 'rate', 'goal'] },
  waiting: { cols: '32px minmax(200px, 1.6fr) minmax(220px, 1.3fr)', areas: ['pin', 'name', 'goal'] },
  past: { cols: 'minmax(200px, 1.6fr) 92px 180px', areas: ['name', 'gain', 'rate'] }
};
const areas = (...lines) => lines.map((line) => `"${line.join(' ')}"`).join(' ');
// A second line under a row: the pin keeps its column, the rest of the row's width takes area
const under = (grid, area) => grid.areas.map((name) => (name === 'pin' ? 'pin' : area));
// The tracker measures itself: beside one side ad at 1366 its desktop layout no longer fits, so it takes the phone's
const NARROW = '@container tracker (max-width: 759px)';
const WIDE = '@container tracker (min-width: 900px)';
const SMALL = { fontSize: 12, color: 'text.secondary' };

// The tracker's look, from the board: rows on a grid, the goal column's top line and bar, group headings in their colour
const trackerSx = (grid) => ({
  containerType: 'inline-size', containerName: 'tracker', fontSize: 14, lineHeight: 1.4,
  // Screen reader labels for the cells, pinned inside their cell so they never widen the page
  '& .sr': { position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' },
  '& .gain, & .rate, & .goal': { position: 'relative' },
  '& .bar-head': { display: 'flex', flexWrap: 'wrap', gap: '8px 12px', alignItems: 'center', p: '10px 12px', borderBottom: '1px solid', borderColor: 'divider' },
  '& .title': { fontWeight: 700, fontSize: 16, mr: 'auto' },
  '& .title small': { fontWeight: 400, ...SMALL, fontSize: 13, ml: 0.75 },
  '& .chips': { display: 'inline-flex', gap: 0.5, flexWrap: 'wrap', minWidth: 0 },
  '& .chip, & .toggle': {
    flex: 'none', border: '1px solid', borderColor: 'divider', bgcolor: 'transparent', p: '3px 10px', font: 'inherit', fontSize: 12,
    color: 'text.primary', cursor: 'pointer', whiteSpace: 'nowrap'
  },
  '& .chip': { borderRadius: 999 },
  '& .toggle': { borderRadius: 1.5, color: 'text.secondary' },
  '& .chip[aria-pressed="true"], & .toggle[aria-pressed="true"]': { bgcolor: 'primary.soft', borderColor: 'primary.main', color: 'primary.main', fontWeight: 600 },
  '& .find': { border: '1px solid', borderColor: 'divider', borderRadius: 1.5, px: 1, fontSize: 13, width: 150, bgcolor: 'background.default' },
  '& .findbtn': { display: 'none', width: 30, height: 28, borderRadius: 1.5, border: '1px solid', borderColor: 'divider', bgcolor: 'transparent', color: 'text.secondary', p: 0, placeItems: 'center', cursor: 'pointer' },
  '& .findbtn[aria-pressed="true"]': { color: 'primary.main', borderColor: 'primary.main' },
  '& .row, & .colhead': { display: 'grid', gridTemplateColumns: GRID[grid].cols, gridTemplateAreas: areas(GRID[grid].areas), columnGap: 1.5, alignItems: 'center', px: 1.5 },
  // Before and now: a line under the row until there is room for its two columns
  '& .row.bn': { gridTemplateAreas: areas(GRID[grid].areas, under(GRID[grid], 'bnm')) },
  // A row with details keeps its details line under the before and now one, at every width
  '& .row.bn.hasdet': { gridTemplateAreas: areas(GRID[grid].areas, under(GRID[grid], 'bnm'), under(GRID[grid], 'det')) },
  '& .bn .snap, & .bn .nowc, & .colhead .bnh': { display: 'none' },
  '& .bn .bnm': { display: 'block' },
  [WIDE]: {
    '& .row.bn, & .colhead.bn': { gridTemplateColumns: GRID.beforeNow.cols, gridTemplateAreas: areas(GRID.beforeNow.areas) },
    '& .row.bn.hasdet': { gridTemplateAreas: areas(GRID.beforeNow.areas, under(GRID.beforeNow, 'det')) },
    '& .bn .snap, & .bn .nowc, & .colhead .bnh': { display: 'block' },
    '& .bn .bnm': { display: 'none' }
  },
  '& .colhead': { fontSize: 11, textTransform: 'uppercase', letterSpacing: '.05em', color: 'text.secondary', py: 1, borderBottom: '1px solid', borderColor: 'divider' },
  '& .colhead .n': { textAlign: 'right' },
  '& .grp': { display: 'flex', alignItems: 'baseline', gap: 1, p: '10px 12px 4px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em', color: 'primary.main', fontWeight: 700 },
  '& .grp.cls': { color: 'text.success' },
  '& .grp .cnt': { color: 'text.secondary', fontWeight: 500, textTransform: 'none', letterSpacing: 0 },
  '& .row': { minHeight: 52, py: '7px', borderTop: '1px solid', borderColor: 'divider' },
  '& .grp + .row': { borderTop: 0 },
  '& .row:hover': { bgcolor: 'action.hover' },
  '& .row.pinned': { bgcolor: 'primary.soft' },
  '& .row.hasdet': { gridTemplateAreas: areas(GRID[grid].areas, under(GRID[grid], 'det')) },
  '& .name': { gridArea: 'name', display: 'flex', gap: 1.25, alignItems: 'center', minWidth: 0 },
  '& .name .t': { minWidth: 0, display: 'grid', gap: '1px' },
  '& .name .t b': { fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  '& .name .t span': SMALL,
  '& .gain': { gridArea: 'gain', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 700, color: 'text.success' },
  '& .gain.zero': { color: 'text.secondary', fontWeight: 500 },
  // Spent or used up during the run: a drop reads red, as the site's tables sign a change
  '& .gain.down, & .rate.down, & .goal .ratem.down': { color: 'text.error' },
  '& .rate': { gridArea: 'rate', textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
  '& .rate .u': SMALL,
  '& .cmp': { display: 'block', ...SMALL },
  '& .snap': { gridArea: 'snap' },
  '& .nowc': { gridArea: 'nowc' },
  '& .snap, & .nowc': { textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: 'text.secondary', fontSize: 13 },
  '& .bnm': { display: 'none', gridArea: 'bnm', ...SMALL },
  // One track as wide as the cell: a long goal line clips instead of pushing the bar under the pin
  '& .goal': { gridArea: 'goal', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '3px', minWidth: 0 },
  // Time left drops under the goal when both don't fit, so the goal itself stays readable
  '& .goal .top': { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 1, rowGap: 0, ...SMALL, fontVariantNumeric: 'tabular-nums', alignItems: 'baseline' },
  '& .goal .what': { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& .goal .eta': { color: 'text.primary', fontWeight: 600, whiteSpace: 'nowrap' },
  '& .goal .eta.slow': { color: 'text.secondary', fontWeight: 500, whiteSpace: 'normal', textAlign: 'right' },
  '& .goal .ratem, & .goal .cmpm': { display: 'none' },
  '& .nogoal': { fontSize: 12, color: 'text.secondary' },
  '& .goalbtn': { justifySelf: 'start', width: 28, height: 28, borderRadius: 1.5, border: '1px dashed', borderColor: 'divider', bgcolor: 'transparent', color: 'text.secondary', display: 'grid', placeItems: 'center', p: 0, cursor: 'pointer' },
  '& .goalbtn:hover': { color: 'primary.main', borderColor: 'primary.main' },
  '& .cmp .up, & .cmpm .up': { color: 'text.success' },
  '& .cmp .down, & .cmpm .down': { color: 'text.error' },
  '& .hiddenline.solo': { pl: 1.5 },
  '& .grpname': { color: 'primary.main', fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em' },
  '& .setgoal': { background: 'none', border: '1px dashed', borderColor: 'divider', borderRadius: 1.5, p: '3px 10px', font: 'inherit', fontSize: 12, color: 'text.secondary', cursor: 'pointer' },
  '& .pin': {
    gridArea: 'pin', width: 32, height: 32, borderRadius: 1.5, border: 0, bgcolor: 'transparent', display: 'grid', placeItems: 'center',
    color: 'text.secondary', cursor: 'pointer', p: 0
  },
  '& .pin[aria-pressed="true"]': { color: 'primary.main' },
  '& .row.hasdet .pin': { alignSelf: 'start', mt: 1 },
  '& .det': { gridArea: 'det', m: '6px 0 4px', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px 16px', bgcolor: 'action.hover', borderRadius: 2, p: '8px 12px' },
  '& .det dt': { fontSize: 11, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '.04em' },
  '& .det dd': { m: 0, fontSize: 13 },
  '& .hiddenline, & .failline': { p: '8px 12px 10px 52px', fontSize: 12, color: 'text.secondary', borderTop: '1px solid', borderColor: 'divider' },
  '& .legend': { display: 'flex', flexWrap: 'wrap', gap: '4px 16px', p: '10px 12px', borderTop: '1px solid', borderColor: 'divider', ...SMALL },
  '& .legend i': { display: 'inline-block', width: 18, height: 6, borderRadius: 3, verticalAlign: 'middle', mr: 0.75 },
  '& .empty': { p: '20px 16px', color: 'text.secondary', textAlign: 'center', fontSize: 13 },
  // A phone: name and gained on the first line, the goal (with the rate in it) under them, the pin at the side
  [NARROW]: {
    '& .bar-head': { p: '8px 10px', gap: '6px 8px' },
    // Title, Find and Before and now on the first line; the chips get the whole second line
    '& .title': { fontSize: 15, mr: 'auto' },
    '& .chips': { order: 3, flex: '1 1 100%' },
    '& .title small': { display: 'block', ml: 0 },
    '& .chip, & .toggle': { minHeight: 32 },
    '& .findbtn': { display: 'grid', width: 32, height: 32 },
    '& .find': { display: 'none', order: 4, flex: '1 1 100%', width: 'auto', fontSize: 16 },
    '& .find.open': { display: 'flex' },
    '& .colhead': { display: 'none' },
    '& .row': {
      gridTemplateColumns: '32px minmax(0, 1fr) auto', gridTemplateAreas: '"pin name gain" "pin goal goal"', rowGap: 0.5, columnGap: 1,
      px: 1, minHeight: 0, py: '6px'
    },
    '& .row.hasdet': { gridTemplateAreas: '"pin name gain" "pin goal goal" "pin det det"' },
    '& .row.bn': { gridTemplateAreas: '"pin name gain" "pin goal goal" "pin bnm bnm"' },
    '& .row.bn.hasdet': { gridTemplateAreas: '"pin name gain" "pin goal goal" "pin bnm bnm" "pin det det"' },
    '& .rate, & .bn .snap, & .bn .nowc': { display: 'none' },
    '& .bn .bnm': { display: 'block' },
    '& .row.lean': { gridTemplateColumns: 'minmax(0, 1fr) auto', gridTemplateAreas: '"name gain"' },
    '& .goal .ratem': { display: 'inline', color: 'text.primary', whiteSpace: 'nowrap' },
    '& .goal .cmpm': { display: 'block' },
    '& .goal .what': { flex: 1, textAlign: 'right' },
    '& .det': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', p: '8px 10px' },
    '& .hiddenline, & .failline': { pl: 1.5 },
    '& .grp': { pt: 1 }
  }
});

// The run's rows, grouped: pinned first, then Kills, EXP, a class's own system and Drops. Each group runs biggest change
// first; Drops shows its first rows until asked, and unchanged rows wait behind Show.
const LOOT_PREVIEW = 8;
const size = (row) => (finite(row.gained) ? Math.abs(row.gained) : -1);

const Tracker = ({
  rows, groups, mode, hours, kills, toolbar, setToolbar, unit, compareRun, compareLabel, pins, togglePin,
  goals, setGoal, level, expReq, failedNames, compareNote
}) => {
  const [editing, setEditing] = useState(null);
  const [showStill, setShowStill] = useState({});
  const [showAll, setShowAll] = useState({});
  const [findOpen, setFindOpen] = useState(false);
  const measured = mode === 'measured';
  // past: a saved run's gains. sample: the signed-out page's rows at zero. preview: before a run starts, as waiting
  const lean = mode === 'past' || mode === 'sample';
  const past = lean;
  const waiting = mode === 'waiting' || mode === 'preview';
  const beforeNow = toolbar.beforeNow && measured;
  const grid = waiting ? 'waiting' : lean ? 'past' : 'plain';
  const query = toolbar.search.trim().toLowerCase();
  const groupPick = groups.includes(toolbar.group) ? toolbar.group : 'all';
  const matches = (row) => (groupPick === 'all' || row.group === groupPick) && (!query || row.name.toLowerCase().includes(query));
  const listed = waiting
    ? rows.filter((row) => row.found || pins.includes(row.id) || row.goal?.kind === 'auto' || row.goal?.kind === 'multi' || goals?.[row.id] || row.id === 'exp')
    : rows;
  const visible = listed.filter(matches);
  const moved = (row) => row.found || !measured || row.gained === null || (finite(row.gained) && row.gained !== 0);
  const changed = listed.filter((row) => !row.found && finite(row.gained) && row.gained !== 0).length;
  const narrowed = Boolean(query) || groupPick !== 'all';

  // Better or worse than the run picked in Page settings: green or red, and nothing for a row that run didn't have
  const compareText = (row) => {
    if (!compareRun || !measured) return null;
    const theirs = rateIn(row, compareRun.rows?.[row.id], compareRun.hours, compareRun.kills, unit);
    if (theirs === null) return null;
    const change = pctChange(rateIn(row, row.gained, hours, kills, unit), theirs);
    return <>{compareLabel}: {formatNum(theirs, 'amount')}{unitOf(row, unit)}{change === null ? null : <>
      {' '}<span className={change >= 0 ? 'up' : 'down'}>({change >= 0 ? '+' : ''}{formatNum(change, 'pct')})</span>
    </>}</>;
  };

  const rateView = (row, rate) => {
    if (rate === null || (row.group === GROUPS.drops && !row.coins && size(row) <= FEW)) return null;
    // One flex line, so the unit sits level with the coins instead of on the text baseline under them
    if (row.coins) return <Box component={'span'} sx={{ display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>{coins(rate)}<span className={'u'}>{unitOf(row, unit)}</span></Box>;
    // Under one an hour, the wait for one reads better than 0.03/hr
    if (unit !== 'kills' && rate > 0 && rate < 1) return <>1 every {formatDuration(3600 / rate)}</>;
    return <>{formatNum(rate, 'amount')}<span className={'u'}>{unitOf(row, unit)}</span></>;
  };

  const rowView = (row, inPinned) => {
    const pinned = pins.includes(row.id);
    const rate = rateIn(row, row.gained, hours, kills, unit);
    const rateText = rateView(row, rate);
    const versus = compareText(row);
    const fact = [factOf(row), measured ? perKillText(row, kills) : null].filter(Boolean).join(', ');
    const detail = row.detail && measured ? row.detail.filter(([, value]) => finite(value) || typeof value === 'string') : null;
    return <div key={row.id} className={`row${detail?.length ? ' hasdet' : ''}${beforeNow ? ' bn' : ''}${lean ? ' lean' : ''}${inPinned ? ' pinned' : ''}`}>
      <div className={'name'}>
        {row.icon ? <GameIcon src={`data/${row.icon}.png`} size={32} alt={''}/> : <Box sx={{ width: 32, flex: 'none' }}/>}
        <div className={'t'}><b>{row.name}</b>{fact ? <span>{fact}</span> : null}</div>
      </div>
      {beforeNow ? <>
        <div className={'snap'}>{amount(row, row.before)}</div>
        <div className={'nowc'}>{amount(row, row.now)}</div>
        <div className={'bnm'}>{amount(row, row.before)} at start, {amount(row, row.now)} now</div>
      </> : null}
      {waiting ? null : <div className={`gain${!row.gained ? ' zero' : row.gained < 0 ? ' down' : ''}`}><span className={'sr'}>Gained </span>{signed(row, row.gained)}</div>}
      {waiting ? null : <div className={`rate${rate < 0 ? ' down' : ''}`}><span className={'sr'}>Rate </span>{rateText ?? '-'}{versus ? <span className={'cmp'}>{versus}</span> : null}</div>}
      {past ? null : <div className={'goal'}>
        <span className={'sr'}>Goal </span>
        <GoalCell row={row} measured={measured} pending={mode === 'waiting' ? 'Time left shows after your next save' : null} hours={hours} goals={goals} setGoal={setGoal} editing={editing}
                  setEditing={setEditing} level={level} expReq={expReq} versus={versus}
                  rate={measured && rateText ? <span className={`ratem${rate < 0 ? ' down' : ''}`}>{rateText}</span> : null}/>
      </div>}
      {past ? null : <button type={'button'} className={'pin'} aria-pressed={pinned} aria-label={`${pinned ? 'Unpin' : 'Pin'} ${row.name}`}
                             onClick={() => togglePin(row.id)}>
        {pinned ? <IconPinFilled size={16}/> : <IconPin size={16}/>}
      </button>}
      {detail?.length ? <Box component={'dl'} className={'det'}>
        {detail.map(([label, value]) => <div key={label}>
          <dt>{label}</dt>
          <dd>{typeof value === 'number' ? formatNum(value, DETAIL_KIND[label] ?? 'whole') : value}</dd>
        </div>)}
      </Box> : null}
    </div>;
  };

  const showLink = (onClick, words = 'Show') => <TextButton sx={{ textDecoration: 'none', fontWeight: 600 }} onClick={onClick}>{words}</TextButton>;
  // A saved run can't be pinned from: its rows stay in their groups
  const pinnedIds = lean ? [] : pins;
  const pinnedRows = pinnedIds.map((id) => visible.find((row) => row.id === id)).filter(Boolean);
  const sections = [];
  if (pinnedRows.length) {
    sections.push(<React.Fragment key={'pinned'}>
      <div className={'grp'}>Pinned <span className={'cnt'}>{formatNum(pinnedRows.length, 'whole')}, they stay for every run</span></div>
      {pinnedRows.map((row) => rowView(row, true))}
    </React.Fragment>);
  }
  const classGroups = groups.filter((group) => !Object.values(GROUPS).includes(group));
  groups.forEach((group) => {
    const all = visible.filter((row) => row.group === group && !pinnedIds.includes(row.id));
    const fail = past ? null : failedNames?.[group];
    if (!all.length && !fail) return;
    const still = all.filter((row) => !moved(row));
    const live = all.filter(moved).toSorted((a, b) => Number(Boolean(a.found)) - Number(Boolean(b.found)) || size(b) - size(a));
    const stillShown = showStill[group];
    // Nothing changed in the group: one line, not a heading over no rows
    if (measured && !live.length && !stillShown && !fail) {
      sections.push(<div key={group} className={'hiddenline solo'}>
        <b className={'grpname'}>{group}</b>: {still.map((row) => row.name).join(', ')} unchanged. {showLink(() => setShowStill({ ...showStill, [group]: true }))}
      </div>);
      return;
    }
    // Drops is the long group: its biggest changes first, the rest one click away (its chip or a search shows them all)
    const cut = group === GROUPS.drops && !narrowed && !showAll[group] && live.length > LOOT_PREVIEW + 2;
    const shown = [...(cut ? live.slice(0, LOOT_PREVIEW) : live), ...(stillShown ? still : [])];
    const more = cut ? live.length - LOOT_PREVIEW : 0;
    const count = measured ? `${formatNum(live.filter((row) => !row.found).length, 'whole')} changed` : null;
    sections.push(<React.Fragment key={group}>
      <div className={`grp${classGroups.includes(group) ? ' cls' : ''}`}>
        {group} {group === GROUPS.drops || count ? <span className={'cnt'}>{[group === GROUPS.drops ? 'items count bag and chest together' : null, count].filter(Boolean).join(', ')}</span> : null}
      </div>
      {shown.map((row) => rowView(row, false))}
      {fail ? <div className={'failline'}>{fail} failed to load, so there is nothing to compare.</div> : null}
      {more || (still.length && !stillShown) ? <div className={'hiddenline'}>
        {more ? <>{formatNum(more, 'whole')} more changed{still.length && !stillShown ? `, ${formatNum(still.length, 'whole')} unchanged` : ''}. {showLink(() => {
          setShowAll({ ...showAll, [group]: true });
          setShowStill({ ...showStill, [group]: true });
        }, 'Show all')}</> : <>
          {formatNum(still.length, 'whole')} unchanged: {still.map((row) => row.name).join(', ')}. {showLink(() => setShowStill({ ...showStill, [group]: true }))}
        </>}
      </div> : null}
    </React.Fragment>);
  });

  const sub = measured ? `${formatNum(changed, 'whole')} changed, ${formatNum(listed.length - changed, 'whole')} unchanged` : SUBS[mode];

  return <Box component={'section'} aria-label={'Tracker'} sx={[cardSurface, { minWidth: 0, overflow: 'hidden' }, trackerSx(grid)]}>
    <div className={'bar-head'}>
      <div className={'title'}>Tracker<small>{sub}{measured && compareNote ? `. ${compareNote}` : ''}</small></div>
      <div className={'chips'} role={'group'} aria-label={'Group'}>
        {['all', ...groups].map((group) => <button key={group} type={'button'} className={'chip'} aria-pressed={groupPick === group}
                                                    onClick={() => setToolbar({ group })}>{group === 'all' ? 'All' : group}</button>)}
      </div>
      <button type={'button'} className={'findbtn'} aria-pressed={findOpen || Boolean(query)} aria-label={'Find a row'}
              onClick={() => setFindOpen(!findOpen)}><IconSearch size={16}/></button>
      {measured ? <button type={'button'} className={'toggle'} aria-pressed={toolbar.beforeNow}
                          onClick={() => setToolbar({ beforeNow: !toolbar.beforeNow })}>Before and now</button> : null}
      <InputBase className={`find${findOpen || query ? ' open' : ''}`} placeholder={lean ? 'Find' : 'Find any item'} value={toolbar.search}
                 inputProps={{ 'aria-label': 'Find a row' }} onChange={(event) => setToolbar({ search: event.target.value })}/>
    </div>
    {sections.length ? <>
      <div className={`colhead${beforeNow ? ' bn' : ''}`} aria-hidden>
        {past ? null : <span/>}
        <span>Tracked</span>
        {beforeNow ? <><span className={'n bnh'}>At start</span><span className={'n bnh'}>Now</span></> : null}
        {waiting ? null : <><span className={'n'}>Gained</span><span className={'n'}>{unit === 'kills' ? 'Per 1,000 kills' : 'Per hour'}</span></>}
        {past ? null : <span>Goal</span>}
      </div>
      {sections}
    </> : <div className={'empty'}>{narrowed ? 'Nothing matches.' : waiting ? 'Pinned rows and goals show here once you have some.' : 'Nothing changed yet.'}</div>}
    {measured ? <div className={'legend'}>
      <span><Box component={'i'} sx={{ bgcolor: 'primary.main' }}/>had before this run</span>
      <span><Box component={'i'} sx={{ bgcolor: 'success.main' }}/>gained this run</span>
      <span>Time left uses this run&apos;s per hour rate.</span>
    </div> : null}
    {waiting ? <div className={'legend'}><span>{mode === 'preview'
      ? 'Pin rows and set goals now: they carry into the run. Find also lists items you own.'
      : 'Pinned rows, game goals and your goals, as of the save this run starts from.'}</span></div> : null}
  </Box>;
};

export default Tracker;
