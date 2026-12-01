import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import Button from '@mui/material/Button';
import GameIcon from '@components/common/GameIcon';
import CoinDisplay from '@components/common/CoinDisplay';
import { cardSurface } from '@components/common/cards/tokens';
import { cleanUnderscore, formatDuration, formatNum, getCoinsArray } from '@utility/helpers';
import { killsPerHour, mapNameOf } from '@parsers/misc/activeRun';

const STEPS = ['Start here', 'Play until the game saves', 'See gains'];
const SIGNED_OUT_STEPS = ['Start measuring here before you play.', 'Play. The game saves to the cloud every few minutes.',
  'Come back: what you gained, and how fast, shows here.'];
const CARD_SX = [cardSurface, { p: '14px 16px', display: 'grid', gap: 1.5, minWidth: 0, '@container (max-width: 959px)': { p: '10px 14px', gap: 1 } }];
const MUTED = { color: 'text.secondary', fontSize: 13 };

// Three bars over the three steps: done green, the current one primary
const Rail = ({ at }) => <Box component={'ol'} sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 1.5 }}>
  {STEPS.map((step, index) => {
    const tone = index < at ? 'success.main' : index === at ? 'primary.main' : 'divider';
    return <Box component={'li'} key={step} aria-current={index === at ? 'step' : undefined}
                sx={{ display: 'grid', gap: 0.75, fontSize: 12, lineHeight: 1.25, whiteSpace: index === 1 ? 'normal' : 'nowrap', fontWeight: index === at ? 600 : 400,
                  color: index === at ? 'text.primary' : 'text.secondary' }}>
      <Box aria-hidden sx={{ height: 4, borderRadius: 2, bgcolor: tone }}/>
      {index + 1}. {index === 0 && at > 0 ? 'Started' : step}
    </Box>;
  })}
</Box>;

const BIG_SX = {
  minHeight: 52, borderRadius: '10px', fontSize: 16, fontWeight: 700, flexDirection: 'column', lineHeight: 1.25,
  '@container (min-width: 960px)': { minHeight: 44, fontSize: 15 }
};

const Status = ({ tone, title, children }) => <Stack direction={'row'} gap={1.5} alignItems={'flex-start'}>
  <Box aria-hidden sx={{ flex: 'none', width: 12, height: 12, borderRadius: '50%', mt: 0.5, bgcolor: tone }}/>
  <Box>
    <Typography component={'h2'} sx={{ fontSize: 16, fontWeight: 700, m: 0, mb: 0.25 }}>{title}</Typography>
    <Typography sx={MUTED}>{children}</Typography>
  </Box>
</Stack>;

const TimeBox = ({ label, value }) => <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: '8px 10px', display: 'grid' }}>
  <Typography component={'small'} sx={{ color: 'text.secondary', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.04em' }}>{label}</Typography>
  <Typography component={'b'} sx={{ fontSize: 15, fontWeight: 700 }}>{value}</Typography>
</Box>;

// How long ago a save was: under a minute (or a PC clock behind the save) is "just now"
const since = (now, time) => {
  if (!now || !time) return null;
  const seconds = (now - time) / 1000;
  return seconds < 60 ? 'just now' : `${formatDuration(seconds)} ago`;
};

// The run's state, top of the side column: start one, wait for a save, or how long it has measured
export const RunCard = ({
  mode, name, ownerName, saveTime, startTime, now, hours, mapIndex, formatTime, onStart, onCancel, onShowOwner, stale
}) => {
  if (mode === 'signedout') {
    return <Box sx={CARD_SX}>
      <Rail at={0}/>
      <Box component={'ol'} sx={{ m: 0, pl: 2.5, display: 'grid', gap: 0.25, ...MUTED }}>
        {SIGNED_OUT_STEPS.map((step) => <li key={step}>{step}</li>)}
      </Box>
    </Box>;
  }
  if (mode === 'start') {
    return <Box sx={CARD_SX}>
      <Rail at={0}/>
      <Button variant={'contained'} onClick={onStart} sx={BIG_SX}>Start measuring {name}</Button>
      {saveTime ? stale
        ? <Typography sx={{ fontSize: 13, m: 0, p: '10px 12px', borderRadius: 1.5, borderLeft: '3px solid', borderLeftColor: 'warning.main', bgcolor: 'action.hover' }}>
          Your last cloud save was {since(now, saveTime)} (<b>{formatTime(saveTime)}</b>). Everything played since then
          would count in this run. Cloud save in game first for a clean start.
        </Typography>
        : <Typography sx={MUTED}>
          Starts from your last cloud save: <Box component={'b'} sx={{ color: 'text.primary' }}>{formatTime(saveTime)}</Box>
          {now ? `, ${since(now, saveTime)}` : ''}.
        </Typography> : null}
    </Box>;
  }
  if (mode === 'waiting') {
    return <Box sx={[...CARD_SX, { borderColor: 'primary.main' }]}>
      <Rail at={1}/>
      <Status tone={'primary.main'} title={'Waiting for the next save'}>
        Play {name}. The game saves to the cloud every few minutes, and this page fills in by itself.
      </Status>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        <TimeBox label={'Started from save'} value={formatTime(startTime)}/>
        <TimeBox label={'Newest save'} value={`${formatTime(saveTime)}${now ? `, ${since(now, saveTime)}` : ''}`}/>
      </Box>
      <Button onClick={onCancel} sx={{ justifySelf: 'start', fontWeight: 600 }}>Cancel this run</Button>
    </Box>;
  }
  if (mode === 'other') {
    return <Box sx={[...CARD_SX, { borderColor: 'warning.main' }]}>
      <Status tone={'warning.main'} title={`Your run is on ${ownerName}`}>
        You are looking at {name}. The run started from the {formatTime(startTime)} save
        {hours ? ` and has ${formatDuration(hours * 3600)} measured` : ''}.
      </Status>
      <Button variant={'contained'} onClick={onShowOwner} sx={BIG_SX}>Show {ownerName}&apos;s run</Button>
      <Button variant={'outlined'} onClick={onStart} sx={BIG_SX}>
        Start a run on {name}
        <Box component={'small'} sx={{ fontWeight: 500, fontSize: 12, opacity: 0.85 }}>
          {hours ? `${ownerName}'s run moves to Your runs` : `${ownerName}'s run ends: it has no save yet`}
        </Box>
      </Button>
    </Box>;
  }
  return <Box sx={CARD_SX}>
    <Stack direction={'row'} gap={1.5} alignItems={'center'} justifyContent={'space-between'}>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>{formatDuration(hours * 3600)}</Typography>
        <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary', mt: 0.5 }}>
          Saves {formatTime(startTime)} to {formatTime(saveTime)} on {mapNameOf(mapIndex)}
        </Typography>
      </Box>
      <Button variant={'outlined'} onClick={onStart} sx={{ flex: 'none', whiteSpace: 'nowrap', fontWeight: 600 }}>New run</Button>
    </Stack>
    <Typography sx={{ ...MUTED, fontSize: 12 }}>
      <Box component={'span'} aria-hidden sx={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main', mr: 0.75 }}/>
      Updates each time the game saves to the cloud.
      <Box component={'span'} sx={{ '@container (max-width: 959px)': { display: 'none' } }}> New run keeps this one in Your runs.</Box>
    </Typography>
  </Box>;
};

const TAG_SX = {
  position: 'absolute', top: -9, fontSize: 10, letterSpacing: '.06em', textTransform: 'uppercase', px: 0.75, borderRadius: 1,
  bgcolor: 'background.default', border: '1px solid', lineHeight: '16px'
};

// Past runs and the live one, newest first; a tap looks back at one
export const RunList = ({ runs, live, best, viewing, onView, formatDate }) => {
  const list = [...(live ? [live] : []), ...runs];
  if (!list.length) return null;
  const top = Math.max(...list.map(killsPerHour), 1);
  return <Box component={'section'} aria-label={'Your runs'} sx={{ minWidth: 0 }}>
    <Typography component={'h3'} sx={{
      m: 0, mb: 0.75, fontSize: 12, letterSpacing: '.08em', textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600,
      display: 'flex', justifyContent: 'space-between', '@container (max-width: 959px)': { display: 'none' }
    }}>
      Your runs <Box component={'span'} sx={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>Pick one to see it again</Box>
    </Typography>
    <Box sx={{
      display: 'flex', gap: 1, overflowX: 'auto', pt: '9px', pb: 0.5, scrollbarWidth: 'thin',
      '@container (min-width: 960px)': { flexDirection: 'column', overflow: 'visible', gap: 1.5 }
    }}>
      {list.map((run) => {
        const current = viewing === run.id;
        const rate = killsPerHour(run);
        const isBest = best && run.id === best.id;
        return <Box component={'button'} type={'button'} key={run.id} onClick={() => onView(run.id)} aria-current={current}
                    sx={[cardSurface, {
                      flex: 'none', width: 196, textAlign: 'left', p: '7px 10px', cursor: 'pointer', font: 'inherit', color: 'text.primary',
                      display: 'grid', gridTemplateColumns: '24px minmax(0, 1fr)', columnGap: 1, rowGap: '1px', alignItems: 'center',
                      position: 'relative', '@container (max-width: 959px)': { width: 168 },
                      '@container (min-width: 960px)': { width: '100%' }
                    }, current ? { borderColor: 'primary.main', bgcolor: 'primary.soft' } : {}]}>
          {run === live ? <Box component={'span'} sx={{ ...TAG_SX, right: 8, color: 'primary.main', borderColor: 'primary.edge' }}>This run</Box> : null}
          {isBest ? <Box component={'span'} sx={{ ...TAG_SX, right: run === live ? 74 : 8, color: 'text.warning', borderColor: 'warning.main' }}>Best here</Box> : null}
          <Box sx={{ gridRow: 'span 2', display: 'flex' }}><GameIcon src={`data/ClassIcons${run.classIndex}.png`} size={24} alt={''}/></Box>
          <Typography component={'span'} sx={{ fontSize: 12, color: 'text.secondary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {formatDuration(run.hours * 3600)}, {formatDate(run.start)}
          </Typography>
          <Typography component={'span'} sx={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {cleanUnderscore(run.name)}, {mapNameOf(run.mapIndex)}
          </Typography>
          <Box sx={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 1, alignItems: 'center', mt: 0.5, fontSize: 12, color: 'text.secondary' }}>
            <Box sx={{ height: 4, borderRadius: 2, bgcolor: 'action.hover', overflow: 'hidden' }}>
              <Box sx={{ height: '100%', width: `${(rate / top) * 100}%`, bgcolor: 'primary.main', opacity: current ? 1 : 0.6 }}/>
            </Box>
            <span>{formatNum(rate, 'amount')} kills/hr</span>
          </Box>
        </Box>;
      })}
    </Box>
  </Box>;
};

const MEASURES = ['kills', 'coins', 'exp', 'top'];

// The headline's coins: each of the two highest tiers as a coin beside its number, at the headline's size
const HeroCoins = ({ value }) => <Box component={'span'} sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, verticalAlign: 'middle' }}>
  {getCoinsArray(value).filter(([, coin]) => coin > 0).slice(0, 2).map(([coinIndex, coin]) => <Box component={'span'} key={coinIndex}
                                                                                                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
    <GameIcon src={`data/Coins${coinIndex}.png`} size={32} alt={''}/>{formatNum(coin, 'whole')}
  </Box>)}
</Box>;

const Pill = ({ on, icon, children, onClick }) => <Box component={'button'} type={'button'} aria-pressed={on} onClick={onClick} sx={{
  flex: 'none', border: '1px solid', borderColor: on ? 'primary.main' : 'divider', bgcolor: on ? 'primary.soft' : 'transparent',
  borderRadius: 4, height: 30, p: '0 11px 0 7px', font: 'inherit', fontSize: 13, cursor: 'pointer',
  color: on ? 'primary.main' : 'text.secondary', fontWeight: on ? 600 : 400, display: 'inline-flex', alignItems: 'center', gap: 0.75
}}>
  {icon ? <GameIcon src={`data/${icon}.png`} size={16} alt={''}/> : null}{children}
</Box>;

const Fact = ({ children }) => <Box component={'li'} sx={{
  display: 'flex', gap: 1, alignItems: 'baseline', color: 'text.secondary', fontSize: 13,
  '&::before': { content: '""', flex: 'none', width: 5, height: 5, borderRadius: '50%', bgcolor: 'text.secondary', transform: 'translateY(-2px)' },
  '& b': { color: 'text.primary', fontWeight: 600 }
}}>{children}</Box>;

// One number for the run, picked by the player, against the run Page settings compares with (else the best run here)
export const RunHero = ({ run, measure, setMeasure, topRow, best, runsHere, compareRun, compareLabel }) => {
  const killMaps = Object.keys(run.rows ?? {}).filter((id) => id.startsWith('kills:')).length;
  const ownKills = run.rows?.[`kills:${run.mapIndex}`];
  const options = {
    kills: { label: 'Kills', icon: 'KillsSkull', gained: run.kills, word: killMaps > 1 ? 'kills on all maps' : 'kills' },
    coins: { label: 'Coins', icon: 'Coins3', gained: run.rows?.coins, word: 'coins', coins: true },
    exp: { label: 'Class EXP', icon: `ClassIcons${run.classIndex}`, gained: run.rows?.exp, word: 'class EXP' },
    ...(topRow ? { top: { label: topRow.name, icon: topRow.icon, gained: run.rows?.[topRow.id], word: topRow.name } } : {})
  };
  const picked = options[measure] ? measure : 'kills';
  const shown = options[picked];
  const perHour = run.hours && Number.isFinite(shown.gained) ? shown.gained / run.hours : null;
  const against = compareRun ?? (best && best.id !== run.id ? best : null);
  const againstLabel = compareRun ? compareLabel : 'Best run here';
  const againstGained = picked === 'kills' ? against?.kills : against?.rows?.[picked === 'top' ? topRow?.id : picked];
  const againstRate = against && Number.isFinite(againstGained) ? againstGained / against.hours : null;
  const change = againstRate ? ((perHour / againstRate) - 1) * 100 : null;
  const unitWord = shown.coins ? '' : ` ${shown.word.replace(' on all maps', '')}`;
  // Coins read by their two highest tiers: five tiny coins under a 34 px number read as noise
  const print = (value) => (shown.coins ? <CoinDisplay dense maxCoins={2} money={getCoinsArray(Math.abs(value ?? 0))}/> : formatNum(value, 'amount'));
  const printBig = (value) => (shown.coins ? <HeroCoins value={value}/> : formatNum(value, 'amount'));
  return <Box component={'section'} aria-live={'polite'} sx={[cardSurface, {
    p: '12px 14px', display: 'grid', gap: 1, minWidth: 0,
    '@container (max-width: 959px)': { p: '8px 12px', gap: 0.5 },
    '@container (min-width: 960px)': { gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', columnGap: 3, p: '14px 18px' }
  }]}>
    <Stack direction={'row'} gap={0.75} alignItems={'center'} role={'group'} aria-label={'Measure by'}
           sx={{ flexWrap: 'wrap', rowGap: 0.75, gridColumn: '1 / -1' }}>
      <Typography component={'span'} sx={{ fontSize: 12, color: 'text.secondary', flex: 'none', mr: 0.25 }}>Measure by</Typography>
      {MEASURES.filter((key) => options[key]).map((key) => <Pill key={key} on={picked === key} icon={options[key].icon}
                                                                  onClick={() => setMeasure(key)}>{options[key].label}</Pill>)}
    </Stack>
    <Stack direction={'row'} gap={1.25} alignItems={'center'} flexWrap={'wrap'} rowGap={0}>
      {shown.icon && !shown.coins ? <GameIcon src={`data/${shown.icon}.png`} size={32} alt={''}/> : null}
      <Typography component={'span'} sx={{ fontSize: 34, fontWeight: 800, lineHeight: 1.05, letterSpacing: '-.01em', fontVariantNumeric: 'tabular-nums' }}>
        {Number.isFinite(shown.gained) ? <>{shown.gained >= 0 ? '+' : '-'}{printBig(Math.abs(shown.gained))}</> : '-'}
      </Typography>
      <Typography component={'span'} sx={{ fontSize: 15, color: 'text.secondary', fontWeight: 500 }}>{shown.word}</Typography>
      <Typography component={'span'} sx={{ fontSize: 17, fontWeight: 600, color: 'primary.main', fontVariantNumeric: 'tabular-nums' }}>
        {perHour === null ? '-' : print(perHour)}{' '}
        <Box component={'small'} sx={{ fontSize: 13, color: 'text.secondary', fontWeight: 400 }}>per hour</Box>
      </Typography>
    </Stack>
    <Box component={'ul'} sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: '3px', alignSelf: 'center' }}>
      {picked === 'kills' && killMaps > 1 && Number.isFinite(ownKills)
        ? <Fact><span><b>{formatNum(ownKills, 'whole')}</b> of them on {mapNameOf(run.mapIndex)}</span></Fact> : null}
      {againstRate !== null
        ? <Fact><span>{againstLabel}: <b>{print(againstRate)}{unitWord} per hour</b>. This run is{' '}
          <Box component={'b'} sx={{ color: change >= 0 ? 'text.success' : 'text.error' }}>{formatNum(Math.abs(change), 'pct')} {change >= 0 ? 'faster' : 'slower'}</Box></span></Fact>
        : best && best.id === run.id && !compareRun
          ? <Fact><span>{runsHere === 1 ? <>Your first run on {mapNameOf(run.mapIndex)}</> : <><b>Your best</b> of {formatNum(runsHere, 'whole')} runs on {mapNameOf(run.mapIndex)}</>}</span></Fact>
          : null}
    </Box>
  </Box>;
};
