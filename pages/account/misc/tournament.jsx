import React, { useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import { AppContext } from '@components/common/context/AppProvider';
import { NextSeo } from 'next-seo';
import { MissingData, isSectionFailed } from '@components/common/styles';
import Tabber from '@components/common/Tabber';
import { PAGES } from '@components/constants';
import { formatNum, getTabs } from '@utility/helpers';
import { tournyStuff } from '@website-data';
import PageSummary from '@components/common/cards/PageSummary';
import StatTile from '@components/common/cards/StatTile';
import Timer from '@components/common/Timer';
import Companions from '@components/account/Worlds/World7/Tournament/Companions';
import Matches from '@components/account/Worlds/World7/Tournament/Matches';
import Leaderboard from '@components/account/Worlds/World7/Tournament/Leaderboard';
import Rewards from '@components/account/Worlds/World7/Tournament/Rewards';
import Notice from '@components/common/Notice';
import useTabIndex from '@hooks/useTabIndex';
import { getRegistrationNeeds } from '@parsers/world-7/tournament';

// Which events the account still has to register for, in words: "the Pet Tournament", "the Raid", or both
const registrationText = ({ tournament, raid }) => {
  const events = [tournament ? 'the Pet Tournament (PvP)' : null, raid ? 'the Raid (PvE)' : null].filter(Boolean);
  return events.length ? `You're not registered for ${events.join(' or ')} yet.` : null;
};

const Tournament = () => {
  const { state } = useContext(AppContext);
  const tabs = getTabs(PAGES.ACCOUNT['misc'].categories, 'tournament');
  const [tabIndex] = useTabIndex(tabs);
  const router = useRouter();

  // The Pet Mart tab moved to the Pets page; old bookmarks and search results still carry ?t=Pet Mart.
  // Client redirect because the site is a static export (same approach as royal-guardian.jsx).
  useEffect(() => {
    if (router.isReady && router.query.t === 'Pet Mart') {
      router.replace({ pathname: '/account/prem-currency/pets', query: router.query });
    }
  }, [router.isReady, router.query]);

  // The page renders under its note: a failed tournament section keeps the companions and the divisions (game data)
  const tournamentFailed = isSectionFailed(state?.account, 'tournament');
  const companionsFailed = isSectionFailed(state?.account, 'companions');
  const tournament = tournamentFailed ? null : state?.account?.tournament;
  const companions = companionsFailed ? [] : state?.account?.companions?.list;
  const failedNames = [tournamentFailed && 'Tournament', companionsFailed && 'Companions'].filter(Boolean);
  const shown = (value) => (tournament ? formatNum(value ?? 0) : '-');
  // The Dashboard's registration alerts, said where the player looks for the tournament (a failed section knows nothing)
  const unregistered = tournament && !companionsFailed ? registrationText(getRegistrationNeeds(state?.account)) : null;

  return <>
    <NextSeo
      title="Tournament | Idleon Toolbox"
      description="Track your companion tournament division, team lineup, match results, and rankings in Legends of Idleon"
    />
    {failedNames.length ? <MissingData name={failedNames.join(' and ')} failed atZero={companionsFailed && tabs[tabIndex] === 'Companions'}/> : null}
    <PageSummary>
      {/* game: the rank points against the next division's requirement ("12 PTS"), and the season's days left */}
      <StatTile label={'Division'} value={tournament?.divisionName ?? '-'}
                sub={tournament?.nextDivisionPoints != null
                  ? `${formatNum(tournament?.playerRank ?? 0)} / ${formatNum(tournament.nextDivisionPoints)} pts to ${tournament.nextDivisionName}`
                  : tournament?.playerRank != null ? `${formatNum(tournament.playerRank)} pts` : undefined}/>
      <StatTile label={'Season ends in'}
                value={tournament?.seasonEnd ? <Timer type={'countdown'} date={tournament.seasonEnd}/> : '-'}/>
      <StatTile label={'Registrations'} value={shown(tournament?.registrationCount)}/>
    </PageSummary>
    {unregistered ? <Notice tone={'missing'} sx={{ mb: 2 }}>{unregistered}</Notice> : null}

    <Tabber tabs={tabs}>
      <Companions companions={companions} sectionFailed={companionsFailed}/>
      <Matches tournament={tournament} companions={companions} sectionFailed={tournamentFailed} companionsFailed={companionsFailed}/>
      <Leaderboard tournament={tournament ?? { divisionNames: tournyStuff?.divisionNames ?? [] }}/>
      <Rewards/>
    </Tabber>
  </>;
};

export default Tournament;
