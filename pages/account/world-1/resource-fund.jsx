import React, { useContext } from 'react';
import { Box, Stack } from '@mui/material';
import { NextSeo } from 'next-seo';
import { AppContext } from '@components/common/context/AppProvider';
import { MissingData, isSectionFailed } from '@components/common/styles';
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

const FUND_TOOLBAR = { search: '', show: 'all' };

// "+{%_Mining_EXP_Gain" and "+}x_Mining_Efficiency": "{" is the bonus, "}" the same bonus as a multiplier
const effectName = (effect) => cleanUnderscore(effect).replace(/^\+?[{}][%x]? /, '');
const effectValue = (effect, value) => effect.includes('}') ? `${notateNumber(1 + value / 100, 'MultiplierInfo')}x`
  : `+${formatNum(value)}${effect.includes('%') ? '%' : ''}`;
const effectText = (effect, value) => `${effectValue(effect, value)} ${effectName(effect)}`;

const SHOWN = {
  all: () => true,
  affordable: ({ affordable }) => affordable,
  missing: ({ bought }) => !bought,
  bought: ({ bought }) => bought
};

const itemName = ({ rawName }) => cleanUnderscore(items?.[rawName]?.displayName ?? rawName);

const FundTab = ({ tab, failed }) => {
  const pageTop = usePageTop();
  const [view, setView, resetView] = useToolbarState(`resource-fund-${tab.index}`, FUND_TOOLBAR);
  const search = (view.search ?? '').trim().toLowerCase();
  const shown = failed ? tab.upgrades : tab.upgrades.filter((upgrade) => (SHOWN[view.show] ?? SHOWN.all)(upgrade)
    && (!search || `${cleanUnderscore(upgrade.name)} ${effectText(upgrade.effect, upgrade.bonus)} ${itemName(upgrade)}`.toLowerCase().includes(search)));
  const countOf = (key) => tab.upgrades.filter(SHOWN[key]).length;
  const columns = [
    {
      key: 'name', label: 'Upgrade', value: ({ name }) => cleanUnderscore(name),
      icon: ({ rawName }) => <GameIcon src={`data/${rawName}.png`} size={24} alt={''}/>
    },
    { key: 'bonus', label: 'Bonus', value: ({ effect, bonus }) => effectText(effect, bonus) },
    { key: 'item', label: 'Item', value: itemName },
    {
      key: 'cost', label: 'Cost', numeric: true, phone: true, sortable: true, value: ({ cost }) => cost,
      render: ({ cost }) => notateNumber(cost, 'Big')
    },
    ...(failed ? [] : [
      {
        key: 'owned', label: 'You have', numeric: true, sortable: true, value: ({ owned }) => owned,
        render: ({ owned }) => notateNumber(owned, 'Big')
      },
      {
        key: 'status', label: 'Status',
        render: ({ bought, affordable }) => bought ? <StatusText status={'done'}>Bought</StatusText>
          : affordable ? <StatusText status={'ready'}>Can afford</StatusText> : null
      }
    ])
  ];

  return <>
    <Stack direction={'row'} gap={1} flexWrap={'wrap'} sx={{ mb: 2 }}>
      <StatTile label={'Bought'} value={failed ? '-' : `${formatNum(tab.bought)} / ${formatNum(tab.upgrades.length)}`}/>
      {tab.totals.map(({ effect, kind, value, max }) => <StatTile key={kind} label={`${effectName(effect)}${effect.includes('}') ? ' multi' : ''}`}
                                                                  value={failed ? '-' : effectValue(effect, value)}
                                                                  sub={`Max ${effectValue(effect, max)}`}/>)}
    </Stack>
    {failed ? null : <Toolbar state={view} defaults={FUND_TOOLBAR} onChange={setView} onReset={resetView}
                              total={tab.upgrades.length} shown={shown.length} noun={'upgrades'}>
      <Toolbar.Search placeholder={'Search upgrades, bonuses or items'}/>
      <Toolbar.Show name={'show'} label={'Show'} options={[
        ['all', 'All', tab.upgrades.length],
        ['affordable', 'Can afford', countOf('affordable')],
        ['missing', 'Not bought', countOf('missing')],
        ['bought', 'Bought', countOf('bought')]
      ]}/>
    </Toolbar>}
    <Box sx={{ width: { xs: '100%', lg: 'fit-content' }, maxWidth: '100%' }}>
      <DataTable columns={columns} rows={shown} rowKey={'index'} rowLabel={({ name }) => cleanUnderscore(name)} stickyTop={pageTop}/>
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
