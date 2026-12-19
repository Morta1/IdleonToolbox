import React, { useContext } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { NextSeo } from 'next-seo';
import { AppContext } from '@components/common/context/AppProvider';
import { MissingData, isSectionFailed } from '@components/common/styles';
import PageSummary from '@components/common/cards/PageSummary';
import StatTile from '@components/common/cards/StatTile';
import CardGrid from '@components/common/cards/CardGrid';
import ItemCard from '@components/common/cards/ItemCard';
import GameIcon from '@components/common/GameIcon';
import Toolbar from '@components/common/Toolbar';
import useToolbarState from '@hooks/useToolbarState';
import { getOreMunchers } from '@parsers/world-1/oreMunchers';
import { cleanUnderscore, formatDuration, formatNum, notateNumber } from '@utility/helpers';

const MUNCHERS_TOOLBAR = { search: '', affordable: false };

// The game's marks: "{" is the bonus, "}" the same bonus as a multiplier, "$" the value the parser hands over
const describe = (description, bonus, shownValue) => cleanUnderscore(description)
  .replace('}x', `${notateNumber(1 + bonus / 100, 'MultiplierInfo')}x`)
  .replace('{', () => formatNum(bonus))
  .replace('$', () => formatNum(shownValue));

const upgradeCard = ({ index, name, level, ore, cost, owned, unlocked, rankRequired, hoursToUnlock, hasBonus, totalBonus, shownValue, bonus, description }, failed) => {
  const status = !failed && !unlocked ? 'locked' : undefined;
  const unlockRow = status ? [['AFK to unlock', formatDuration(hoursToUnlock * 3600)]] : [];
  return <ItemCard key={index} icon={`data/${ore}.png`} title={cleanUnderscore(name)} level={failed ? undefined : { value: level }}
                   status={status} statusLabel={status ? `Unlocks at rank ${rankRequired}` : undefined}
                   footer={<ItemCard.Cost icon={`data/${ore}.png`} need={cost} have={failed ? undefined : owned}/>}>
    {hasBonus ? <>
      <ItemCard.Desc text={describe(description, totalBonus, shownValue)}/>
      <ItemCard.Facts rows={[['Per level', `+${formatNum(bonus)}${/}x|{%|\$/.test(description) ? '%' : ''}`], ...unlockRow]}/>
    </> : <>
      <ItemCard.Desc text={'The game has not given this one a bonus yet.'}/>
      {unlockRow.length ? <ItemCard.Facts rows={unlockRow}/> : null}
    </>}
  </ItemCard>;
};

const OreMunchers = () => {
  const { state } = useContext(AppContext);
  const failed = isSectionFailed(state?.account, 'oreMunchers');
  // A failed section lists the catalog at zero
  const { munchers = [], expPerHour, expPerHourBreakdown, costReductionPerRank } = failed
    ? getOreMunchers({}) : state?.account?.oreMunchers ?? {};
  const [view, setView, resetView] = useToolbarState('ore-munchers', MUNCHERS_TOOLBAR);
  const search = (view.search ?? '').trim().toLowerCase();
  const matches = (muncher, { name, description, affordable, hasBonus }) => (!view.affordable || (affordable && hasBonus))
    && (!search || cleanUnderscore(`${muncher.name} ${name} ${description}`).toLowerCase().includes(search));
  const shown = failed ? munchers : munchers.map((muncher) => ({
    ...muncher, upgrades: muncher.upgrades.filter((upgrade) => matches(muncher, upgrade))
  })).filter(({ upgrades }) => upgrades.length);
  const countOf = (list) => list.reduce((sum, { upgrades }) => sum + upgrades.length, 0);
  const expText = formatNum(expPerHour ?? 1);

  return <>
    <NextSeo
      title="Ore Munchers | Idleon Toolbox"
      description="Track your Ore Muncher ranks, EXP and upgrade costs on the World 1 mining maps in Legends of Idleon"
    />
    {failed ? <MissingData name={'Ore Munchers'} failed atZero/> : null}
    <PageSummary failed={failed}>
      <StatTile label={'Total ranks'} value={formatNum(munchers.reduce((sum, { rank }) => sum + rank, 0))}/>
      <StatTile label={'Upgrade levels'} value={formatNum(munchers.reduce((sum, { upgrades }) =>
        sum + upgrades.reduce((levels, { level }) => levels + level, 0), 0))}/>
      <StatTile label={'EXP per AFK hour'} value={expText}
                breakdown={expPerHourBreakdown ? { ...expPerHourBreakdown, totalValue: expText } : undefined}/>
      <StatTile label={'Cheaper feed per rank'} value={formatNum(costReductionPerRank ?? 1, 'pct')}/>
    </PageSummary>
    {failed ? null : <Toolbar state={view} defaults={MUNCHERS_TOOLBAR} onChange={setView} onReset={resetView}
                              total={countOf(munchers)} shown={countOf(shown)} noun={'upgrades'}>
      <Toolbar.Search placeholder={'Search upgrades'}/>
      <Toolbar.Filter name={'affordable'} label={'Can afford'}/>
    </Toolbar>}
    <Stack gap={4}>
      {shown.map((muncher) => <Box key={muncher.index} component={'section'}>
        <Stack direction={'row'} alignItems={'center'} gap={1.5} flexWrap={'wrap'} sx={{ mb: 1.5 }}>
          <GameIcon src={`data/${muncher.icon}.png`} size={40} alt={''}/>
          {/* One width for every name, so the bars line up down the page */}
          <Box sx={{ minWidth: { sm: 240 } }}>
            <Typography variant={'sectionTitle'} component={'h2'}>{muncher.name}</Typography>
            <Typography variant={'body2'} color={'text.secondary'}>{cleanUnderscore(muncher.mapName)}</Typography>
          </Box>
          {failed ? null : <Box sx={{ width: { xs: '100%', sm: 320 } }}>
            <ItemCard.Progress label={`Rank ${formatNum(muncher.rank)} · ${formatDuration(muncher.hoursToRank * 3600)} AFK to the next`}
                               barLabel={`${muncher.name} EXP`} value={muncher.exp} max={muncher.expRequired}/>
          </Box>}
        </Stack>
        <CardGrid size={'s'}>{muncher.upgrades.map((upgrade) => upgradeCard(upgrade, failed))}</CardGrid>
      </Box>)}
    </Stack>
  </>;
};

export default OreMunchers;
