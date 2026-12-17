import { Box, TextField } from '@mui/material';
import { NextSeo } from 'next-seo';
import React, { useContext, useState } from 'react';
import Tabber from '@components/common/Tabber';
import Market from '@components/account/Worlds/World6/Farming/Market';
import { AppContext } from '@components/common/context/AppProvider';
import Plot from '@components/account/Worlds/World6/Farming/Plot';
import Crop from '@components/account/Worlds/World6/Farming/Crop';
import { cleanUnderscore, formatNum, getTabs } from '@utility/helpers';
import { formatGame } from '@utility/gameNotation';
import Num from '@components/common/Num';
import RankDatabase from '@components/account/Worlds/World6/Farming/RankDatabase';
import LandRankOptimizer from '@components/account/Worlds/World6/Farming/UpgradeOptimizer';
import { PAGES } from '@components/constants';
import ExoticMarket from '@components/account/Worlds/World6/Farming/ExoticMarket';
import ExoticMarketRotation from '@components/account/Worlds/World6/Farming/ExoticMarketRotation';
import Stickers from '@components/account/Worlds/World6/Farming/Stickers';
import { CLASSES, getCharacterByHighestTalent } from '@parsers/talents';
import { getPlayerLabChipBonus } from '@parsers/world-4/lab';
import MenuItem from '@mui/material/MenuItem';
import { getSkillExpMulti } from '@parsers/character';
import PageSummary, { SummaryFailed } from '@components/common/cards/PageSummary';
import StatTile from '@components/common/cards/StatTile';
import { MissingData, NotReached, isParseFailed, isSectionFailed } from '@components/common/styles';
import PageSettings, { usePageSettings } from '@components/common/PageSettings';
import { PageHeaderControl } from '@components/common/NavBar/PageHeader';
import useTabIndex from '@hooks/useTabIndex';

const FARMING_SETTINGS = { forceNano: false };

const Farming = () => {
  const { state } = useContext(AppContext);
  const farming = state?.account?.farming || {};
  const sectionFailed = isSectionFailed(state?.account, 'farming');
  const parseFailed = isParseFailed(state?.account);
  const tabs = getTabs(PAGES.ACCOUNT['world 6'].categories, 'farming');
  const [tabIndex] = useTabIndex(tabs);
  const characters = state?.characters;
  const account = state?.account;
  const {
    market,
    exoticMarket,
    plot,
    crop,
    hasLandRank,
    maxTimes,
    cropDepot = {},
    instaGrow,
    beanTrade,
    ranks,
    totalPoints,
    usedPoints,
    stats
  } = farming;

  const [pickedId, setPickedId] = useState(null);
  // The Death Bringer with the most Mass Irrigation, until the player picks another (the lookup answers 0 for none)
  const selectedCharacter = characters?.find((character) => character?.playerId === pickedId)
    || getCharacterByHighestTalent(characters, CLASSES.Death_Bringer, 'MASS_IRRIGATION') || characters?.[0];
  const [settings, setSettings, resetSettings] = usePageSettings('farming', FARMING_SETTINGS);

  const hasNanoAndGordonius = () => {
    const hasChip = getPlayerLabChipBonus(selectedCharacter, account, 15);
    const hasGordonius = selectedCharacter?.starSigns?.find(({ starName }) => starName === 'Cropiovo_Minor');
    return !!hasChip && !!hasGordonius;
  };
  // A character with the chip and Cropiovo Minor counts it whatever the setting
  const enableNano = hasNanoAndGordonius() || Boolean(settings?.forceNano);

  // Past a billion the game prints the trade short ("2.5T"); its drawer totals every digit, which players track (#87)
  const beanTradeAmount = Math.round(beanTrade ?? 0);
  const beanTradeText = formatGame(beanTradeAmount, 'FarmingStuffs.BeanTradeQTY');
  const beanTradeBreakdown = stats?.magicBean ? { ...stats.magicBean, totalValue: formatNum(beanTradeAmount, 'exact') } : undefined;

  const farmingExp = getSkillExpMulti('farming', selectedCharacter, characters, account);
  const farmingExpText = farmingExp?.value > 0 ? `${formatGame(farmingExp.value, 'FarmingStuffs.FarmingEXP')}x` : formatNum(farmingExp?.value, 'mult');
  // The parser titles this breakdown with its own partial copy of the game's switch ("515622Mx"): the drawer totals the
  // tile's own text
  const farmingExpBreakdown = farmingExp?.breakdown ? { ...farmingExp.breakdown, totalValue: farmingExpText } : undefined;

  return <SummaryFailed value={sectionFailed}>
    <NextSeo
      title="Farming | Idleon Toolbox"
      description="Track your farming garden plots, crop progress, OG bonuses, and evolution upgrades in Legends of Idleon"
    />
    {/* The picker and the gear work on a plot that didn't load */}
    {sectionFailed ? <MissingData name={'Farming'} failed atZero={!parseFailed && tabs[tabIndex] !== 'Rank Optimizer'}/> : <>
      {characters?.length ? <PageHeaderControl>
        <TextField select value={selectedCharacter?.playerId ?? ''} onChange={(event) => setPickedId(event.target.value)}
                   sx={{ minWidth: 180 }}
                   slotProps={{
                     select: {
                       renderValue: (id) => <><Box component={'span'} sx={{ color: 'text.secondary', mr: 0.75 }}>Character</Box>
                         {characters?.find((character) => character?.playerId === id)?.name}</>,
                       SelectDisplayProps: { 'aria-label': 'Character' }
                     }
                   }}>
          {characters?.map((character) => <MenuItem key={character?.playerId}
                                                    value={character?.playerId}>{cleanUnderscore(character?.name)}</MenuItem>)}
        </TextField>
      </PageHeaderControl> : null}
      {characters?.length ? <PageSettings state={settings} defaults={FARMING_SETTINGS} onChange={setSettings} onReset={resetSettings}>
        <PageSettings.Toggle name={'forceNano'} label={'Force nano chip'}
                             help={'Counts the nano chip in crop evo for any character, assuming Cropiovo Minor is active.'}/>
      </PageSettings> : null}
    </>}
    {/* A plot the save has seeded, or a crop it has found: an empty plot reads -1, and every save has one */}
    {sectionFailed ? null : <NotReached name={'Farming'} reached={farming?.cropsFound > 0 || plot?.some(({ seedType }) => seedType !== -1)}/>}
    <PageSummary failed={sectionFailed}>
      {/* breakdownTitle: the drawer takes the tile's name; the breakdown's own stays its link and pin key */}
      <StatTile label={'Bean Trade'} icon={'data/Quest80_x1.png'} value={beanTradeText}
                breakdown={beanTradeBreakdown} breakdownTitle={'Bean Trade'}/>
      <StatTile label={'Insta Grow'} value={instaGrow ?? 0} kind={'amount'}/>
      <StatTile label={'Rank points'} value={`${formatNum(usedPoints ?? 0)} / ${formatNum(totalPoints ?? 0)}`}/>
      <StatTile label={'Crops found'} value={farming?.cropsFound ?? 0} kind={'amount'}/>
      {stats ? <>
        <StatTile label={'Growth Speed'} value={<Num value={stats?.growthSpeed?.totalValue} game={'FarmingStuffs.GrowthRate'} unit={'x'}/>}
                  breakdown={stats?.growthSpeed}/>
        <StatTile label={'OG Chance Multi'} value={formatNum(stats?.ogChance?.totalValue, 'mult')}
                  breakdown={stats?.ogChance} breakdownTitle={'OG Chance Multi'}/>
        <StatTile label={'Farming EXP'} value={farmingExpText} breakdown={farmingExpBreakdown}
                  breakdownTitle={'Farming EXP'}/>
        <StatTile label={'Land Rank EXP'} value={formatNum(stats?.landRankExp?.totalValue, 'mult')}
                  breakdown={stats?.landRankExp}/>
        <StatTile label={'Crops on Vine'} value={stats?.cropsOnVine?.totalValue} kind={'amount'}
                  breakdown={stats?.cropsOnVine}/>
        <StatTile label={'Crop Value'} value={formatNum(stats?.cropValue?.totalValue, 'mult')}
                  breakdown={stats?.cropValue}/>
      </> : null}
    </PageSummary>
    <Tabber tabs={tabs}>
      {parseFailed ? null : <Plot plot={plot} crop={crop} market={market} ranks={ranks} lastUpdated={state?.lastUpdated}
            characters={characters}
            account={account}
            selectedCharacter={selectedCharacter}
            enableNano={enableNano}/>}
      <Market market={market} crop={crop}/>
      {parseFailed ? null : <ExoticMarket market={exoticMarket} crop={crop}/>}
      <ExoticMarketRotation/>
      <RankDatabase ranks={ranks} hasLandRank={hasLandRank} totalPoints={totalPoints}/>
      {sectionFailed ? null : <LandRankOptimizer/>}
      <Crop crop={crop} maxTimes={maxTimes} cropDepot={cropDepot} account={account} characters={characters}
            selectedCharacter={selectedCharacter} enableNano={enableNano}/>
      <Stickers/>
    </Tabber>
  </SummaryFailed>
};

export default Farming;
