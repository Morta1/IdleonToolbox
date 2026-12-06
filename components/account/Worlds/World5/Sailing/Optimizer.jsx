import React, { useState } from 'react';
import { useLocalStorage } from '@mantine/hooks';
import { Button, Checkbox, FormControlLabel, ListItemText, MenuItem, Stack, Switch, TextField } from '@mui/material';
import Panel from '@components/common/cards/Panel';
import StatTile from '@components/common/cards/StatTile';
import PageSummary from '@components/common/cards/PageSummary';
import GameIcon from '@components/common/GameIcon';
import Num from '@components/common/Num';
import Notice from '@components/common/Notice';
import { cleanUnderscore, formatNum } from '@utility/helpers';
import { isArtifactOnlyIsland, optimizeSailing } from '@parsers/world-5/sailingOptimizer';
import { treasureName } from './LootPile';

// Each goal's score and how it reads: levels and islands carry their progress as the fraction
const GOALS = {
  boatLevels: {
    label: 'Boat levels', unit: 'Boat levels bought',
    info: 'Boat upgrade levels, across all your boats, that your loot pile and the treasure the fleet brings in can buy, cheapest level first. Speed levels on a boat already at its island\'s speed cap are skipped: they give nothing there.'
  },
  artifacts: { label: 'Artifacts', unit: 'Artifacts found', info: 'Artifacts and their higher tiers the fleet is expected to find. A second boat on the same island adds less once it nears the artifacts left there.' },
  captainExp: { label: 'Captain EXP', unit: 'Captain EXP', info: 'EXP your captains gain from trips, all captains together. Far islands give more EXP per trip.' },
  clouds: { label: 'Clouds', unit: 'Islands found', info: 'Islands the cloud trips uncover. Boats on a cloud trip bring no chests and no captain EXP.' },
  treasure: { label: 'One treasure', unit: 'Treasure', info: 'How much of the chosen treasure the fleet brings in.' }
};
const HOURS = [[8, '8 hours'], [24, '1 day'], [168, '7 days']];
const SHOWN_STEPS = 5;

const boatName = (input, boatIndex) => `Boat ${(input?.boats?.[boatIndex]?.index ?? boatIndex) + 1}`;
const islandText = (input, { island, cloud }) => (island < 0 ? 'Docked'
  : `${cleanUnderscore(input?.islands?.[island]?.name ?? '')}${cloud ? ' (cloud)' : ''}`);
const captainText = (input, captain) => (captain < 0 ? 'No captain' : `Captain ${input?.captains?.[captain]?.name ?? captain}`);
const hoursText = (hours) => (hours < 1 ? `${formatNum(Math.max(1, Math.round(hours * 60)))} min` : `${formatNum(hours)} h`);

// A goal's number: treasure and EXP in the game's notation, levels, finds and islands with their decimals
const goalValue = (goal, value) => (goal === 'treasure' || goal === 'captainExp' ? <Num value={value} system={'Sailing'}/> : formatNum(value));

const changeRow = (input, goal, move, step) => {
  const boat = boatName(input, move.boat);
  const value = <>+{goalValue(goal, move.gain)}</>;
  if (move.type === 'island') {
    const leavesArtifacts = move.from.island >= 0 && !move.from.cloud && isArtifactOnlyIsland(move.from.island);
    const notes = [
      `From ${islandText(input, move.from)}`,
      leavesArtifacts ? 'leaves an artifact island' : null,
      move.lostHours > 0 ? `restarts its trip, losing ${hoursText(move.lostHours)} of sailing` : null
    ].filter(Boolean);
    return <Panel.Row key={step} icon={move.to.island >= 0 ? `data/SailT${2 * move.to.island + 1}.png` : undefined}
                      name={`${step}. ${boat}: sail to ${islandText(input, move.to)}`} sub={notes.join(', ')} value={value}/>;
  }
  if (move.type === 'swap') {
    const other = boatName(input, move.other);
    return <Panel.Row key={step} icon={'npcs/Captain.gif'}
                      name={`${step}. Boats ${boat.replace('Boat ', '')} and ${other.replace('Boat ', '')}: swap captains`}
                      sub={`${captainText(input, move.captains[0])} to ${other}, ${captainText(input, move.captains[1])} to ${boat}`}
                      value={value}/>;
  }
  if (move.type === 'rotate') {
    const boats = move.boats.map((boatIndex) => boatName(input, boatIndex).replace('Boat ', ''));
    const notes = [
      ...move.assign.map(([boatIndex, captain]) => `${captainText(input, captain)} to ${boatName(input, boatIndex)}`),
      ...move.toShelf.map((captain) => `${captainText(input, captain)} back on the shelf`),
      ...(move.sails ?? []).map(([boatIndex, to]) => `${boatName(input, boatIndex)} sails to ${islandText(input, to)}`)
    ];
    return <Panel.Row key={step} icon={'npcs/Captain.gif'}
                      name={`${step}. Boats ${boats.slice(0, -1).join(', ')} and ${boats.at(-1)}: move captains`}
                      sub={notes.join(', ')} value={value}/>;
  }
  const sail = move.sails?.[0]?.[1];
  return <Panel.Row key={step} icon={'npcs/Captain.gif'}
                    name={`${step}. ${boat}: ${captainText(input, move.to)} takes over${sail ? ` and sails to ${islandText(input, sail)}` : ''}`}
                    sub={move.from < 0 ? 'From the shelf' : `From the shelf, ${captainText(input, move.from)} goes back on the shelf`}
                    value={value}/>;
};

// Where each changed boat ends up, with only what changes on it
const layoutRows = (input, { start, plan }) => plan.map((after, boatIndex) => {
  const before = start[boatIndex];
  const moved = before.island !== after.island || before.cloud !== after.cloud;
  const swapped = before.captain !== after.captain;
  if (!moved && !swapped) return null;
  const changes = [
    moved ? `${islandText(input, before)} → ${islandText(input, after)}` : null,
    swapped ? `${captainText(input, before.captain)} → ${captainText(input, after.captain)}` : null
  ].filter(Boolean);
  return <Panel.Row key={boatIndex} icon={after.island >= 0 ? `data/SailT${2 * after.island + 1}.png` : undefined}
                    name={boatName(input, boatIndex)} sub={changes.join(', ')}/>;
}).filter(Boolean);

/** Sailing Optimizer tab: the island and captain changes that do most for the chosen goal, in the order to make them. */
const Optimizer = ({ optimizer: input, lootPile }) => {
  // Kept across data updates and visits: a cloud save landing mid-change remounts the tab
  const [pickedGoal, setGoal] = useLocalStorage({ key: 'sailingOptimizer:goal', defaultValue: 'boatLevels' });
  const [hours, setHours] = useLocalStorage({ key: 'sailingOptimizer:hours', defaultValue: 24 });
  const [treasure, setTreasure] = useLocalStorage({ key: 'sailingOptimizer:treasure', defaultValue: 1 });
  const [changeIslands, setChangeIslands] = useLocalStorage({ key: 'sailingOptimizer:changeIslands', defaultValue: true });
  const [changeCaptains, setChangeCaptains] = useLocalStorage({ key: 'sailingOptimizer:changeCaptains', defaultValue: true });
  const [keepCloudTrips, setKeepCloudTrips] = useLocalStorage({ key: 'sailingOptimizer:keepCloudTrips', defaultValue: true });
  const [keepBoats, setKeepBoats] = useState([]);
  const [showAll, setShowAll] = useState(false);

  const boats = input?.boats ?? [];
  const onShelf = (input?.captains?.length ?? 0) > boats.filter(({ captain }) => captain >= 0).length;
  if (!boats.some(({ captain }) => captain >= 0) && !onShelf) {
    return <Notice tone={'locked'}>The optimizer plans your fleet once a boat has a captain.</Notice>;
  }
  // Clouds and the cloud switch only while an island is left to find or a boat is on a cloud trip
  const cloudsLeft = (input?.islands ?? []).some(({ found, cloudProgress }) => !found && cloudProgress != null);
  const onCloudTrip = boats.some(({ cloud }) => cloud);
  const goal = pickedGoal === 'clouds' && !cloudsLeft ? 'boatLevels' : pickedGoal;
  const kept = (boat, index) => keepBoats.includes(index) || (keepCloudTrips && boat.cloud);
  const movable = boats.filter((boat, index) => (boat.captain >= 0 || (onShelf && changeCaptains)) && !kept(boat, index)).length;
  const nothingToChange = (!changeIslands && !changeCaptains) || !movable;

  const options = { goal, hours, treasure, changeIslands, changeCaptains, keepBoats, keepCloudTrips };
  const result = optimizeSailing(input, options);
  const { before, after } = result;
  const { unit, info } = GOALS[goal];
  const steps = showAll ? result.moves : result.moves.slice(0, SHOWN_STEPS);
  const layout = layoutRows(input, result);
  const span = HOURS.find(([value]) => value === hours)?.[1];
  const tileSub = `${unit} over ${span}`;
  const notes = [
    info,
    goal === 'boatLevels' ? `Today, ${formatNum(result.pileLevels ?? 0)} of these levels come from your loot pile.` : null,
    goal === 'captainExp' ? `These changes add ${formatNum(result.levelsGain ?? 0)} captain levels.` : null,
    'Counted from what your fleet brings in today, so upgrades bought along the way are not counted.',
    'A boat that changes island restarts its trip, and the sailing it loses is counted.',
    'Numbers assume you collect chests before the shelf fills: boats stop sailing while it is full.'
  ].filter(Boolean).join(' ');

  return <Stack gap={3}>
    <Panel title={'Sailing Optimizer'}>
      <Panel.Inputs>
        <TextField select label={'Goal'} value={goal} onChange={(event) => setGoal(event.target.value)} sx={{ width: 180 }}>
          {Object.entries(GOALS).filter(([key]) => key !== 'clouds' || cloudsLeft)
            .map(([key, { label }]) => <MenuItem key={key} value={key}>{label}</MenuItem>)}
        </TextField>
        {goal === 'treasure' ? <TextField select label={'Treasure'} value={treasure} onChange={(event) => setTreasure(event.target.value)}
                                          sx={{ width: 180 }}>
          {(lootPile ?? []).map((_, index) => <MenuItem key={index} value={index}>
            <Stack direction={'row'} gap={1} alignItems={'center'}>
              <GameIcon src={`data/SailT${index}.png`} size={20} alt={''}/>{treasureName(index)}
            </Stack>
          </MenuItem>)}
        </TextField> : null}
        <TextField select label={'Over'} value={hours} onChange={(event) => setHours(event.target.value)} sx={{ width: 120 }}>
          {HOURS.map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
        </TextField>
        <TextField select label={'Keep in place'} value={keepBoats} sx={{ width: 180 }}
                   slotProps={{
                     select: {
                       multiple: true,
                       renderValue: (picked) => (picked.length ? picked.map((index) => boatName(input, index)).join(', ') : 'None'),
                       displayEmpty: true,
                       // MUI's Select notches the border for a floating label whenever displayEmpty is on; the theme's
                       // labels sit above the field. Set on the select, as it spreads these after its own notch.
                       notched: false,
                       // Without the theme's select-list class: the boxes mark the picks, not its check (Toolbar's multi pick)
                       MenuProps: { MenuListProps: { 'aria-multiselectable': true } }
                     }
                   }}
                   onChange={(event) => setKeepBoats(event.target.value)}>
          {boats.map((boat, index) => <MenuItem key={index} value={index}>
            <Checkbox size={'small'} checked={keepBoats.includes(index)} disableRipple tabIndex={-1} inputProps={{ 'aria-hidden': true }}
                      sx={{ p: 0, mr: 1 }}/>
            <ListItemText primary={boatName(input, index)} secondary={islandText(input, boat)}/>
          </MenuItem>)}
        </TextField>
        <FormControlLabel label={'Change islands'} control={<Switch checked={changeIslands} onChange={() => setChangeIslands(!changeIslands)}/>}/>
        <FormControlLabel label={'Change captains'} control={<Switch checked={changeCaptains} onChange={() => setChangeCaptains(!changeCaptains)}/>}/>
        {cloudsLeft || onCloudTrip ? <FormControlLabel label={'Keep cloud trips'}
                                                       control={<Switch checked={keepCloudTrips} onChange={() => setKeepCloudTrips(!keepCloudTrips)}/>}/> : null}
      </Panel.Inputs>
    </Panel>
    {nothingToChange ? <Notice tone={'info'}>Nothing to change: turn on Change islands or Change captains, or keep fewer boats in place.</Notice> : <>
      <PageSummary label={'Plan'} sx={{ mb: 0 }}>
        <StatTile label={'Gain from these changes'} value={<>+{goalValue(goal, after - before)}</>} sub={tileSub}
                  info={notes}/>
        <StatTile label={'Today'} value={goalValue(goal, before)} sub={tileSub}/>
        <StatTile label={'With these changes'} value={goalValue(goal, after)} sub={tileSub}/>
      </PageSummary>
      {result.moves.length ? <>
        <Panel title={'Changes, in this order'} meta={'Each step builds on the ones before it'}>
          {steps.map((move, index) => changeRow(input, goal, move, index + 1))}
          {result.moves.length > SHOWN_STEPS ? <Stack sx={{ p: 1 }} alignItems={'flex-start'}>
            <Button onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer' : `Show all ${formatNum(result.moves.length)} steps`}</Button>
          </Stack> : null}
        </Panel>
        {layout.length ? <Panel title={'Your fleet after these changes'} meta={'Island and captain, before → after'}>
          <Panel.Columns>{layout}</Panel.Columns>
        </Panel> : null}
      </> : <Notice tone={'info'}>Your fleet is already set up for this goal.</Notice>}
    </>}
  </Stack>;
};

export default Optimizer;
