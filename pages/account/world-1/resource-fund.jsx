import React, { useContext } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { NextSeo } from 'next-seo';
import { AppContext } from '@components/common/context/AppProvider';
import { MissingData, isSectionFailed } from '@components/common/styles';
import PageSummary from '@components/common/cards/PageSummary';
import StatTile from '@components/common/cards/StatTile';
import DataTable from '@components/common/DataTable';
import GameIcon from '@components/common/GameIcon';
import StatusText from '@components/common/StatusText';
import Tabber from '@components/common/Tabber';
import Toolbar from '@components/common/Toolbar';
import useToolbarState from '@hooks/useToolbarState';
import usePageTop from '@hooks/usePageTop';
import { PAGES } from '@components/constants';
import { getResourceFund } from '@parsers/world-1/resourceFund';
import { cleanUnderscore, formatNum, getTabs, notateNumber } from '@utility/helpers';
import { items } from '@website-data';

const FUND_TOOLBAR = { search: '', bonus: 'all', states: [] };
const STATES = [
  ['affordable', 'Can afford'],
  ['short', 'Not enough yet'],
  ['bought', 'Bought']
];
const stateOf = ({ bought, affordable }) => bought ? 'bought' : affordable ? 'affordable' : 'short';

// "+{%_Mining_EXP_Gain" and "+}x_Mining_Efficiency": "{" is the bonus, "}" the same bonus as a multiplier
const isMulti = (effect) => effect.includes('}');
// The tab already says the skill: "Mining EXP Gain" is "EXP Gain", "Carry Capacity for Ores" is "Carry Capacity"
const effectName = (effect, tabName) => cleanUnderscore(effect).replace(/^\+?[{}][%x]? /, '')
  .replace(`${tabName} `, '').replace(/ for \w+$| Rate$/, '');
const effectValue = (effect, value) => isMulti(effect) ? `${notateNumber(1 + value / 100, 'MultiplierInfo')}x`
  : `+${formatNum(value)}${effect.includes('%') ? '%' : ''}`;
const bonusLabel = (effect, tabName) => `${effectName(effect, tabName)}${isMulti(effect) ? ' multi' : effect.includes('%') ? ' %' : ''}`;

// The column already says Ore
const itemName = (rawName) => cleanUnderscore(items?.[rawName]?.displayName ?? rawName).replace(/ Ore$/, '');

// Every ore sells one upgrade at each of the tab's costs, so the fund is a grid: an ore a row, a cost a column
const toRows = (upgrades) => [...new Set(upgrades.map(({ rawName }) => rawName))]
  .map((ore) => upgrades.filter(({ rawName }) => rawName === ore)).map((list) => ({
  rawName: list[0].rawName,
  owned: list[0].owned,
  bought: list.filter(({ bought }) => bought).length,
  total: list.length,
  byCost: Object.fromEntries(list.map((upgrade) => [upgrade.cost, upgrade]))
}));
const toCosts = (upgrades) => [...new Set(upgrades.map(({ cost }) => cost))].sort((a, b) => a - b);

// The words a cost's upgrades share: "Two_Fiddy_Copper" and "Two_Fiddy_Iron" are "Two Fiddy"
const sharedName = (upgrades) => {
  const [first, ...rest] = upgrades.map(({ name }) => name.split('_'));
  return first.filter((word) => rest.every((words) => words.includes(word))).join(' ').replace(/ of$/, '');
};

const FundCell = ({ upgrade, tabName, failed }) => {
  const { effect, bonus, bought, affordable } = upgrade;
  const value = effectValue(effect, bonus);
  return <Stack component={'span'} className={'fund-cell'} sx={{ display: 'inline-flex' }}>
    {!failed && bought ? <StatusText status={'done'} sx={{ color: 'text.secondary' }}>
      {value}<Box component={'span'} sx={visuallyHidden}>, bought</Box>
    </StatusText> : !failed && affordable ? <StatusText status={'ready'}>
      {value}<Box component={'span'} sx={visuallyHidden}>, can afford</Box>
    </StatusText> : <Typography component={'span'} variant={'body2'}>{value}</Typography>}
    <Typography component={'span'} variant={'caption'} color={'text.secondary'}>{effectName(effect, tabName)}</Typography>
  </Stack>;
};

// Under this much room the cost columns wait in the row's Details: a 1366 laptop beside the side ad still shows Mining's
// ten. The table stops at COST_MAX a cost, so Class's three stay near their ore.
const ORE_ROOM = 230;
const COST_ROOM = 77;
const COST_MAX = 160;

const FundTab = ({ tab, failed }) => {
  const pageTop = usePageTop();
  const [view, setView, resetView] = useToolbarState(`resource-fund-${tab.index}`, FUND_TOOLBAR);
  const search = (view.search ?? '').trim().toLowerCase();
  const matches = (upgrade) => failed || ((view.bonus === 'all' || String(upgrade.kind) === view.bonus)
    && (!view.states.length || view.states.includes(stateOf(upgrade)))
    && (!search || `${cleanUnderscore(upgrade.name)} ${cleanUnderscore(upgrade.effect)} ${itemName(upgrade.rawName)} ore`.toLowerCase().includes(search)));
  const shown = tab.upgrades.filter(matches);
  const rows = toRows(tab.upgrades).filter(({ byCost }) => Object.values(byCost).some(matches));
  const costs = toCosts(tab.upgrades);
  const countOf = (state) => tab.upgrades.filter((upgrade) => stateOf(upgrade) === state).length;
  const room = ORE_ROOM + COST_ROOM * costs.length;
  const columns = [
    {
      key: 'ore', label: 'Ore', value: ({ rawName }) => itemName(rawName),
      icon: ({ rawName }) => <GameIcon src={`data/${rawName}.png`} size={24} alt={''}/>,
      render: ({ rawName, bought, total }) => <Box sx={{ whiteSpace: 'nowrap' }}>
        <Typography variant={'body2'}>{itemName(rawName)}</Typography>
        {failed ? null : <Typography variant={'caption'} component={'div'} color={'text.secondary'}>{`${bought} / ${total} bought`}</Typography>}
      </Box>
    },
    {
      key: 'owned', label: 'You have', numeric: true, align: 'left', phone: true, sortable: !failed,
      value: ({ owned }) => failed ? null : owned,
      render: ({ owned }) => failed ? null : notateNumber(owned, 'Big')
    },
    ...costs.map((cost) => {
      const name = sharedName(tab.upgrades.filter((upgrade) => upgrade.cost === cost));
      return {
        key: `cost-${cost}`, label: notateNumber(cost, 'Big'), from: { room },
        detailLabel: `${notateNumber(cost, 'Big')} · ${name}`,
        render: ({ byCost }) => byCost[cost] && matches(byCost[cost])
          ? <FundCell upgrade={byCost[cost]} tabName={tab.name} failed={failed}/> : null
      };
    })
  ];

  return <>
    <PageSummary failed={failed}>
      <StatTile label={'Bought'} value={`${formatNum(tab.bought)} / ${formatNum(tab.upgrades.length)}`}/>
      {tab.totals.map(({ effect, kind, value, max }) => <StatTile key={kind} label={bonusLabel(effect, tab.name).replace(/ %$/, '')}
                                                                  value={effectValue(effect, value)}
                                                                  sub={`Max ${effectValue(effect, max)}`}/>)}
    </PageSummary>
    {failed ? null : <Toolbar state={view} defaults={FUND_TOOLBAR} onChange={setView} onReset={resetView}
                              total={tab.upgrades.length} shown={shown.length} noun={'upgrades'}>
      <Toolbar.Search placeholder={'Search ores, upgrades or bonuses'}/>
      <Toolbar.Show name={'bonus'} label={'Bonus'} options={[
        ['all', 'All', tab.upgrades.length],
        ...tab.totals.map(({ effect, kind }) => [String(kind), bonusLabel(effect, tab.name),
          tab.upgrades.filter((upgrade) => upgrade.kind === kind).length])
      ]}/>
      <Toolbar.Show name={'states'} label={'Show'} multiple pills options={[
        ['all', 'All upgrades', tab.upgrades.length],
        ...STATES.map(([key, label]) => [key, label, countOf(key)])
      ]}/>
    </Toolbar>}
    <Box sx={{ containerType: 'inline-size', maxWidth: ORE_ROOM + COST_MAX * costs.length }}>
      <DataTable columns={columns} rows={rows} rowKey={'rawName'} rowLabel={({ rawName }) => itemName(rawName)} dense
                 sortField={false} stickyTop={pageTop} sx={{ '& dd .fund-cell': { alignItems: 'flex-end', whiteSpace: 'nowrap' } }}/>
    </Box>
  </>;
};

const ResourceFund = () => {
  const { state } = useContext(AppContext);
  const failed = isSectionFailed(state?.account, 'resourceFund');
  // A failed section lists the catalog at zero
  const fund = failed ? getResourceFund({}, {}) : state?.account?.resourceFund;
  const tabs = getTabs(PAGES.ACCOUNT['world 1'].categories, 'resourceFund');
  const open = (fund?.tabs ?? []).filter(({ locked }) => !locked);

  return <>
    <NextSeo
      title="Resource Fund | Idleon Toolbox"
      description="Track your Resource Fund upgrades, what each one costs and which you can afford in Legends of Idleon"
    />
    {failed ? <MissingData name={'Resource Fund'} failed atZero/> : null}
    <Tabber tabs={tabs}>
      {open.map((tab) => <FundTab key={tab.index} tab={tab} failed={failed}/>)}
    </Tabber>
  </>;
};

export default ResourceFund;
