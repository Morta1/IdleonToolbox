import React, { useContext } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { NextSeo } from 'next-seo';
import { AppContext } from '@components/common/context/AppProvider';
import { MissingData, isSectionFailed } from '@components/common/styles';
import PageSummary from '@components/common/cards/PageSummary';
import StatTile from '@components/common/cards/StatTile';
import CardGrid from '@components/common/cards/CardGrid';
import ItemCard from '@components/common/cards/ItemCard';
import Panel from '@components/common/cards/Panel';
import DataTable from '@components/common/DataTable';
import GameIcon from '@components/common/GameIcon';
import StatusText from '@components/common/StatusText';
import Timer from '@components/common/Timer';
import useHydrated from '@hooks/useHydrated';
import { getDailyGifts, getGiftDay, getGiftWeekStart, getNextGiftTime, isGiftUnclaimed } from '@parsers/dailyGifts';
import { cleanUnderscore, formatNum, notateNumber } from '@utility/helpers';
import { items } from '@website-data';

// A gift week runs from Sunday
const WEEK_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
// By the game's rarity number
const RARITIES = ['Legendary', 'Epic', 'Rare', 'Common'];

// The amounts are stored as the percent they add: a multiplier bonus prints as the multiplier it makes
const bonusText = (kind, value) => kind === 'multi' ? `${notateNumber(1 + value / 100, 'MultiplierInfo')}x`
  : `+${formatNum(value)}${kind === 'pct' ? '%' : ''}`;
// An amount added to a bonus, not the bonus itself
const gainText = ({ kind, name }, amount) => `+${formatNum(amount)}${kind === 'base' ? '' : '%'} ${cleanUnderscore(name)}`;

const plushieEffect = ({ description, amount, bonusIndex, daily }, bonuses) => bonusIndex === undefined
  ? cleanUnderscore(description) : `${gainText(bonuses[bonusIndex], amount)}${daily ? ' every day you claim' : ''}`;

const rewardInfo = (reward, plushies) => {
  if (reward === 'Misc') return { name: 'Gems, arcade balls and other items', icon: 'data/DG_Gift0.png' };
  if (reward.startsWith('Plushie')) {
    const plushie = plushies.find(({ id }) => `Plushie${id}` === reward);
    return { name: `${cleanUnderscore(plushie?.name ?? '')} plushie`, icon: `data/DG_${reward}.png` };
  }
  return { name: cleanUnderscore(items?.[reward]?.displayName ?? reward), icon: `data/${reward}.png` };
};

const REWARD_NOTE = 'Once the hat is on your Hat Rack, the cape on your Cape Vine or 5 nametags in your Gallery, it stops '
  + 'dropping and its chance goes to the legendary plushie.';

const DailyGifts = () => {
  const { state } = useContext(AppContext);
  const hydrated = useHydrated();
  const failed = isSectionFailed(state?.account, 'dailyGifts');
  // A failed section lists the catalog at zero
  const gifts = failed ? getDailyGifts({}, {}) : state?.account?.dailyGifts ?? {};
  const { unlocked, streak = 0, weekStart, claimed = [], unopened = 0, daysToDoubleGift = 0, codes = [], sets = [] } = gifts;
  // Today is only known in the browser: the export is built on another day
  const now = hydrated ? new Date().getTime() : null;
  const today = now === null ? null : getGiftDay(now / 1000);
  const thisWeek = today === null ? null : getGiftWeekStart(today);
  const todayIndex = today === null ? -1 : today - thisWeek;
  const dayStatus = (day) => {
    if (todayIndex < 0) return null;
    if (weekStart === thisWeek && claimed[day]) return <StatusText status={'done'}>Claimed</StatusText>;
    if (day === todayIndex) return <StatusText status={'ready'}>Ready to claim</StatusText>;
    return <Typography variant={'body2'} color={'text.secondary'}>{day < todayIndex ? 'Not claimed' : 'Coming up'}</Typography>;
  };
  const nextGift = now === null ? '-' : isGiftUnclaimed(gifts, now) ? 'Ready now'
    : <Timer type={'countdown'} lastUpdated={now} date={getNextGiftTime(now)} placeholder={'Ready now'}/>;

  return <>
    <NextSeo
      title="Daily Gifts | Idleon Toolbox"
      description="Track your daily gift streak, plushies, permanent gift bonuses and reward odds in Legends of Idleon"
    />
    {failed ? <MissingData name={'Daily Gifts'} failed atZero/> : null}
    <PageSummary failed={failed}>
      <StatTile label={'Streak'} value={`${formatNum(streak)} ${streak === 1 ? 'day' : 'days'}`}/>
      <StatTile label={'Next double gift'} value={`In ${formatNum(daysToDoubleGift)} ${daysToDoubleGift === 1 ? 'claim' : 'claims'}`}/>
      <StatTile label={'Unopened gifts'} icon={'data/DG_GiftSmall0.png'} value={formatNum(unopened)}/>
      <StatTile label={'Next gift'} value={nextGift}/>
    </PageSummary>
    <Stack gap={3}>
      {/* A save from before Daily Gifts has no week to show */}
      {failed || !unlocked ? null : <Panel title={'This week'} sx={{ width: { xs: '100%', lg: 'fit-content' } }}>
        <Box sx={{ p: 2, display: 'grid', columnGap: 3, rowGap: 2, gridTemplateColumns: { xs: 'repeat(auto-fill, minmax(130px, 1fr))', lg: 'repeat(7, auto)' } }}>
          {WEEK_DAYS.map((day, index) => <Stack key={day} gap={0.5}>
            <Typography variant={'body2'} sx={{ fontWeight: index === todayIndex ? 600 : 400 }}>{day}</Typography>
            {dayStatus(index)}
          </Stack>)}
        </Box>
      </Panel>}
      {sets.map(({ plushies, bonuses, rewards }, setIndex) => <Stack key={setIndex} gap={3}>
        <Box component={'section'}>
          <Typography variant={'sectionTitle'} component={'h2'} sx={{ mb: 1.5 }}>Bonuses</Typography>
          <Stack direction={'row'} gap={1} flexWrap={'wrap'}>
            {bonuses.map(({ name, kind, value, perDay }) => <StatTile key={name} label={cleanUnderscore(name)} failed={failed}
                                                                      value={bonusText(kind, value)}
                                                                      sub={perDay > 0 ? `+${formatNum(perDay)}${kind === 'base' ? '' : '%'} a claim` : undefined}/>)}
          </Stack>
        </Box>
        <Box component={'section'}>
          <Typography variant={'sectionTitle'} component={'h2'} sx={{ mb: 1.5 }}>Plushies</Typography>
          <CardGrid size={'m'}>
            {plushies.map(({ id, icon, name, rarity, level, owned, maxed, copies, copiesRequired, levels }) => <ItemCard
              key={id} icon={`data/${icon}.png`} title={cleanUnderscore(name)} meta={RARITIES[rarity]}
              level={owned ? { value: level + 1, max: levels.length } : undefined}
              status={failed || owned ? undefined : 'locked'} statusLabel={failed || owned ? undefined : 'Not found'}
              footer={owned && !maxed ? <ItemCard.Progress label={'Copies to the next level'} value={copies} max={copiesRequired} kind={'whole'}/> : null}>
              <Stack gap={0.5}>
                {levels.map((effect, index) => <Typography key={index} variant={'body2'} color={effect.active ? 'text.success' : 'text.secondary'}>
                  {`Lv ${index + 1}: ${plushieEffect(effect, bonuses)}`}
                </Typography>)}
              </Stack>
            </ItemCard>)}
          </CardGrid>
        </Box>
        <Box component={'section'}>
          <Typography variant={'sectionTitle'} component={'h2'} sx={{ mb: 1.5 }}>What a gift holds</Typography>
          <Box sx={{ width: { xs: '100%', lg: 'fit-content' }, maxWidth: '100%' }}>
            <DataTable rowKey={'reward'} rows={rewards} columns={[
              {
                key: 'reward', label: 'Reward', value: ({ reward }) => rewardInfo(reward, plushies).name,
                icon: ({ reward }) => <GameIcon src={rewardInfo(reward, plushies).icon} size={24} alt={''}/>
              },
              { key: 'chance', label: 'Chance', phone: true, numeric: true, value: ({ chance }) => formatNum(100 * chance, 'pct'), info: REWARD_NOTE }
            ]}/>
          </Box>
        </Box>
      </Stack>)}
      <Panel title={'Dev codes'}>
        <Stack gap={1} sx={{ p: 2 }}>
          <Typography variant={'body2'} color={'text.secondary'}>Type a code in the top right of the Daily Gifts menu.</Typography>
          {codes.map(({ code, gifts: amount, redeemed }) => <Stack key={code} direction={'row'} gap={1.5} alignItems={'baseline'}>
            <Typography variant={'value'}>{code}</Typography>
            <Typography variant={'body2'} color={'text.secondary'}>{`${formatNum(amount)} gifts`}</Typography>
            {redeemed ? <StatusText status={'done'}>Redeemed</StatusText> : null}
          </Stack>)}
        </Stack>
      </Panel>
    </Stack>
  </>;
};

export default DailyGifts;
