import { getOreMuncherMulti } from '@parsers/world-1/oreMunchers';
import { gameFill, lavaLog, notateNumber, tryToParse } from '@utility/helpers';
import { artifacts, captainsBonuses, gameTables, islands } from '@website-data';
import {
  getEventShopBonus,
  getHighestLevelCharacter,
  getLoggedInSkillLevel,
  companionLineName,
  isCompanionBonusActive,
  isCompanionLvl2Active,
  isMasteryBonusUnlocked
} from '@parsers/misc';
import { CLASSES, mainStatMap, getBestActiveCharacter, getHighestTalentAcrossCharacters } from '@parsers/talents';
import { getBubbleBonus, getSigilBonus, getVialsBonusByStat } from '@parsers/world-2/alchemy';
import { getCardBonusByEffect } from '@parsers/cards';
import { getStampsBonusByEffect } from '@parsers/world-1/stamps';
import { getMealsBonusByEffectOrStat } from '@parsers/world-4/cooking';
import { getAccountMinorDivinityBonus, getGodBlessingBonus, GOD_INDEX } from '@parsers/world-5/divinity';
import { getStatueBonus } from '@parsers/world-1/statues';
import { getLabBonus } from '@parsers/world-4/lab';
import { getShinyBonus } from '@parsers/world-4/breeding';
import { getFamilyBonusesOfActive } from '@parsers/family';
import LavaRand from '@utility/lavaRand';
import { getAchievementStatus } from '@parsers/achievements';
import { getVoteBonus } from '@parsers/world-2/voteBallot';
import { getJadeEmporiumBonus, isJadeBonusUnlocked } from '@parsers/world-6/sneaking';
import { isSuperbitUnlocked } from '@parsers/world-5/gaming';
import { getMeritocracyBonus } from '@parsers/world-2/voteBallot';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getLampBonus } from '@parsers/world-5/caverns/the-lamp';
import { getSchematicBonus } from '@parsers/world-5/caverns/the-well';
import { getResearchGridBonus } from '@parsers/world-7/research';
import { getSushiBonus } from '@parsers/world-7/sushiStation';
import { getJellyBonus } from '@parsers/world-7/jellyOperator';
import { getWinnerBonus, getWinnerBonusWithoutLantern } from '@parsers/world-6/summoning';
import { getKillRoyShopBonus } from '@parsers/misc';
import { getButtonBonus } from '@parsers/world-7/button';
import { getBribeBonus } from '@parsers/world-1/bribes';
import { getExoticMarketBonus, getStickerBonus, STICKER_CONTEXT } from '@parsers/world-6/farming';
import { getPaletteBonus } from '@parsers/world-5/gaming';
import { getMonumentBonus } from '@parsers/world-5/caverns/bravery';
import { getLoreBonus } from '@parsers/world-7/spelunking';
import { getCharmBonus } from '@parsers/world-6/sneaking';
import { getUpgradeVaultBonus } from '@parsers/misc/upgradeVault';
import { getIsland } from '@parsers/world-2/islands';
import { getStarSignBonus } from '@parsers/starSigns';
import { getFountainBonusTotal } from '@parsers/world-5/caverns/the-fountain';
import { NUMBERED_GROUP, additiveGroup, createBreakdown, divideGroup, flat, multiplier, percent, productGroup } from '@parsers/breakdown';
import { getMenagerieBoost, getNightmarinerBonus, isMenagerieUnlockOwned } from '@parsers/world-7/menagerie';
import { saveField } from '@parsers/saveField';
import { OPT } from '@parsers/accountOptions';

export const getSailing = (idleonData: any, artifactsList: any, charactersData: any, account: any, serverVars: any, charactersLevels: any) => {
  const sailingRaw = saveField(idleonData, 'Sailing') || idleonData?.Sailing;
  const captainsRaw = tryToParse(idleonData?.Captains) || idleonData?.Captains;
  const boatsRaw = tryToParse(idleonData?.Boats) || idleonData?.Boats;
  const chestsRaw = tryToParse(idleonData?.SailChests) || idleonData?.SailChests;
  if (!sailingRaw || !captainsRaw || !boatsRaw || !chestsRaw) return getLockedSailing(artifactsList);
  return parseSailing(artifactsList, sailingRaw, captainsRaw, boatsRaw, chestsRaw, charactersData, account, serverVars, charactersLevels);
}

export const getLockedSailing = (artifactsList: any) => ({
  unlocked: false,
  artifacts: artifactsList ?? [],
  lootPile: getLootPile([]),
  chests: [],
  maxChests: 0,
  captains: [],
  boats: [],
  shopCaptains: [],
  captainsOnBoats: {},
  trades: [],
  rareTreasureChance: 0,
  timeToFullChests: undefined,
  minimumTravelTime: 0,
  minimumTravelTimeBreakdown: null,
  optimizer: null
});

const parseSailing = (artifactsList: any, sailingRaw: any, captainsRaw: any, boatsRaw: any, chestsRaw: any, charactersData: any, account: any, serverVars: any, charactersLevels: any) => {
  const lootPile = sailingRaw?.[1];
  const dreamCatcherBonus = isArtifactAcquired(artifactsList, 'Dreamcatcher')?.bonus ?? 0;
  const chestsFromGems = account?.gemShopPurchases?.find((value: any, index: any) => index === 129) ?? 0;
  const chestsFromAchievements = getAchievementStatus(account?.achievements, 287) + getAchievementStatus(account?.achievements, 290);
  // game: "Sailing:MaxChests" (2.3.564 raised the Dreamcatcher cap 4 -> 12 and the total cap 34 -> 99)
  const maxChests = Math.min(Math.round(5 + chestsFromGems
    + (Math.min(12, dreamCatcherBonus)
      + (account?.tasks?.[2]?.[4]?.[2] ?? 0)
      + (chestsFromAchievements))), 99);
  const chests = getChests(chestsRaw, artifactsList, serverVars, account);
  const rareTreasureChance = getRareTreasureChance();
  const lootPileList = getLootPile(lootPile);
  const captainsAndBoats = getCaptainsAndBoats(sailingRaw, captainsRaw, boatsRaw, account, charactersData, charactersLevels, artifactsList, lootPileList, serverVars);
  const timeToFullChests = getTimeToFullChests(captainsAndBoats?.boats, maxChests - (chests?.length || 0));
  const trades = getFutureTrades(captainsAndBoats, sailingRaw?.[0], lootPileList, artifactsList, account);
  const optimizer = getOptimizerInputs(captainsAndBoats, sailingRaw, lootPileList, artifactsList, account, charactersData, serverVars);

  return {
    unlocked: true,
    maxChests,
    artifacts: artifactsList,
    lootPile: lootPileList,
    chests,
    rareTreasureChance,
    trades,
    timeToFullChests,
    optimizer,
    ...captainsAndBoats
  };
}

// What the Sailing optimizer recombines: each boat with its captain taken out, each captain's bonuses, each island's
// artifact rolls. Loot, speed and artifact find multiply by (1 + captain / 100), and only the island caps speed.
const getOptimizerInputs = ({ boats, captains, minimumTravelTime }: any, sailingRaw: any, lootPileList: any, artifactsList: any, account: any, characters: any, serverVars: any) => {
  const captainBonuses = (captain: any) => Object.fromEntries(OPTIMIZER_CAPTAIN_BONUSES.map(([key, index]) =>
    [key, getCaptainBonus(index, captain, captain?.firstBonusIndex, captain?.firstBonusValue)
      + getCaptainBonus(index, captain, captain?.secondBonusIndex, captain?.secondBonusValue)]));
  const arrowhead = getArtifactFormBonus(artifactsList, 'Arrowhead');
  const progress = sailingRaw?.[0] ?? [];
  const tripProgress = getTripProgressAfter(boats ?? [], getUnspentSailingSeconds(account));
  // game: a found island shows the clouds of the islands in its IslandInfo[6] list ("1.2" = islands 1 and 2)
  const cloudsShown = new Set((islands ?? []).flatMap((island: any, index: number) =>
    progress?.[index] === -1 ? String(island?.cloudsUnlocked ?? '').split('.').map(Number) : []));
  return {
    minimumTravelTime,
    // game: one drop per chest, plus one per tier up to 4, plus achievement 300
    extraDrops: getAchievementStatus(account?.achievements, 300),
    rareTreasureChance: getRareTreasureChance(),
    arrowhead,
    captainExpMulti: getCaptainExpMulti(account, characters, boats?.[0]),
    costReduction: getBoatCostReduction(account),
    lootPile: (lootPileList ?? []).map(({ amount }: any) => amount ?? 0),
    boats: (boats ?? []).map((boat: any, boatIndex: number) => {
      const captain = captains?.[boat?.captainIndex];
      const { loot: captainLoot } = captainBonuses(captain);
      const captainSpeed = getCaptainSpeedBonus(captain);
      return {
        index: boat?.boatIndex,
        captain: captain ? boat?.captainIndex : -1,
        island: boat?.island ? boat?.islandIndex : -1,
        cloud: !!boat?.cloud,
        lootLevel: boat?.lootLevel ?? 0,
        speedLevel: boat?.speedLevel ?? 0,
        // distance into the current trip once the unspent sailing time is spent, lost when the boat changes island
        progress: tripProgress[boatIndex] ?? 0,
        lootBase: (boat?.loot?.value ?? 0) / (1 + captainLoot / 100),
        speedBase: (boat?.speed?.raw ?? 0) / (1 + captainSpeed / 100),
        artifactAdditive: boat?.artifactChance?.additiveNoCaptain ?? 0,
        artifactProduct: boat?.artifactChance?.product ?? 1
      };
    }),
    captains: (captains ?? []).map((captain: any, index: number) => ({
      index,
      name: captain?.captainIndex,
      level: captain?.level ?? 0,
      exp: captain?.expValue ?? 0,
      bonuses: captainBonuses(captain),
      // per level, so a level gained over the plan can be priced
      perLevel: captainBonuses({ ...captain, level: 1 })
    })),
    islands: (islands ?? []).map((island: any, index: number) => ({
      index,
      name: island?.name,
      distance: island?.distance ?? 0,
      expPerTrip: island?.expPerTrip ?? 0,
      // game: Sailing[0][island] is -1 once found, else its cloud progress
      found: progress?.[index] === -1,
      // its cloud progress, while its cloud shows on the map
      cloudProgress: progress?.[index] >= 0 && cloudsShown.has(index) ? progress[index] : null,
      unlockReq: island?.unlockReq ?? 0,
      artifactThresholds: getIslandArtifactThresholds(index, artifactsList, serverVars, account)
    }))
  };
}

// game: CaptBonusCalc index per captain bonus
const OPTIMIZER_CAPTAIN_BONUSES: [string, number][] = [['speed', 0], ['loot', 1], ['cloud', 2], ['artifact', 3], ['rare', 4]];

// game: "Sailing:CaptainEXPmulti", every captain on every trip. Davey Jones reads boat 0.
export const getCaptainExpMulti = (account: any, characters: any, firstBoat: any) => {
  const daveyJones = getDaveyJonesBonus(account, firstBoat?.lootLevel ?? 0, firstBoat?.speedLevel ?? 0);
  const voteBonus = getVoteBonus(account, 24);
  const magniPufferfin = isCompanionBonusActive(account, 56) ? (account?.companions?.list?.at(56)?.bonus ?? 0) : 0;
  const sushiBonus = getSushiBonus(account, 45);
  const nightmariner = getNightmarinerBonus(account, 1);
  const talentBonus = getHighestTalentAcrossCharacters(characters, 'CAPTAIN_PEPTALK', getBestActiveCharacter(characters));
  const achievements = 20 * getAchievementStatus(account?.achievements, 301) + 3 * getAchievementStatus(account?.achievements, 310);
  const shinyBonus = getShinyBonus(account?.breeding?.pets, 'Sail_Captain_EXP_Gain');
  const vaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 75);
  return daveyJones
    * (1 + voteBonus / 100)
    * Math.max(1, 4 * magniPufferfin)
    * (1 + sushiBonus / 100)
    * nightmariner
    * (1 + (talentBonus + achievements + shinyBonus + vaultBonus) / 100);
}

const getChestBoats = (boats: any) => (boats ?? []).filter((boat: any) => boat?.chestOdds && boat?.island?.distance > 0 && boat?.speed?.value > 0);

// game: boats only move while the Sailing menu is open. Each frame spends 3% of the unspent sailing time
// (OptionsListAccount[124]), all of it once 10s or less is left; an arriving boat drops its overshoot, and
// with the chest shelf full it parks. Cloud trips bring no chest.
export const getChestsFromSailingTime = (boats: any, freeSlots: number, seconds: number) => {
  const chestBoats = getChestBoats(boats).map((boat: any) => ({
    progress: boat.distanceTraveled ?? 0,
    distance: boat.island.distance,
    perSecond: boat.speed.value / 3600
  }));
  let chests = 0;
  let pool = Math.max(0, seconds || 0);
  while (pool > 0 && chests < freeSlots && chestBoats.length) {
    const step = pool > 10 ? 0.03 * pool : pool;
    pool = pool > 10 ? 0.97 * pool : 0;
    for (const boat of chestBoats) {
      boat.progress += step * boat.perSecond;
      if (boat.progress > boat.distance) {
        chests += 1;
        boat.progress = 0;
      }
    }
  }
  return Math.min(chests, freeSlots);
}

// The save's unspent sailing time, plus the time credited since (TimeAway.Sailing) at its 1x floor
export const getUnspentSailingSeconds = (account: any) => {
  const lastCredit = Number(account?.timeAway?.Sailing) || Number(account?.timeAway?.GlobalTime) || 0;
  return (Number(account?.accountOptions?.[OPT.unspentSailingSeconds]) || 0)
    + (lastCredit > 0 ? Math.max(0, Date.now() / 1000 - lastCredit) : 0);
}

// Each boat's distance into its trip once the unspent time is spent the way getChestsFromSailingTime spends it,
// taking the chest shelf as emptied along the way
const getTripProgressAfter = (boats: any[], seconds: number) => {
  const moving = boats.map((boat: any) => ({
    progress: boat?.distanceTraveled ?? 0,
    distance: boat?.island?.distance ?? 0,
    perSecond: (boat?.speed?.value ?? 0) / 3600
  }));
  let pool = Math.max(0, seconds || 0);
  while (pool > 0) {
    const step = pool > 10 ? 0.03 * pool : pool;
    pool = pool > 10 ? 0.97 * pool : 0;
    for (const boat of moving) {
      if (boat.distance <= 0 || boat.perSecond <= 0) continue;
      boat.progress += step * boat.perSecond;
      if (boat.progress > boat.distance) boat.progress = 0;
    }
  }
  return moving.map(({ progress }) => progress);
}

// Least unspent sailing time (ms) that fills every free chest slot
const getTimeToFullChests = (boats: any, freeSlots: number) => {
  const chestBoats = getChestBoats(boats);
  if (!chestBoats.length) return undefined;
  if (freeSlots <= 0) return 0;
  const fills = (seconds: number) => getChestsFromSailingTime(chestBoats, freeSlots, seconds) >= freeSlots;
  let high = 60;
  while (!fills(high) && high < 1e13) high *= 2;
  if (!fills(high)) return undefined;
  let low = 0;
  while (high - low > 1) {
    const mid = (low + high) / 2;
    if (fills(mid)) high = mid;
    else low = mid;
  }
  return Math.ceil(high) * 1000;
}

const getFutureTrades = ({ boats }: any = {}, islands: any, lootPileList: any, artifactsList: any, account: any) => {
  const firstBoatLootValue = boats?.[0]?.loot?.value ?? 0;
  const emeraldRelic = isArtifactAcquired(artifactsList, 'Emerald_Relic');
  const unlockedIslands = islands?.reduce((sum: any, island: any, index: any) => island === -1 && index < 15 ? sum + 1 : sum, 0);
  const seed = Math.floor(account?.timeAway?.GlobalTime / 21600);
  const trades = [];
  const now = Date.now();
  for (let i = 0; i < 40; i++) {
    const rng = new LavaRand(seed + i);
    const random = rng.rand();
    const lootIndex = Math.max(1, Math.min(30, Math.ceil(2 * random * unlockedIslands)));
    const lootItemCost = getLootItemCost(lootPileList?.[lootIndex], firstBoatLootValue);
    const periodEndTime = (seed + i + 1) * 21600 * 1000;
    const closest = new Date((seed + i) * 21600 * 1000);
    // Include if the period hasn't ended yet (compare end of period, not start)
    if (periodEndTime > now) {
      trades.push({
        ...lootPileList?.[lootIndex],
        date: closest,
        moneyValue: getMoneyValue(lootItemCost, lootIndex, emeraldRelic),
        lootItemCost
      });
    }
  }
  return trades;
}

const getLootItemCost = (loot: any, firstBoatLootValue: any) => {
  return Math.max(.2 * loot?.amount, firstBoatLootValue)
}
const getMoneyValue = (lootItemCost: any, lootIndex: any, emeraldRelic: any) => {
  const multi = (emeraldRelic?.acquired) ?? 0;
  return lootItemCost * (1.5 * Math.pow(1.6, Math.floor(lootIndex / 2))
    * (1 + (((lootIndex + 1) % 2) * 150 + (30 * Math.floor(multi / 2)
      + 30 * Math.floor(multi / 3))) / 100))
}

export const getArtifacts = (idleonData: any, charactersData: any, account: any) => {
  const sailingRaw = saveField(idleonData, 'Sailing') || idleonData?.Sailing;
  const acquiredArtifacts = sailingRaw?.[3];
  const lootPile = sailingRaw?.[1];
  return artifacts?.map((artifact, index) => getArtifact(artifact,
    acquiredArtifacts?.[index], lootPile, index, charactersData, account));
}

const getChests = (chestsRaw: any, artifactsList: any, serverVars: any, account: any) => {
  return chestsRaw?.map((chest: any) => ({
    ...getArtifactChance(chest, artifactsList, serverVars, account),
    rawName: `SailChest${chest?.[3]}`
  }))
}

// Dynamic artifact count overrides: game sets IslandInfobox[island][2] at runtime when emporium items are bought.
// Key: island name, value: { emporiumName, fullCount }
const ISLAND_ARTIFACT_OVERRIDES: Record<string, any> = {
  'The_Edge': { emporiumName: 'Brighter_Lighthouse_Bulb', fullCount: 4 }
};

// chance/threshold is a raw fraction (can exceed 1 = guaranteed).
// Convert to a display percentage: min(100, fraction * 100).
const toTierChance = (chance: any, threshold: any) =>
  Math.min(100, (chance / threshold) * 100);

const getIslandArtifactCount = (island: any, account: any) => {
  const override = island?.name ? (ISLAND_ARTIFACT_OVERRIDES as any)[island.name] : null;
  if (override && isJadeBonusUnlocked(account, override.emporiumName)) return override.fullCount;
  return island?.numberOfArtifacts ?? 0;
}

const ARTIFACT_TIER_KEYS = ['base', 'ancient', 'eldritch', 'sovereign', 'omnipotent', 'transcendent', 'verisimilitude'] as const;

// game: the artifacts a chest from this island can still roll, each with its find threshold (AddChest's SailzDN2 loop).
// An artifact rolls for its next tier only once that tier is unlocked.
const getIslandArtifactRolls = (islandIndex: number, artifactsList: any, serverVars: any, account: any) => {
  let artifactsStartIndex = 0;
  for (let i = 0; i < islandIndex; i++) {
    artifactsStartIndex += getIslandArtifactCount(islands?.[i], account);
  }
  const tierThresholds: Record<string, number> = {
    ancient: getAncientChances(islandIndex, serverVars),
    eldritch: getEldritchChances(islandIndex, serverVars),
    sovereign: getSovereignChances(islandIndex, serverVars),
    omnipotent: getOmnipotentChances(islandIndex, serverVars),
    transcendent: getTranscendentChances(islandIndex, serverVars),
    verisimilitude: getVerisimilitudeChances(islandIndex, serverVars)
  };
  const tierUnlocked = [
    true,
    true,
    (account?.rift?.[0] ?? 0) > 29,
    isJadeBonusUnlocked(account, 'Sovereign_Artifacts'),
    (account?.spelunking?.cavesUnlocked ?? 0) >= 1,
    getResearchGridBonus(account, 109, 0) >= 1,
    // game: Sailing("VerisimilitudeUnlocked") = Menagerie unlock 0
    isMenagerieUnlockOwned(account, 0)
  ];
  const count = getIslandArtifactCount(islands?.[islandIndex], account);
  const rolls = [];
  for (let i = 0; i < count; i++) {
    const artifact = artifactsList?.[artifactsStartIndex + i];
    const acquired = artifact?.acquired ?? 0;
    if (!tierUnlocked[acquired]) continue;
    const tier = ARTIFACT_TIER_KEYS[acquired];
    rolls.push({ artifact, tier, threshold: acquired === 0 ? (artifact?.baseFindChance ?? 1) : tierThresholds[tier] });
  }
  return { rolls, artifactsStartIndex, count };
}

export const getIslandArtifactThresholds = (islandIndex: number, artifactsList: any, serverVars: any, account: any): number[] =>
  getIslandArtifactRolls(islandIndex, artifactsList, serverVars, account).rolls.map(({ threshold }) => threshold);

// game: "Sailing:ArtifactChance"
const getArtifactChance = (chest: any, artifactsList: any, serverVars: any, account: any) => {
  const [treasure, islandIndex, chance] = chest;
  const island = islands?.[islandIndex];
  const { rolls, artifactsStartIndex, count: islandArtifactCount } = getIslandArtifactRolls(islandIndex, artifactsList, serverVars, account);
  const tierThresholds: Record<string, number> = Object.fromEntries(rolls.map(({ tier, threshold }) => [tier, threshold]));
  const activeTiers: Record<string, boolean> = Object.fromEntries(ARTIFACT_TIER_KEYS.map((tier) => [tier, false]));
  rolls.forEach(({ tier }) => { activeTiers[tier] = true; });
  const riftLevel = account?.rift?.[0] ?? 0;
  const sovereignUnlocked = isJadeBonusUnlocked(account, 'Sovereign_Artifacts');
  const omnipotentUnlocked = (account?.spelunking?.cavesUnlocked ?? 0) >= 1;
  const transcendentUnlocked = getResearchGridBonus(account, 109, 0) >= 1;
  const verisimilitudeUnlocked = isMenagerieUnlockOwned(account, 0);

  // Cumulatively multiply probability of NOT finding anything, matching the game's SailzDN2 logic
  const prob = rolls.reduce((res, { threshold }) => res * (1 - chance / threshold), 1);

  if (prob === 1) {
    return { done: true, island, islandIndex, treasure };
  }

  const artifactChance = 100 * Math.min(1, 1 - prob);
  const possibleArtifacts = artifactsList?.slice(artifactsStartIndex, artifactsStartIndex + islandArtifactCount)
    .filter(({ acquired }: any) => {
      if (acquired === 0 || acquired === 1) return true;
      if (acquired === 2) return riftLevel > 29;
      if (acquired === 3) return sovereignUnlocked;
      if (acquired === 4) return omnipotentUnlocked;
      if (acquired === 5) return transcendentUnlocked;
      if (acquired === 6) return verisimilitudeUnlocked;
      return false;
    });

  return {
    artifactChance: artifactChance > 0.01 ? Math.round(100 * artifactChance) / 100 : 0.01,
    rawArtifactChance: artifactChance,
    ...(activeTiers.ancient && { ancientChance: toTierChance(chance, tierThresholds.ancient) }),
    ...(activeTiers.eldritch && { eldritchChance: toTierChance(chance, tierThresholds.eldritch) }),
    ...(activeTiers.sovereign && { sovereignChance: toTierChance(chance, tierThresholds.sovereign) }),
    ...(activeTiers.omnipotent && { omnipotentChance: toTierChance(chance, tierThresholds.omnipotent) }),
    ...(activeTiers.transcendent && { transcendentChance: toTierChance(chance, tierThresholds.transcendent) }),
    ...(activeTiers.verisimilitude && { verisimilitudeChance: toTierChance(chance, tierThresholds.verisimilitude) }),
    island,
    islandIndex,
    treasure,
    possibleArtifacts
  };
}

const getAncientChances = (islandsUnlocked: any, serverVars: any) => {
  return 3 > islandsUnlocked
    ? 850
    : (1e3 + (islandsUnlocked - 3) * serverVars?.AncientOddPerIsland) / (1 + serverVars?.AncientArtiPCT / 100);
}

const getEldritchChances = (islandsUnlocked: any, serverVars: any) => {
  return 3 > islandsUnlocked
    ? 900 + 250 * islandsUnlocked
    : ((1e3 + (islandsUnlocked - 3) * serverVars?.AncientOddPerIsland) / (1 + serverVars?.AncientArtiPCT / 100)) * 4;
}

const getSovereignChances = (islandsUnlocked: any, serverVars: any) => {
  return 5 > islandsUnlocked
    ? 9e3 + 2e3 * islandsUnlocked
    : ((1e3 + 1.25 * (islandsUnlocked - 3) * serverVars?.AncientOddPerIsland) / (1 + serverVars?.AncientArtiPCT / 100)) * 180;
}

const getOmnipotentChances = (islandsUnlocked: any, serverVars: any) => {
  return 6 > islandsUnlocked
    ? 12e4 + 4e4 * islandsUnlocked
    : 1e4 * (1 + (50 * (islandsUnlocked - 5)) / 100) * ((3e3 + 3 * (islandsUnlocked - 5) * serverVars?.AncientOddPerIsland) / (1 + serverVars?.AncientArtiPCT / 100));
}

const getTranscendentChances = (islandsUnlocked: any, serverVars: any) => {
  return 6 > islandsUnlocked
    ? 4e7 + 6e7 * islandsUnlocked
    : 1e6
      * (1 + (100 * (islandsUnlocked - 5)) / 100)
      * Math.max(1, Math.pow(1.7, Math.max(0, islandsUnlocked - 7)))
      * (1 + (50 * Math.max(0, islandsUnlocked - 9)) / 100)
      * ((1e4 + 5e3 * (islandsUnlocked - 5) * (serverVars?.AncientOddPerIsland / 960)) / (1 + serverVars?.AncientArtiPCT / 100));
}

export const isArtifactAcquired = (artifacts: any[] = [], artifactName: any) => {
  return artifacts?.find(({ name, acquired }) => name === artifactName && acquired);
}

// Sailing[3] grade of an artifact -> its upgraded-form value in ArtifactInfo (2 = ancient ... 6 = transcendent,
// 7 = verisimilitude, ArtifactInfo[16], 2.3.540)
// game: "Sailing:ArtifactBonus"
const ARTIFACT_FORM_KEYS: Record<number, string> = {
  2: 'ancientMultiplier',
  3: 'eldritchMultiplier',
  4: 'sovereignMultiplier',
  5: 'omnipotentMultiplier',
  6: 'transcendentMultiplier',
  7: 'verisimilitudeMultiplier'
};

// The "main bonus is N-tupled" form text per grade. Grade 7 reads the Verisimilitude description: the game compares
// ArtifactInfo[13] (the Transcendent text) there, which never says "seventupled", so it never applies the x7. The
// toolbox shows the intended x7 (decision D1, 2.3.540).
// game: "Sailing:ArtifactBonus"
const MAIN_BONUS_FORMS: Record<number, { key: string, text: string }> = {
  2: { key: 'ancientFormDescription', text: 'The_artifact\'s_main_bonus_is_doubled!' },
  3: { key: 'eldritchFormDescription', text: 'The_artifact\'s_main_bonus_is_tripled!' },
  4: { key: 'sovereignFormDescription', text: 'The_artifact\'s_main_bonus_is_quadrupled!' },
  5: { key: 'omnipotentFormDescription', text: 'The_artifact\'s_main_bonus_is_quintupled!' },
  6: { key: 'transcendentFormDescription', text: 'The_artifact\'s_main_bonus_is_sixtupled!' },
  7: { key: 'verisimilitudeFormDescription', text: 'The_artifact\'s_main_bonus_is_seventupled!' }
};

// game: Sailing("VerisimilitudeChances", islandsUnlocked), the tier 7 find odds (2.3.540)
const getVerisimilitudeChances = (islandsUnlocked: any, serverVars: any) => {
  return 6 > islandsUnlocked
    ? 5 * Math.pow(10, 14) * Math.pow(3, islandsUnlocked)
    : Math.pow(10, 16)
      * (1 + (10 * (islandsUnlocked - 5)) / 100)
      * Math.max(1, Math.pow(1.4, Math.max(0, islandsUnlocked - 7)))
      * (1 + (10 * Math.max(0, islandsUnlocked - 9)) / 100)
      * ((1e4 + 1e3 * (islandsUnlocked - 5) * (serverVars?.AncientOddPerIsland / 960)) / (1 + serverVars?.AncientArtiPCT / 100));
}

// game: Sailing("ArtifactBonus", t, 1). The upgraded-form value only: a plain (grade 1) artifact gives 0.
export const getArtifactFormBonus = (artifacts: any[] = [], artifactName: string): number => {
  const artifact = isArtifactAcquired(artifacts, artifactName);
  const formKey = ARTIFACT_FORM_KEYS[artifact?.acquired];
  return formKey ? (artifact?.[formKey] ?? 0) : 0;
}

const getRareTreasureChance = () => {
  return Math.min(0.05, 0.1);
}

const getCaptainsAndBoats = (sailingRaw: any, captainsRaw: any, boatsRaw: any, account: any, characters: any, charactersLevels: any, artifactsList: any, lootPileList: any, serverVars?: any) => {
  const captainsUnlocked = sailingRaw?.[2]?.[0] || 0;
  const boatsUnlocked = sailingRaw?.[2]?.[1] || 0;
  // FamBonusQTYs[44]: buffed by the account's best THE_FAMILY_GUY, whoever is played
  const amplifiedFamilyBonus = getFamilyBonusesOfActive(charactersLevels, characters)?.[CLASSES.Siege_Breaker] ?? 0;
  const shinyBonus = getShinyBonus(account?.breeding?.pets, 'Lower_Minimum_Travel_Time_for_Sailing');
  const legendTalentBonus = getLegendTalentBonus(account, 11);
  const gemShopBonus = account?.gemShopPurchases?.find((value: any, index: any) => index === 8) ?? 0;
  const minimumTravelTime = Math.round(Math.max(15, 120 / (1 + (amplifiedFamilyBonus + (shinyBonus +
    legendTalentBonus)) / 100) - 4 * gemShopBonus))
  const baseSpeed = getBaseSpeed(account, characters, artifactsList);
  let shopCaptains = captainsRaw?.slice(30, 34);
  shopCaptains = shopCaptains.map((captain: any, index: any) => getCaptain(captain, index, true))
  const allCaptains = captainsRaw?.slice(0, captainsUnlocked + 1);
  const captains = allCaptains?.map((captain: any, index: any) => getCaptain(captain, index, false))
  const allBoats = boatsRaw?.slice(0, boatsUnlocked + 1);
  const tierSixCaptains = getTierSixCaptainCount(captainsRaw);
  const lootMulti = getLootMulti(account, characters, artifactsList, tierSixCaptains);
  const boats = allBoats?.map((boat: any, index: any) => getBoat(boat, index, lootPileList, captains, artifactsList, characters, account, baseSpeed, minimumTravelTime, tierSixCaptains, lootMulti.value, sailingRaw?.[0], serverVars));
  const captainsOnBoats = boats?.reduce((res: any, { captainMappedIndex }: any, index: any) => ({
    ...res,
    [captainMappedIndex]: index
  }), {});
  return {
    captains,
    boats,
    lootMulti,
    shopCaptains,
    captainsOnBoats,
    minimumTravelTime,
    // game: Sailing("Minimumtraveltime"), max(15, 120 / (1 + (family + shiny + legend) / 100) - 4 * gem shop 8)
    minimumTravelTimeBreakdown: createBreakdown('Minimum Travel Time', `${minimumTravelTime} min`, [
      divideGroup(NUMBERED_GROUP, [
        flat('Base', 120),
        additiveGroup(NUMBERED_GROUP, [
          percent('Family Bonus', amplifiedFamilyBonus),
          percent('Shiny Pet', shinyBonus),
          percent('Legend Talent', legendTalentBonus)
        ])
      ], { unit: 'flat' }),
      flat('Gem Shop', -4 * gemShopBonus)
    ], { combine: 'sum', round: 'round', min: 15 })
  }
}

const getDaveyJonesBonus = (account: any, lootLevel = 0, speedLevel = 0) => {
  const baseDJ = 1 + (50 * (account?.gemShopPurchases?.[8] ?? 0) + getLegendTalentBonus(account, 11)) / 100;
  const researchF7 = getResearchGridBonus(account, 105, 1);
  const undeadMulti = 1 + 2 * Math.max(0, Math.min(1, Math.floor((lootLevel + speedLevel + 99600) / 1e5) * researchF7));
  return baseDJ * undeadMulti;
}

// game: NONdummies[60], set at load: how many of the first 30 captain slots hold a type 6 captain.
// Boat loot and artifact find each add 25% per one.
const getTierSixCaptainCount = (captainsRaw: any) =>
  (captainsRaw ?? []).slice(0, 30).filter((captain: any) => Number(captain?.[0]) === 6).length;

const getBoat = (boat: any, boatIndex: any, lootPile: any, captains: any, artifactsList: any, characters: any, account: any, baseSpeed: any, minimumTravelTime = 120, tierSixCaptains = 0, lootMulti?: number, cloudsProgress?: any, serverVars?: any) => {
  const [captainIndex, islandIndex, tripType, lootLevel, distanceTraveled, speedLevel] = boat;
  const captain = captains?.[captainIndex];
  const island = islands?.[islandIndex];
  const boatObj: any = {
    rawName: `Boat_Frame_${getBoatFrame(lootLevel + speedLevel, account)}`,
    level: lootLevel + speedLevel,
    artifactChance: getBoatArtifactChance(artifactsList, captains[captainIndex], account, characters, lootLevel, speedLevel, tierSixCaptains),
    captainIndex,
    captainMappedIndex: captain?.captainIndex,
    lootLevel, speedLevel,
    boatIndex,
    island,
    islandIndex,
    distanceTraveled
  }

  const daveyJones = getDaveyJonesBonus(account, lootLevel, speedLevel);
  boatObj.resources = getBoatResources(boatObj, lootPile, account);
  boatObj.breakpointResources = getBoatBreakdownResources(boatObj, lootPile, account);
  boatObj.loot = getBoatLootValue(characters, account, artifactsList, boatObj, captain, daveyJones, tierSixCaptains, lootMulti);
  boatObj.speed = getBoatSpeedValue(captain, island, speedLevel, baseSpeed * daveyJones, minimumTravelTime)
  boatObj.maxTime = island ? (island.distance / boatObj.speed?.value) * 3600 * 1000 : undefined;
  boatObj.timeLeft = island ? ((island.distance - distanceTraveled) / boatObj.speed?.value) * 3600 * 1000 : undefined;
  // game: Boats[i][2] == 1 is a cloud discovery trip, it brings no chest
  boatObj.cloud = tripType === 1 ? getCloudDiscovery(boatObj, captain, cloudsProgress?.[islandIndex]) : null;
  boatObj.chestOdds = island && tripType !== 1 ? getChestOdds(boatObj, captain, artifactsList, serverVars, account) : null;
  return boatObj
}

// game: AddChest, one roll per chest: randomFloat / rareScale against these, highest tier first
const CHEST_TIER_THRESHOLDS = [0.2, 0.04, 0.006, 23e-5, 1e-8];
const getChestTierMultipliers = (tier: number) => tier === 5
  ? { treasure: 20, artifact: 30 }
  : { treasure: Math.pow(1.85, tier), artifact: Math.pow(1.4, tier) };

const getChestOdds = (boat: any, captain: any, artifactsList: any, serverVars: any, account: any) => {
  const rareChestBonus = getCaptainBonus(4, captain, captain?.firstBonusIndex, captain?.firstBonusValue)
    + getCaptainBonus(4, captain, captain?.secondBonusIndex, captain?.secondBonusValue);
  const rareScale = 1 + (rareChestBonus + getArtifactFormBonus(artifactsList, 'Arrowhead')) / 200;
  const atLeast = [1, ...CHEST_TIER_THRESHOLDS.map((threshold) => Math.min(1, threshold * rareScale)), 0];
  const baseTreasure = boat?.loot?.value ?? 0;
  const baseArtifactChance = Math.max(1, boat?.artifactChance?.rawValue ?? 1);
  const tiers = CHEST_TIER_THRESHOLDS.map((_, index) => index).concat(5).map((tier) => {
    const multis = getChestTierMultipliers(tier);
    const treasure = baseTreasure * multis.treasure;
    const artifact = getArtifactChance([treasure, boat?.islandIndex, baseArtifactChance * multis.artifact], artifactsList, serverVars, account);
    return {
      tier,
      rawName: `SailChest${tier}`,
      chance: Math.max(0, atLeast[tier] - atLeast[tier + 1]),
      treasure,
      artifactChance: 'rawArtifactChance' in artifact ? artifact.rawArtifactChance : 0
    };
  });
  const expected = (key: 'treasure' | 'artifactChance') => tiers.reduce((sum, tier) => sum + tier.chance * tier[key], 0);
  return {
    tiers,
    rareScale,
    expectedTreasure: expected('treasure'),
    expectedArtifactChance: expected('artifactChance'),
    noArtifactsLeft: tiers.every(({ artifactChance }) => artifactChance === 0)
  };
}

// game: each arrival adds CloudDiscoverBonus * IslandDistance to Sailing[0][island]; it clears at IslandInfo[5]
const getCloudDiscovery = (boat: any, captain: any, progress: any) => {
  const island = boat?.island;
  if (!island || progress == null || progress < 0) return null;
  const discoverBonus = getCaptainBonus(2, captain, captain?.firstBonusIndex, captain?.firstBonusValue)
    + getCaptainBonus(2, captain, captain?.secondBonusIndex, captain?.secondBonusValue);
  const perTrip = (1 + discoverBonus / 100) * island.distance;
  const tripsLeft = perTrip > 0 ? Math.max(0, Math.ceil((island.unlockReq - progress) / perTrip)) : 0;
  const timeLeft = tripsLeft > 0 ? (boat?.timeLeft ?? 0) + (tripsLeft - 1) * (boat?.maxTime ?? 0) : 0;
  return { progress, required: island.unlockReq, perTrip, tripsLeft, timeLeft };
}

const getBaseSpeed = (account: any, characters: any, artifactsList: any) => {
  const divinityMinorBonus = getAccountMinorDivinityBonus(account, characters, GOD_INDEX.Purrmep);
  const cardBonus = getCardBonusByEffect(account?.cards, 'Sailing_Speed_(Passive)');
  const stampBonus = getStampsBonusByEffect(account, 'Sailing_Speed')
  const mealBonus = getMealsBonusByEffectOrStat(account, null, 'Sailing');
  const bubbleBonus = getBubbleBonus(account, 'BOATY_BUBBLE', false)
  const goharutGodBonus = getGodBlessingBonus(account?.divinity?.deities, 'Goharut');
  const bagurGodBonus = getGodBlessingBonus(account?.divinity?.deities, 'Bagur');
  const purrmepGodBonus = getGodBlessingBonus(account?.divinity?.deities, 'Purrmep');
  const artifactBonus = isArtifactAcquired(artifactsList, '10_AD_Tablet')?.bonus ?? 0;
  const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, 'SailSpd');
  const skillMasteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.sailing?.rank, 1);
  const statueBonus = getStatueBonus(account, 24)
  const voteBonus = getVoteBonus(account, 24);
  const msaBonus = account?.msaTotalizer?.sailing?.value ?? 0;
  // game: DNSM.StarSigns[63], the logged-in character's signs
  const starSignBonus = getStarSignBonus(getBestActiveCharacter(characters), account, 'Sailing_SPD');
  const vaultBonus62 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 62);
  // DaveyJones is now per-boat - applied separately in getBoat
  return (1 + (divinityMinorBonus
    + (cardBonus
      + bubbleBonus)) / 125)
    * (1 + goharutGodBonus / 100)
    * (1 + purrmepGodBonus / 100)
    * (1 + voteBonus / 100)
    * (1 + (bagurGodBonus
      + (artifactBonus
        + (stampBonus
          + (statueBonus
            + (mealBonus
              + (vialBonus
                + (17 * skillMasteryBonus
                  + (msaBonus + starSignBonus + vaultBonus62)))))))) / 125);
}

const getCaptain = (captain: any, index: any, isShop: any) => {
  const captainIndex = String.fromCharCode(65 + index);
  const [captainType, firstBonusIndex, secondBonusIndex, level, exp, firstBonusValue, secondBonusValue] = captain;
  const captainObj: any = {
    captainIndex,
    captainType,
    level: level,
    firstBonusIndex,
    secondBonusIndex,
    firstBonusDescription: captainsBonuses?.[firstBonusIndex]?.bonus,
    firstBonusName: captainsBonuses?.[firstBonusIndex]?.bonus?.replace('+{%_', ''),
    secondBonusName: captainsBonuses?.[secondBonusIndex]?.bonus?.replace('+{%_', ''),
    secondBonusDescription: captainsBonuses?.[secondBonusIndex]?.bonus,
    firstBonusValue,
    secondBonusValue
  }
  const firstBonus = getCaptainDisplayBonus(captainObj, firstBonusValue);
  const secondBonus = getCaptainDisplayBonus(captainObj, secondBonusValue);
  captainObj.firstBonus = firstBonus;
  captainObj.secondBonus = secondBonus;
  captainObj.firstBonusDescription = captainObj?.firstBonusDescription?.replace('{', String(firstBonus));
  captainObj.secondBonusDescription = captainObj?.secondBonusDescription?.replace('{', String(secondBonus));
  captainObj.expValue = exp ?? 0;
  captainObj.expReqValue = getCaptainExpReq(captainObj);
  if (isShop) {
    const baseCost = 2 * firstBonusIndex + (2 * secondBonusIndex) + firstBonusValue + secondBonusValue;
    captainObj.cost = Math.pow(8, 1 + captainType) * (1 + Math.pow(baseCost, 2) / 100);
  }
  return captainObj;
}


const getBoatBreakdownResources = (boat: any, lootPile: any, account: any) => {
  let sum = [{ required: 0 }, { required: 0 }];
  const lootBreakpoint = boat?.lootLevel + (8 - (boat?.lootLevel % 8));
  const speedBreakpoint = boat?.speedLevel + (7 - (boat?.speedLevel % 7));
  for (let level = boat?.lootLevel; level < lootBreakpoint; level++) {
    const [resource] = getBoatResources({ ...boat, lootLevel: level }, lootPile, account);
    sum[0] = { ...resource, required: sum[0].required + resource?.required };
  }
  for (let level = boat?.speedLevel; level < speedBreakpoint; level++) {
    const [, resource] = getBoatResources({ ...boat, speedLevel: level }, lootPile, account);
    sum[1] = { ...resource, required: sum[1].required + resource?.required };
  }
  return sum;
}
const getBoatResources = (boat: any, lootPile: any, account: any) => {
  return [0, 1].map((index) => {
    const boatType = getBoatUpgradeCostType(boat?.boatIndex, index);
    return {
      required: getBoatUpgradeCost(boat, index, account),
      ...(lootPile?.[boatType] || {})
    }
  });
}
export const getBoatUpgradeCostType = (boatIndex: any, itemIndex: any) => {
  return 0 === itemIndex ? (4 > boatIndex ? 0 : Math.min(30, 1 + 2 * (boatIndex - 4))) :
    2 > boatIndex ? boatIndex : 5 > boatIndex ? 1 + 2 * (boatIndex - 2) : Math.min(30, 2 * (boatIndex - 4));
}

const getBoatUpgradeCost = (boat: any, itemIndex: any, account: any) => {
  const boatType = getBoatUpgradeCostType(boat?.boatIndex, itemIndex);
  const value = itemIndex === 0 ? boat?.lootLevel : boat?.speedLevel;
  return getBoatUpgradeCostAt(boatType, value, getBoatCostReduction(account));
}

// game: "SailzCR" - event shop 55 "Boat Discount", one flag worth 1/1.43 (30% cheaper).
const getBoatCostReduction = (account: any) => 1 / (1 + Math.max(0, 0.43 * getEventShopBonus(account, 55)));

// game: "Sailing:BoatUpgCostQty" for a cost type and level
export const getBoatUpgradeCostAt = (boatType: number, value: number, costReduction: number) => {
  const base = boatType === 0
    ? (5 + 4 * value) * Math.pow(1.17 - (0.12 * value) / (value + 200), value)
    : boatType % 2 === 1
      ? (5 + 2 * value) * Math.pow(1.15 - (0.1 * value) / (value + 200), value)
      : (2 + value) * Math.pow(1.12 - (0.07 * value) / (value + 200), value);
  // The game only floors while the cost is under 1e6 and leaves it fractional above that.
  const cost = base * costReduction;
  return cost < 1e6 ? Math.floor(cost) : cost;
}

const getFinalBoatSpeed = ({ speedLevel, captainSpeedBonus, baseSpeed }: any) => {
  return (10 + (5 + Math.pow(Math.floor(speedLevel / 7), 2)) * speedLevel) * (1 + captainSpeedBonus / 100) * baseSpeed;
}

// game: Sailing("BoatSpeed", boat, island, preview); the third argument previews the next level, it is not the boat frame
const getCaptainSpeedBonus = (captain: any) =>
  (captain?.firstBonusDescription?.includes('Boat_Speed') ? captain?.firstBonus : 0)
  + (captain?.secondBonusDescription?.includes('Boat_Speed') ? captain?.secondBonus : 0);

const getBoatSpeedValue = (captain: any, island: any, speedLevel: any, baseSpeed: any, minimumTravelTime: any) => {
  const captainSpeedBonus = getCaptainSpeedBonus(captain);
  const nextBreakpoint = speedLevel + (7 - (speedLevel % 7));
  const boatSpeed = getFinalBoatSpeed({ speedLevel, captainSpeedBonus, baseSpeed });
  const nextLevelBoatSpeed = getFinalBoatSpeed({ speedLevel: speedLevel + 1, captainSpeedBonus, baseSpeed });
  let nextBreakpointValue;
  if (nextBreakpoint !== speedLevel + 1) {
    nextBreakpointValue = getFinalBoatSpeed({ speedLevel: nextBreakpoint, captainSpeedBonus, baseSpeed });
  }
  return {
    raw: boatSpeed,
    value: island ? Math.min(boatSpeed, (island?.distance * 60) / minimumTravelTime) : boatSpeed,
    nextLevelValue: nextLevelBoatSpeed,
    nextBreakpointValue
  };
}
// game: "Sailing:LootMulti" (2.3.540), the account-wide part of every boat's loot. The captains stay per boat
// (BoatValue). Magni Pufferfin (companion 56) is new here.
export const getLootMulti = (account: any, characters: any, artifactsList: any, tierSixCaptains = 0) => {
  const lootPileSigil = getSigilBonus(account?.alchemy?.p2w?.sigils, 'LOOT_PILE');
  const artifactBonus = isArtifactAcquired(artifactsList, 'Genie_Lamp')?.bonus ?? 0;
  const tierSixCaptainBonus = 25 * Math.min(30, tierSixCaptains);
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Sailing_Loot')?.bonus ?? 0;
  const vaultBonus67 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 67);
  const talentBonus = getHighestTalentAcrossCharacters(characters, 'UNENDING_LOOT_SEARCH', getBestActiveCharacter(characters));
  const lampBonus = getLampBonus({ holesObject: account?.hole?.holesObject, t: 1, i: 0, account }) ?? 0;
  const magniPufferfin = isCompanionBonusActive(account, 56) ? (account?.companions?.list?.at(56)?.bonus ?? 0) : 0;
  const sushiBonus57 = getSushiBonus(account, 57);
  const fountainBonus = getFountainBonusTotal(account?.hole?.holesObject, 0, 17);
  const menagerieBonus = getMenagerieBoost(account, 9);
  const additive = lootPileSigil + artifactBonus + tierSixCaptainBonus + arcadeBonus + vaultBonus67;
  const value = (1 + additive / 100)
    * (1 + talentBonus / 100)
    * (1 + lampBonus / 100)
    * Math.max(1, magniPufferfin)
    * (1 + sushiBonus57 / 100)
    * (1 + fountainBonus / 100)
    * (1 + menagerieBonus / 100);
  const breakdown = createBreakdown('Loot multi', `${notateNumber(value, value > 1e4 ? 'Big' : 'MultiplierInfo')}x`, [
    additiveGroup(NUMBERED_GROUP, [
      percent('Sigil - Loot Pile', lootPileSigil),
      percent('Genie Lamp', artifactBonus),
      percent('Tier 6 Captains', tierSixCaptainBonus),
      percent('Arcade', arcadeBonus),
      percent('Vault Upgrade', vaultBonus67)
    ]),
    productGroup(NUMBERED_GROUP, [
      multiplier('Unending Loot Search', 1 + talentBonus / 100),
      multiplier('Lamp', 1 + lampBonus / 100),
      multiplier(companionLineName(56), Math.max(1, magniPufferfin)),
      multiplier('Sushi Station', 1 + sushiBonus57 / 100),
      multiplier('Fountain', 1 + fountainBonus / 100),
      multiplier('Menagerie', 1 + menagerieBonus / 100)
    ])
  ]);
  return { value, breakdown };
}

// game: "Sailing:BoatValue" = base * (1 + captains/100) * DaveyJonesBonus * LootMulti
const getFinalBoatLoot = ({
  lootLevelMath,
  lootLevel,
  firstCaptainBonus,
  secondCaptainBonus,
  daveyJonesBonus,
  lootMulti
}: any) => {
  return (5 + lootLevelMath * lootLevel)
    * (1 + (firstCaptainBonus + secondCaptainBonus) / 100)
    * daveyJonesBonus
    * lootMulti;
}
// game: Sailing("BoatValue", boat, island, preview); the third argument previews the next level, it is not the boat frame
const getBoatLootValue = (characters: any, account: any, artifactsList: any, boat: any, captain: any, daveyJonesBonus?: any, tierSixCaptains = 0, lootMulti?: number) => {
  const nextBreakpoint = boat?.lootLevel + (8 - (boat?.lootLevel % 8));
  const lootLevel = boat?.lootLevel;
  const nextLevelMath = 2 + Math.pow(Math.floor((lootLevel + 1) / 8), 2)
  const currentLevelMath = 2 + Math.pow(Math.floor(lootLevel / 8), 2);
  const breakpointLevelMath = 2 + Math.pow(Math.floor(nextBreakpoint / 8), 2);
  const firstCaptainBonus = getCaptainBonus(1, captain, captain?.firstBonusIndex, captain?.firstBonusValue);
  const secondCaptainBonus = getCaptainBonus(1, captain, captain?.secondBonusIndex, captain?.secondBonusValue);
  daveyJonesBonus = daveyJonesBonus ?? getDaveyJonesBonus(account, boat?.lootLevel, boat?.speedLevel);
  lootMulti = lootMulti ?? getLootMulti(account, characters, artifactsList, tierSixCaptains).value;
  const shared = { firstCaptainBonus, secondCaptainBonus, daveyJonesBonus, lootMulti };

  const value = getFinalBoatLoot({
    lootLevelMath: currentLevelMath,
    lootLevel: lootLevel,
    ...shared
  });
  const nextLevelValue = getFinalBoatLoot({
    lootLevelMath: nextLevelMath,
    lootLevel: lootLevel + 1,
    ...shared
  });
  let nextBreakpointValue;
  if (nextBreakpoint !== boat?.lootLevel + 1) {
    nextBreakpointValue = getFinalBoatLoot({
      lootLevelMath: breakpointLevelMath,
      lootLevel: nextBreakpoint,
      ...shared
    });
  }
  return {
    value: value,
    nextLevelValue: nextLevelValue,
    nextBreakpointValue
  }
}

export const getCaptainExpReq = (captain: any, account?: any) => {
  const math = 9 + Math.pow(captain?.level, 3);
  const moreMath = Math.pow(1.5, captain?.level);
  return math * moreMath * Math.pow(1.5, Math.max(captain?.level - 10, 0));
}

const getCaptainDisplayBonus = (captain: any, value: any) => {
  return Math.round(captain?.level * value * 10) / 10;
}

// game: "Sailing:BoatArtiMulti"
const getBoatArtifactChance = (artifacts: any, captain: any, account: any, characters: any, lootLevel = 0, speedLevel = 0, tierSixCaptains = 0) => {
  const holesObject = account?.hole?.holesObject;

  // --- Additive group (÷ 100) ---
  const fauxoryTusk = isArtifactAcquired(artifacts, 'Fauxory_Tusk')?.bonus ?? 0;
  const captainBonus = getCaptainBonus(3, captain, captain?.firstBonusIndex, captain?.firstBonusValue)
    + getCaptainBonus(3, captain, captain?.secondBonusIndex, captain?.secondBonusValue);
  const shinyBonus = getShinyBonus(account?.breeding?.pets, 'Higher_Artifact_Find_Chance');
  const fractalIsland = getIsland(account, 'Fractal');
  const fractalBonus = fractalIsland?.shop?.find(({ effect }: any) => effect === '1.20x_Chance_to_find_Sailing_Artifacts')?.unlocked ? 20 : 0;
  const bribeBonus = getBribeBonus(account?.bribes, 'Artifact_Pilfering');
  // game: ArcadeBonus(32) + ArcadeBonus(66)
  const arcadeBonus = (getArcadeBonus(account?.arcade?.shop, 32)?.bonus ?? 0)
    + (getArcadeBonus(account?.arcade?.shop, 66)?.bonus ?? 0);
  const holeBuildingBonus = getSchematicBonus({ holesObject: account?.hole?.holesObject, t: 55, i: 0 });
  // game: FarmingStuffs("StickerBonus", 2, 99), additive until Menagerie unlock 22 moves it to the multiplier below
  const stickerBonus = getStickerBonus(account, 2, STICKER_CONTEXT.ADDITIVE);
  const researchGridBonus = getResearchGridBonus(account, 109, 0);

  const vaultBonus63 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 63);
  const tierSixCaptainBonus = 25 * Math.min(30, tierSixCaptains);

  const additive = fauxoryTusk + captainBonus + shinyBonus + fractalBonus
    + bribeBonus + tierSixCaptainBonus + arcadeBonus + holeBuildingBonus + stickerBonus + researchGridBonus + vaultBonus63;

  // --- Multiplicative factors ---
  // game: DNSM.StarSigns[61], the logged-in character's signs, chip and summoning level
  const starSignBonus = getStarSignBonus(getBestActiveCharacter(characters), account, 'Artifact_Find');
  // game: (1 + FarmingStuffs("StickerBonus", 2, 100) / 100) * MenagerieStuff("NightmarinerBon", 0, 0) (2.3.540)
  const stickerMultiBonus = getStickerBonus(account, 2, STICKER_CONTEXT.MULTIPLIER);
  const nightmarinerBonus = getNightmarinerBonus(account, 0);
  // Pet Mart+: Glimbo (154) upgraded adds a flat +1 (CompLV2 flag) inside the outer max but outside
  // the inner min - it deliberately lets the multiplier exceed the old 2x cap.
  const glimboLvl2Bonus = isCompanionLvl2Active(account, 154) ? 1 : 0;
  const glimboCompanion = isCompanionBonusActive(account, 154)
    ? Math.max(1, Math.min(2, 1 + 2 * (account?.companions?.list?.at(154)?.bonus ?? 0)) + glimboLvl2Bonus) : 1;
  const killroyBonus = Math.max(1, getKillRoyShopBonus(account, 0));
  const researchGrid106 = getResearchGridBonus(account, 106, 0);
  const turtleVial = getVialsBonusByStat(account?.alchemy?.vials, '6turtle');
  // Summer event shop: Purple Chest Slugs (EventShopOwned 48) - multiplies artifact find by 1.5^owned
  const purpleChestSlugs = Math.max(1, Math.pow(1.5, getEventShopBonus(account, 48)));
  const winnerBonus = getWinnerBonus(account, '<x Artifact Find');
  const jellyBonus = getJellyBonus(account, 19);
  const daveyJonesBonus = getDaveyJonesBonus(account, lootLevel, speedLevel);
  const labBonus = getLabBonus(account?.lab?.labBonuses, 14);
  const loreBonus = getLoreBonus(account, 3);
  const pristineBonus = getCharmBonus(account, 'Glowing_Veil');
  const voteBonus = getVoteBonus(account, 20);
  const litterfishCompanion = isCompanionBonusActive(account, 43)
    ? (account?.companions?.list?.at(43)?.bonus ?? 0) : 0;
  // game: Math.max(1, Companions(56) / 5), Magni Pufferfin's 5x (20x upgraded) artifact find
  const magniPufferfin = Math.max(1, (isCompanionBonusActive(account, 56)
    ? (account?.companions?.list?.at(56)?.bonus ?? 0) : 0) / 5);
  const monumentBonus = getMonumentBonus({ holesObject, t: 1, i: 2 });
  const exoticBonus = getExoticMarketBonus(account, 45);
  const paletteBonus = getPaletteBonus(account, 5);
  const discoveriesCount = account?.spelunking?.discoveriesCount ?? 0;
  const spelunkSuperbit = isSuperbitUnlocked(account, 'Artifacto_Discoveries')
    ? Math.pow(1.02, discoveriesCount) : 0;
  const sushiBonus = getSushiBonus(account, 7);

  // In the game order, so the total keeps its last digit
  const factors = [
    (1 + starSignBonus / 100),
    (1 + stickerMultiBonus / 100),
    nightmarinerBonus,
    glimboCompanion,
    killroyBonus,
    (1 + researchGrid106 / 100),
    (1 + turtleVial / 100),
    purpleChestSlugs,
    (1 + winnerBonus / 100),
    (1 + jellyBonus / 100),
    daveyJonesBonus,
    (1 + labBonus / 100),
    (1 + loreBonus / 100),
    (1 + pristineBonus / 100),
    (1 + voteBonus / 100),
    (1 + litterfishCompanion),
    magniPufferfin,
    (1 + monumentBonus / 100),
    (1 + exoticBonus / 100),
    (1 + paletteBonus / 100),
    Math.max(1, spelunkSuperbit),
    (1 + sushiBonus / 100),
    (1 + getButtonBonus(account, 3) / 100),
    getOreMuncherMulti(account, 0, 2)
  ];
  const total = factors.reduce((res, factor) => res * factor, Math.max(1, (1 + additive / 100)));
  const product = factors.reduce((res, factor) => res * factor, 1);

  const value = total > 1e4 ? notateNumber(total, 'Big') : notateNumber(total, 'MultiplierInfo');
  const breakdown = createBreakdown('Artifact Find Chance', value, [
    additiveGroup(NUMBERED_GROUP, [
      percent('Fauxory Tusk', fauxoryTusk),
      percent('Captain', captainBonus),
      percent('Shiny Pet', shinyBonus),
      percent('Fractal Island', fractalBonus),
      percent('Bribe - Artifact Pilfering', bribeBonus),
      percent('Tier 6 Captains', tierSixCaptainBonus),
      percent('Arcade', arcadeBonus),
      percent('Hole - Tune of Artifaction', holeBuildingBonus),
      percent('Sticker', stickerBonus),
      percent('Research Grid', researchGridBonus),
      percent('Vault Upgrade', vaultBonus63)
    ]),
    productGroup(NUMBERED_GROUP, [
      multiplier('Star Sign - Artifosho', 1 + starSignBonus / 100),
      multiplier('Sticker', 1 + stickerMultiBonus / 100),
      multiplier('Nightmariner', nightmarinerBonus),
      multiplier(companionLineName(154), glimboCompanion),
      multiplier('Killroy Bonus', killroyBonus),
      multiplier('The Maw (Grid 106)', 1 + researchGrid106 / 100),
      multiplier('Vial - Turtle Tisane', 1 + turtleVial / 100),
      multiplier('Purple Chest Slugs', purpleChestSlugs),
      multiplier('Summoning - Win Bonus', 1 + winnerBonus / 100),
      multiplier('Jelly Operator', 1 + jellyBonus / 100),
      multiplier('Gem Shop (Davey Jones)', daveyJonesBonus),
      multiplier('Lab - Artifact Attraction', 1 + labBonus / 100),
      multiplier('Tome', 1 + loreBonus / 100),
      multiplier('Sneaking - Glowing Veil', 1 + pristineBonus / 100),
      multiplier('Summoning - Vote Bonus', 1 + voteBonus / 100),
      multiplier(companionLineName(43), 1 + litterfishCompanion),
      multiplier(companionLineName(56), magniPufferfin),
      multiplier('Monument', 1 + monumentBonus / 100),
      multiplier('Exotic Market', 1 + exoticBonus / 100),
      multiplier('Palette Bonus', 1 + paletteBonus / 100),
      multiplier('Spelunking Discoveries', Math.max(1, spelunkSuperbit)),
      multiplier('Sushi Station', 1 + sushiBonus / 100),
      multiplier('Button Bonus', 1 + getButtonBonus(account, 3) / 100),
      multiplier('Ore muncher', getOreMuncherMulti(account, 0, 2))
    ])
  ]);

  // The optimizer swaps the captain's share of the additive group and keeps the rest
  return { rawValue: total, breakdown, additiveNoCaptain: additive - captainBonus, product };
}

const getCaptainBonus = (bonusIndex: any, captain: any, captainBonusIndex: any, bonusValue: any) => {
  if (captainBonusIndex === bonusIndex) {
    return captain?.level * bonusValue;
  }
  return 0;
}


// game: "Sailing:BoatFrame"
const getBoatFrame = (totalLevels: any, account?: any) => {
  if (totalLevels < 25) return 0;
  if (totalLevels < 50) return 1;
  if (totalLevels < 100) return 2;
  if (totalLevels < 200) return 3;
  if (totalLevels < 300) return 4;
  if (totalLevels < 400 || getResearchGridBonus(account, 105, 1) < 1) return 5;
  if (totalLevels < 600 || !isMenagerieUnlockOwned(account, 13)) return 6;
  return 7;
}


// Gold bars, then two treasures per island: the pile's length in a save (35 with 17 islands)
const getLootPile = (lootPile: any) => {
  const count = Math.max(1 + 2 * (islands?.length ?? 0), lootPile?.length ?? 0);
  return Array.from({ length: count }, (_, index) => ({
    amount: lootPile?.[index] > 0 ? lootPile[index] : 0,
    rawName: `SailT${index}`
  }));
}

const getArtifact = (artifact: any, acquired: any, lootPile: any, index: any, charactersData: any, account: any) => {
  let additionalData, bonus = artifact?.baseBonus, baseBonus = artifact?.baseBonus,
    upgradedForm = acquired >= 2, formMultiplier = acquired,
    multiplierType = ARTIFACT_FORM_KEYS[acquired] ?? 'baseBonus';

  let fixedDescription = artifact?.description;
  if (artifact?.name === 'Maneki_Kat' || artifact?.name === 'Ashen_Urn') {
    const highestLevel = getHighestLevelCharacter(charactersData);
    additionalData = `Highest level: ${highestLevel}`;
    bonus = highestLevel * artifact?.baseBonus;
    if (artifact?.name === 'Ashen_Urn') {
      // game: "ArtifactBonus" caps this one at character level 200 + 200 per form above the first. The form
      // multipliers in the artifact table sit one form behind that cap, so they are not the cap.
      bonus = artifact?.baseBonus * Math.min(highestLevel, 200 * Math.max(0, acquired ?? 0));
      fixedDescription = `${fixedDescription}_@_Total_Bonus:_+${gameFill(bonus, 'Big')}%_Divinity`;
    }
  }
  else if (artifact?.name === 'Ruble_Cuble' || artifact?.name === '10_AD_Tablet' || artifact?.name === 'Jade_Rock' || artifact?.name === 'Gummy_Orb') {
    const lootedItems = account?.looty?.rawLootedItems;
    const everyXMulti = artifact?.name === '10_AD_Tablet' || artifact?.name === 'Gummy_Orb' || artifact?.name === 'Jade_Rock';
    additionalData = `Looted items: ${lootedItems}`;
    const slabSovereignty = getLabBonus(account?.lab?.labBonuses, 15); // gem multi
    const legendTalentBonus = getLegendTalentBonus(account, 28);
    const meritocracyBonus = getMeritocracyBonus(account, 23);
    const vaultBonus74 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 74);
    const math = artifact?.[multiplierType] * (1 + slabSovereignty / 100)
      * (1 + legendTalentBonus / 100)
      * (1 + meritocracyBonus / 100)
      * (1 + vaultBonus74 / 100)
      * Math.floor(Math.max(0, lootedItems - 500) / 10);
    bonus = everyXMulti && multiplierType !== 'baseBonus' ? artifact?.baseBonus * math : math;
  }
  else if (artifact?.name === 'Fauxory_Tusk' || artifact?.name === 'Genie_Lamp') {
    // game: scaled by Lv0[13], the logged-in character's sailing level
    const isGenie = artifact?.name === 'Genie_Lamp';
    const sailingLevel = getLoggedInSkillLevel(charactersData, 'sailing');
    bonus = isGenie ? sailingLevel * artifact?.baseBonus : sailingLevel;
    additionalData = `Sailing level: ${sailingLevel}`;
  }
  else if (artifact?.name === 'Weatherbook') {
    const gamingLevel = getLoggedInSkillLevel(charactersData, 'gaming');
    additionalData = `Gaming level: ${gamingLevel}`;
    bonus = gamingLevel * artifact?.baseBonus;
  }
  else if (artifact?.name === 'Triagulon') {
    const ownedTurkey = account?.cooking?.meals?.[0]?.amount;
    bonus = (artifact?.baseBonus * lavaLog(ownedTurkey ?? 0));
  }
  else if (artifact?.name === 'Opera_Mask') {
    const sailingGold = lootPile?.[0] ?? 0;
    bonus = (artifact?.baseBonus * lavaLog(sailingGold));
  }
  else if (artifact?.name === 'Fun_Hippoete') {
    // Construction is parsed after sailing, so this resolves on the second serialization pass.
    // game: sums raw WorkbenchStuff("PlayerBuildSpd"), while the saved Player_ cogs also carry
    // ExtraBuildSPDmulti; and the artifact rebuild reaches this slot before The Winz Lantern (32), so
    // winner bonus 13 inside PlayerBuildSpd is read without the lantern
    const winnerBonus13 = getWinnerBonus(account, '<x Construct SPD');
    const lanternShare = (1 + getWinnerBonusWithoutLantern(account, 13) / 100) / (1 + winnerBonus13 / 100);
    const rawBuildRate = (account?.construction?.playersBuildRate ?? 0)
      / (account?.construction?.extraBuildSpeedMulti || 1) * lanternShare;
    bonus = artifact?.baseBonus * lavaLog(rawBuildRate)
  }
  else if (artifact?.name === 'The_True_Lantern') {
    bonus = artifact?.baseBonus * lavaLog(account?.atoms?.particles ?? 0);
  }
  else if (artifact?.name === 'Gold_Relic') {
    const daysSinceLastSample = account?.accountOptions?.[OPT.daysSinceLastSample];
    const goldRelicBonus = upgradedForm ? artifact?.[multiplierType] : 0;
    const daysBonus = 1 + ((daysSinceLastSample) * (2 + goldRelicBonus)) / 100;
    additionalData = `Days passed: ${daysSinceLastSample}. Bonus: ${gameFill(daysBonus, 'MultiplierInfo')}x`;
  }
  else if (artifact?.name === 'Crystal_Steak') {
    const mainStats = charactersData?.map(({ name, class: className, stats }: any) => {
      const mainStat = mainStatMap?.[className];
      return { name, stat: stats?.[mainStat] ?? 0 };
    })
    fixedDescription = fixedDescription.replace('_Total_Bonus:_+}%_dmg', '')
    additionalData = mainStats.map(({ name, stat }: any) => ({
      name,
      bonus: (upgradedForm ? bonus * formMultiplier : bonus) * Math.floor(stat / 100)
    }));
  }
  else if (artifact?.name === 'Socrates') {
    const mainStats = charactersData?.map(({ name, stats }: any) => {
      return {
        name,
        strength: stats?.strength ?? 0,
        agility: stats?.agility ?? 0,
        wisdom: stats?.wisdom ?? 0,
        luck: stats?.luck ?? 0
      };
    })
    additionalData = mainStats.map(({ name, strength, agility, wisdom, luck }: any) => {
      const multiplier = 1 + (upgradedForm ? artifact?.baseBonus * formMultiplier : artifact?.baseBonus) / 100;
      return {
        name,
        strength: Math.floor(multiplier * strength),
        agility: Math.floor(multiplier * agility),
        wisdom: Math.floor(multiplier * wisdom),
        luck: Math.floor(multiplier * luck)
      }
    });
  }
  else if (artifact?.name === 'Deathskull') {
    // The game fills Deathskull's `$` with one line per form (gameTables.artifactFormText)
    const formText = gameTables.artifactFormText;
    if (index === formText.artifact) {
      const descriptions: string[] = formText.forms;
      const descriptionIndex = Math.round(acquired ?? 0);
      if (descriptionIndex >= 0 && descriptionIndex < descriptions.length) {
        fixedDescription = fixedDescription.replace('$', descriptions[descriptionIndex]);
      }
      bonus = acquired;
    }
  }

  const mainBonusForm = MAIN_BONUS_FORMS[acquired];
  if (mainBonusForm && (artifact as any)?.[mainBonusForm.key] === mainBonusForm.text) {
    bonus *= acquired;
  }

  fixedDescription = fixedDescription.replace(/{/, baseBonus).replace(/}/, gameFill(bonus, 'Big')).replace(/@/, ' ');
  return {
    ...artifact,
    description: fixedDescription,
    additionalData,
    bonus,
    acquired,
    rawName: `Arti${index}`
  }
}

export const calcTotalBoatLevels = (boats: any) => {
  return boats?.reduce((res: any, { level }: any) => res + level, 0);
}
export const calcArtifactsAcquired = (boats: any) => {
  return boats?.reduce((res: any, { acquired }: any) => res + (acquired ?? 0), 0);
}

// game: Sailing("SlabboBonus_AllMulti") x the Slab Sovereignty lab bonus (MainframeBonus 15), the multiplier on the
// Slab's own bonuses (Jade coins, Essence, POW, Research EXP)
export const getSlabBonusMulti = (account: any) => {
  const lines = [
    multiplier('Slab Sovereignty (Lab)', 1 + getLabBonus(account?.lab?.labBonuses, 15) / 100),
    multiplier('Merit', 1 + getMeritocracyBonus(account, 23) / 100),
    multiplier('Legend talent', 1 + getLegendTalentBonus(account, 28) / 100),
    multiplier('Upgrade Vault', 1 + getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 74) / 100)
  ];
  const value = lines.reduce((product, { value: factor }) => product * factor, 1);
  return { value, breakdown: createBreakdown('Slab bonus multi', value, lines) };
};

export const getSlabBonus = (account: any, index: any) => {
  // Game: Ninja("EmporiumBonus", 17 / 18) - the unlock flags
  const jadeEmporiumBonus = getJadeEmporiumBonus(account, 'Jade_Coin_Magnetism');
  const jadeEmporiumBonus2 = getJadeEmporiumBonus(account, 'Essence_Confetti');
  const superbitBonus = isSuperbitUnlocked(account, 'Slabby_Spelunking');
  const superbitBonus2 = isSuperbitUnlocked(account, 'Slabby_Research');
  const lootedItems = account?.looty?.rawLootedItems;
  const slabMultipliers = getSlabBonusMulti(account).value;
  return 4 == index ? (1 == jadeEmporiumBonus ?
    5 * slabMultipliers * Math.floor(Math.max(0, lootedItems - 1e3) / 10) : 0)
    : 5 == index ? (1 == jadeEmporiumBonus2 ?
      3 * slabMultipliers * Math.floor(Math.max(0, lootedItems - 1e3) / 10) : 0)
      : 6 == index && superbitBonus
        ? 3 * slabMultipliers * Math.floor(Math.max(0, lootedItems - 1300) / 5)
        : 7 == index && superbitBonus2
          ? 0.1 * slabMultipliers * Math.floor(Math.max(0, lootedItems - 1300) / 5)
          : 0;
}