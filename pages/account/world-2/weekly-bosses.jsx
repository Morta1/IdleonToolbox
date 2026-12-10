import { useContext, useState } from 'react';
import { NextSeo } from 'next-seo';
import Button from '@mui/material/Button';
import { AppContext } from '@components/common/context/AppProvider';
import { getWeeklyBoss, getWeeklyBossBuffs } from '@parsers/world-2/weeklyBosses';
import { weeklyBosses as BOSSES } from '@website-data';
import WeeklyBoss, { TROPHY_ICON } from '@components/account/Worlds/World2/WeeklyBoss';
import { cleanUnderscore, formatNum, getTabs } from '@utility/helpers';
import { OPT } from '@parsers/accountOptions';
import PageSummary from '@components/common/cards/PageSummary';
import StatTile from '@components/common/cards/StatTile';
import CardGrid from '@components/common/cards/CardGrid';
import IconTile from '@components/common/cards/IconTile';
import Notice from '@components/common/Notice';
import Tabber from '@components/common/Tabber';
import { PAGES } from '@components/constants';
import WeeklyPrizes from '@components/account/Worlds/World2/WeeklyPrizes';
import { format, isValid } from 'date-fns';
import PageSettings, { usePageSettings } from '@components/common/PageSettings';
import WeeklyBestRoute, { ROUTE_GOALS } from '@components/account/Worlds/World2/WeeklyBestRoute';

const PRIZE_HORIZON = 52;
const ROUTE_SETTINGS = { routeGoal: 'skulls' };
const weekLabel = (date, index) => (index === 0 ? 'Now' : isValid(date) ? format(date, 'MMM d') : `${index + 1}`);

const WeeklyBosses = () => {
  const { state } = useContext(AppContext);
  const [weeks, setWeeks] = useState(10);
  const [picked, setPicked] = useState(0);
  const [settings, setSettings, resetSettings] = usePageSettings('weekly-bosses', ROUTE_SETTINGS);
  const account = state?.account;
  const trophies = Number(account?.accountOptions?.[OPT.weeklyBossTrophies]) || 0;
  const schedule = getWeeklyBoss(account, weeks);
  const week = schedule[picked];
  const buffs = getWeeklyBossBuffs(account);
  // A year past the picked week, so a prize drawn rarely still finds its next week
  const prizeSchedule = getWeeklyBoss(account, picked + 1 + PRIZE_HORIZON);

  // The weeks to pick from, shared by the Weeks and Battle solver tabs so both show the same week
  const weekPicker = <>
    <CardGrid size={'icon'}>
      {/* Each week by when it starts (an unambiguous month name), the first being this one */}
      {schedule.map(({ bossName, date }, index) => <IconTile key={`week-${index}`} icon={`etc/${bossName}.png`}
                                                             alt={`${cleanUnderscore(bossName)}, ${weekLabel(date, index)}`}
                                                             value={weekLabel(date, index)}
                                                             onSelect={() => setPicked(index)}
                                                             selected={picked === index}/>)}
    </CardGrid>
    <Button variant={'text'} onClick={() => setWeeks((count) => count + 10)}
            sx={{ alignSelf: 'flex-start', mt: 1, mb: 2 }}>
      Show 10 more weeks
    </Button>
  </>;

  return <>
    <NextSeo
      title="Weekly Bosses | Idleon Toolbox"
      description="Track your weekly boss fights, trophies, and predicted boss schedules in Legends of Idleon"
    />
    {state?.emptyAccount ? null : <PageSettings state={settings} defaults={ROUTE_SETTINGS} onChange={setSettings}
                                               onReset={resetSettings}>
      <PageSettings.Group title={'Battle solver'}>
        <PageSettings.Select name={'routeGoal'} label={'Goal'} options={ROUTE_GOALS} defaultValue={ROUTE_SETTINGS.routeGoal}
                             help={'What the solver aims for first. Ties go to more skulls, then trophies and the other buff.'}/>
      </PageSettings.Group>
    </PageSettings>}
    <PageSummary>
      <StatTile label={'Trophies'} icon={TROPHY_ICON} value={formatNum(trophies)}/>
      {/* The two fight buffs that last the week: a guest has no fight */}
      {state?.emptyAccount ? null : <>
        <StatTile label={'Class EXP this week'} value={formatNum(buffs.classExp, 'pct', { signed: true })}
                  info={`From the tea break MISC action in this week's fight, up to +${buffs.cap}%. It resets with the week.`}/>
        <StatTile label={'Damage this week'} value={formatNum(buffs.damage, 'pct', { signed: true })}
                  info={`From the chilly cheese hotdogs MISC action in this week's fight, up to +${buffs.cap}%. It resets with the week.`}/>
      </>}
    </PageSummary>
    <Tabber tabs={getTabs(PAGES.ACCOUNT['world 2'].categories, 'weeklyBosses')}>
      {schedule.length ? <>
        {weekPicker}
        {week ? <WeeklyBoss {...week} bossIndex={picked} account={account} characters={state?.characters}
                            trophies={trophies} schedule={prizeSchedule} horizon={PRIZE_HORIZON}/> : null}
      </> : <>
        {/* A guest has no clock until they sign in; a save can come without one */}
        {state?.emptyAccount ? <Notice tone={'signin'} sx={{ mb: 2 }}>
          Weekly bosses follow your save&apos;s clock: the coming weeks show here once you sign in.
        </Notice> : <Notice tone={'missing'} sx={{ mb: 2 }}>
          Weekly bosses follow your save&apos;s game clock, and this save has none.
        </Notice>}
        <CardGrid size={'icon'}>
          {BOSSES.map(({ bossName }) => <IconTile key={bossName} icon={`etc/${bossName}.png`}
                                                  alt={cleanUnderscore(bossName)} details={cleanUnderscore(bossName)}/>)}
        </CardGrid>
      </>}
      <WeeklyPrizes account={account} schedule={prizeSchedule} weeks={PRIZE_HORIZON}/>
      {/* A guest has no characters to play the fight with */}
      {state?.emptyAccount || !schedule.length ? <Notice tone={'signin'}>
        The Battle solver uses your characters' own levels and stats: it shows here once you sign in.
      </Notice> : <>
        {weekPicker}
        <WeeklyBestRoute account={account} characters={state?.characters} goal={settings.routeGoal} weekIndex={picked}/>
      </>}
    </Tabber>
  </>;
};

export default WeeklyBosses;
