import { getOreMuncherMulti } from '@parsers/world-1/oreMunchers';
import { gamingImports, gamingPalette, gamingUpgrades, randomList2, research as researchData, superbitsUpgrades } from '@website-data';
import { cleanUnderscore, formatNum, gameFill, notateNumber, number2letter, tryToParse } from '@utility/helpers';
import { formatGame } from '@utility/gameNotation';
import { getAccountMinorDivinityBonus, GOD_INDEX } from '@parsers/world-5/divinity';
import { getHighestLevelCharacter, getLoggedInSkillLevel, companionLineName, isCompanionBonusActive, isMasteryBonusUnlocked } from '@parsers/misc';
import { getEquinoxBonus } from '@parsers/world-3/equinox';
import { getMeritocracyBonus, getVoteBonus } from '@parsers/world-2/voteBallot';
import { isArtifactAcquired } from '@parsers/world-5/sailing';
import { getMonumentBonus } from '@parsers/world-5/caverns/bravery';
import { getMealsBonusByEffectOrStat } from '@parsers/world-4/cooking';
import { getBubbleBonus, getVialsBonusByStat } from '@parsers/world-2/alchemy';
import { getBestActiveCharacter, getHighestTalentAcrossCharacters } from '@parsers/talents';
import { getAchievementStatus } from '@parsers/achievements';
import { getWinnerBonus } from '@parsers/world-6/summoning';
import { getLampBonus } from '@parsers/world-5/caverns/the-lamp';
import { getEmperorBonus } from '@parsers/world-6/emperor';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getExoticMarketBonus, getStickerBonus } from '@parsers/world-6/farming';
import { getCardBonusByEffect } from '@parsers/cards';
import { getUpgradeVaultBonus } from '@parsers/misc/upgradeVault';
import { isJadeBonusUnlocked } from '@parsers/world-6/sneaking';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getLoreBossBonus } from '@parsers/world-7/spelunking';
import { getResearchGridBonus } from '@parsers/world-7/research';
import { getSushiBonus } from '@parsers/world-7/sushiStation';
import { getJellyBonus } from '@parsers/world-7/jellyOperator';
import { getSchematicBonus } from '@parsers/world-5/caverns/the-well';
import { NUMBERED_GROUP, additiveGroup, createBreakdown, flat, multiplier, percent, productGroup, sourceName } from '@parsers/breakdown';
import { saveField } from '@parsers/saveField';
import { OPT } from '@parsers/accountOptions';


const GAMING_SPROUT_IMPORTS_START = 25;
const GAMING_SPROUT_RAT_SHOP = 33;
const GAMING_SPROUT_BOG_LOG = 30;
// game: the log HUD reads "Ready" once 8e4 - GamingSprout[30][1] drops below 1
export const BOG_LOG_READY_SECONDS = 80000;
const emptyGamingRaw = () => {
  const raw: any[] = new Array(Math.max(15, gamingUpgrades.length + 1)).fill(0);
  raw[11] = ''; // logbook unlock string
  raw[12] = ''; // superbit unlock string
  return raw;
};
const emptyGamingSproutRaw = () => {
  const length = Math.max(GAMING_SPROUT_RAT_SHOP + 1, GAMING_SPROUT_IMPORTS_START + gamingImports.length + 1);
  return Array.from({ length }, () => [0, 0, 0, 0]);
};
const emptySpelunkRaw = () => {
  const raw: any[] = new Array(11).fill(0);
  raw[9] = new Array(gamingPalette.length).fill(0); // palette levels
  raw[10] = [];                                     // selected palette slots
  return raw;
};

export const getGaming = (idleonData: any, characters: any, account: any, serverVars: any) => {
  const gamingRaw = tryToParse(idleonData?.Gaming) || idleonData?.Gaming;
  const gamingSproutRaw = tryToParse(idleonData?.GamingSprout) || idleonData?.GamingSprout;
  const spelunkRaw = saveField(idleonData, 'Spelunk') || idleonData?.Spelunk;
  const researchRaw = saveField(idleonData, 'Research') || idleonData?.Research;
  return {
    ...parseGaming(
      gamingRaw || emptyGamingRaw(),
      gamingSproutRaw || emptyGamingSproutRaw(),
      spelunkRaw || emptySpelunkRaw(),
      researchRaw,
      characters, account, serverVars
    ),
    unlocked: !!gamingRaw && !!gamingSproutRaw
  };
}

const parseGaming = (gamingRaw: any, gamingSproutRaw: any, spelunkRaw: any, researchRaw: any, characters: any, account: any, serverVars: any) => {
  const logBook = [];
  const maxPerRow = 'jjjjjjjjjj'; // 10 rows, max 10 plants each = 100 total
  for (let i = 0; i < 10; i++) {
    const maxInRow = number2letter.indexOf(maxPerRow.charAt(i));
    for (let s = 0; s < maxInRow; s++) {
      const crownKey = String(i) + number2letter[s];
      logBook.push({
        rawName: 'GamingPlant' + number2letter[i + 1] + s + '.png',
        unlocked: gamingRaw?.[11] ? s < number2letter.indexOf(gamingRaw?.[11]?.charAt(i)) : false,
        crowned: researchRaw?.[11] ? researchRaw[11].includes(crownKey) : false
      });
    }
  }
  const [, snailLevel, snailEncouragement] = gamingSproutRaw?.[32];
  const bogLogTimer = gamingSproutRaw?.[GAMING_SPROUT_BOG_LOG]?.[1] ?? 0;
  const envelopes = gamingRaw?.[13];
  const ratTokens =  gamingRaw?.[14];
  const availableSprouts = gamingSproutRaw.slice(0, 25).reduce((res: any, sprout: any) => sprout?.[1] > 0 ? res + 1 : res, 0);
  const bits = gamingRaw?.[0];
  const poingHighscore = gamingRaw?.[10];
  const poingMulti = Math.max(1 + Math.pow(poingHighscore, 0.5) / 100, 1);
  const bestNugget = gamingRaw?.[8];
  const elegantShellRank = gamingSproutRaw?.[28]?.[2];
  const totalPlantsPicked = gamingSproutRaw?.[28]?.[1];
  // game: OptionsListAccount[497] is saved only while superbit 56 (Pro Log Flipper) is owned
  const logGameBestRound = account?.accountOptions?.[OPT.logGameBestRound] ?? 0;
  const logGameMulti = getLogGameMulti(logGameBestRound);
  const lastShovelClicked = gamingSproutRaw?.[26]?.[1];
  const goldNuggets = calcGoldNuggets(lastShovelClicked);
  const [squirrelLevel, lastAcornClicked, squirrelMulti] = gamingSproutRaw?.[27];
  const acorns = calcAcorns(lastAcornClicked, squirrelLevel);
  const nuggetsBreakpoints = calcResourcePerTime('nugget', undefined);
  const acornsBreakpoints = calcResourcePerTime('acorn', squirrelLevel);
  const acornShop = calcAcornShop(gamingSproutRaw, account);
  const gamingImportsStartIndex = 25;
  const gamingImportsValues = gamingSproutRaw?.slice(gamingImportsStartIndex, gamingImportsStartIndex + gamingImports?.length + 1);
  const goldenSprinkler = account?.gemShopPurchases?.find((value: any, index: any) => index === 131) ?? 0;
  const saveSprinklerChance = calcSprinklerSave(account?.gemShopPurchases?.find((value: any, index: any) => index === 131) ?? 0);
  const imports = gamingImports?.map((item, index) => {
    const bonus = calcImportBonus(index, item?.minorBonus, gamingImportsValues);
    return {
      ...item,
      level: gamingImportsValues?.[index]?.[0],
      rawName: index === 3 ? `GamingItem${index}_0` : index === 0 ? goldenSprinkler > 0
        ? `GamingItem${index}b`
        : `GamingItem${index}` : `GamingItem${index}`,
      minorBonus: bonus?.description,
      bonus: bonus?.value ?? bonus?.result,
      cost: calcImportCost(index, gamingImportsValues),
      acquired: gamingImportsValues?.[index]?.[0] > 0,
      ...(index === 0 ? {
        saveSprinklerChance: saveSprinklerChance * 100
      } : {}),
      ...(index === 1 ? maxNuggetRoll(cleanUnderscore(item?.name), bonus?.result,
        getEquinoxBonus(account?.equinox?.upgrades, 'Metal_Detector'), account?.accountOptions?.[OPT.nuggetsSinceUpgrade] ?? 0) : {}),
      ...(index === 2 ? {
        acornShop
      } : {})
    }
  }).filter(({ boxName }) => !boxName.includes('Empty_Box'));

  const availableDrops = getDropsAmount(gamingSproutRaw?.[25]?.[1], imports);
  const superbitsUnlocks = gamingRaw?.[12] || [];
  const superbitsUpg = superbitsUpgrades?.map((upgrade, index) => ({
    ...upgrade,
    originalIndex: index,
    unlocked: superbitsUnlocks?.indexOf(number2letter?.[index]) !== -1,
    cost: upgrade?.x1 * Math.pow(10, upgrade?.x2),
    isDuper: index >= 24,
    isZuper: index >= 48,
    ...calcSuperbitBonus(characters, account, index)
  }));
  const snail = getSnailStats(snailLevel, snailEncouragement, superbitsUpg, account);
  const dna = gamingRaw?.[5];
  const unlockedMutations = gamingRaw?.[4];
  const evolutionLevel = gamingRaw?.[7];
  const mutations = getMutations();
  const mutationCost = (25 + (10 * (evolutionLevel + 1) + Math.pow(evolutionLevel + 1, 2))) * Math.pow(1.3, evolutionLevel);
  const voteBonus = (1 + getVoteBonus(account, 21) / 100);
  const lostDna = account?.accountOptions?.[OPT.gamingLostDna] ?? 0;
  const newMutationChance = getNewMutationChance(unlockedMutations, dna, voteBonus, lostDna);
  const mutationChanceBreakpoints = [100, 200, 300, 400, 500].map((bp) => ({
    value: bp,
    chance: getNewMutationChance(unlockedMutations, bp, voteBonus, lostDna)
  }));

  const ratKing = calcRatKing(gamingSproutRaw, researchRaw, account, superbitsUpg);
  const { palette, paletteFinalBonus, paletteLuck } = getPalette(account, ratKing, spelunkRaw, characters);
  const sproutGrowSeconds = calcSproutGrowSeconds(gamingRaw, gamingSproutRaw, characters, account, acornShop, palette);
  const fertilizerUpgrades = gamingRaw?.slice(1, gamingUpgrades?.length + 1)?.map((level: any, index: any) => {
    const bonus = calcFertilizerBonus(index, gamingRaw, sproutGrowSeconds, account);
    return {
      ...gamingUpgrades?.[index],
      level,
      bonus,
      description: gamingUpgrades?.[index]?.description.replace(/{/, String(bonus)),
      cost: calcFertilizerCost(index, gamingRaw, serverVars)
    }
  });

  return {
    palette,
    paletteFinalBonus,
    paletteLuck,
    bestNugget,
    bits,
    envelopes,
    ratTokens,
    snailLevel, snailEncouragement,
    snail,
    bogLogTimer,
    bogLogReady: bogLogTimer >= BOG_LOG_READY_SECONDS,
    squirrelMulti,
    elegantShellRank,
    fertilizerUpgrades,
    availableSprouts,
    availableDrops,
    sproutsCapacity: fertilizerUpgrades?.[2]?.bonus,
    sproutGrowSeconds,
    imports,
    lastShovelClicked,
    goldNuggets,
    lastAcornClicked,
    acorns,
    nuggetsBreakpoints,
    acornsBreakpoints,
    superbitsUpgrades: superbitsUpg,
    mutations,
    unlockedMutations,
    mutationCost,
    dna,
    newMutationChance,
    mutationChanceBreakpoints,
    logBook,
    poingHighscore,
    poingMulti,
    totalPlantsPicked,
    logGameBestRound,
    logGameMulti,
    selectedSlots: spelunkRaw?.[10]?.reduce((res: any, value: any) => value !== -1 ? res + 1 : res, 0),
    ratKingCrownsClaimed: researchRaw?.[11]?.length || 0,
    ratKing
  };
}

// game: GamingStatType LogGameMulti
export const getLogGameMulti = (bestRound: any) => Math.max(1, Math.pow(1.2, (bestRound ?? 1) - 1));

export const getTotalPaletteLevels = (palette: any) => palette?.reduce((sum: number, item: any) => sum + (item?.level || 0), 0) ?? 0;

export const countOwnedLogBooks = (logBook: any) => logBook?.reduce((sum: number, { unlocked }: any) => sum + (unlocked ? 1 : 0), 0);

export const getBitsMulti = (account: any, characters: any) => {
  // game: "SproutValueNonPlantMulti"
  const gummyOrbArtifactBonus = isArtifactAcquired(account?.sailing?.artifacts, 'Gummy_Orb')?.bonus ?? 0;
  const weatherbookArtifactBonus = isArtifactAcquired(account?.sailing?.artifacts, 'Weatherbook')?.bonus ?? 0;
  const accountOptionToggle = account?.accountOptions?.[411] ?? 0;
  const snailBonus = Math.pow(2, Math.max(0, Math.min(25, account?.gaming?.snailLevel))) * Math.pow(1.5,
    Math.max(0, Math.min(25, account?.gaming?.snailLevel - 25)));
  const acornBonus = 1 + (8 * account?.gaming?.squirrelMulti) / (250 + account?.gaming?.squirrelMulti);
  const elegantShellBonus = account?.gaming?.imports?.[3]?.bonus;
  const mealBonus = getMealsBonusByEffectOrStat(account, null, 'GamingBits');
  const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, 'GameBits');
  const vialBonus2 = getVialsBonusByStat(account?.alchemy?.vials, '7bits');
  const bittyLittlyTalentBonus = getHighestTalentAcrossCharacters(characters, 'BITTY_LITTY', getBestActiveCharacter(characters)) ?? 0;
  // game: getbonus2(1, 177, -1) * Lv0[15], the logged-in character's gaming level
  const gamingLevel = getLoggedInSkillLevel(characters, 'gaming');
  const winBonus = getWinnerBonus(account, '<x Gaming Bits');
  const lampBonus = getLampBonus({ holesObject: account?.hole?.holesObject, t: 1, i: 1, account });
  const emperorBonus = getEmperorBonus(account, 7);
  const skillMastery = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.gaming?.rank, 1) || 0;
  const bubbleBonus = getBubbleBonus(account, 'BIT_BY_BIT', false);
  const paletteBonus7 = getPaletteBonus(account, 7) ?? 0;
  const paletteBonus18 = getPaletteBonus(account, 18) ?? 0;
  const meritocracyBonus = getMeritocracyBonus(account, 1) ?? 0;
  const ownedLogBooks = account?.gaming?.logBook?.reduce((sum: any, { unlocked }: any) => sum + (unlocked ? 1 : 0), 0);
  const logBookBitBonus = Math.max(1, Math.pow(1.08, ownedLogBooks) + (bubbleBonus * ownedLogBooks) / 100);
  const crownsCount = account?.gaming?.ratKing?.crownsCount ?? account?.gaming?.ratKingCrownsClaimed ?? 0;
  const ratBitMulti = Math.max(1,
    Math.pow(1.13, crownsCount) + (100 * Math.min(10, crownsCount) + 50 * Math.max(0, crownsCount - 10)) / 100
  );
  const monumentBonus = getMonumentBonus({ holesObject: account?.hole?.holesObject, t: 0, i: 4 });
  const gridBonus = getResearchGridBonus(account, 87, 0);
  const companionBonus = isCompanionBonusActive(account, 53) ? account?.companions?.list?.at(53)?.bonus : 0;
  const cardBonus = getCardBonusByEffect(account?.cards, 'Gaming_Bit_Multi_(Passive)');
  const stickerBonus = getStickerBonus(account, 3);
  const vaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 68);
  const logGameMulti = getLogGameMulti(account?.accountOptions?.[OPT.logGameBestRound]);
  const value = (1 + 99 * accountOptionToggle)
    * (1 + gridBonus / 100)
    * (1 + gummyOrbArtifactBonus / 100)
    * Math.max(1, 1 + companionBonus)
    * (1 + vialBonus2 / 100)
    * (1 + weatherbookArtifactBonus / 100)
    * (1 + monumentBonus / 100)
    * (1 + (15 * skillMastery) / 100)
    * (1 + account?.msaTotalizer?.bit?.value / 100)
    * Math.max(1, snailBonus)
    * (1 + cardBonus / 100)
    * Math.max(1, acornBonus)
    * Math.max(1, account?.gaming?.bestNugget)
    * (1 + (account?.gaming?.elegantShellRank * elegantShellBonus) / 100)
    * Math.max(1, logBookBitBonus * logGameMulti * ratBitMulti)
    * (1 + (mealBonus + vialBonus) / 100)
    * (1 + (bittyLittlyTalentBonus * gamingLevel) / 100)
    * Math.max(1, Math.min(25, account?.gaming?.poingMulti))
    * (1 + (getAchievementStatus(account?.achievements, 296) + getAchievementStatus(account?.achievements, 307)) / 20)
    * (1 + winBonus / 100)
    * (1 + lampBonus / 100)
    * (1 + emperorBonus / 100)
    * (1 + paletteBonus7 / 100)
    * (1 + paletteBonus18 / 100)
    * (1 + meritocracyBonus / 100)
    * (1 + stickerBonus / 100)
    * (1 + vaultBonus / 100)
    * (1 + getSushiBonus(account, 29) / 100)
    * getOreMuncherMulti(account, 0, 4);

  const breakdown = createBreakdown('Bit multi', notateNumber(value), [
    multiplier('Bit Toggle', 1 + 99 * accountOptionToggle),
    multiplier('Research Grid', 1 + gridBonus / 100),
    multiplier('Gummy Orb Artifact', 1 + gummyOrbArtifactBonus / 100),
    multiplier(companionLineName(53), Math.max(1, 1 + companionBonus)),
    multiplier('Weatherbook Artifact', 1 + weatherbookArtifactBonus / 100),
    multiplier('Monument', 1 + monumentBonus / 100),
    multiplier('Skill Mastery', 1 + (15 * skillMastery) / 100),
    multiplier('MSA Totalizer', 1 + (account?.msaTotalizer?.bit?.value ?? 0) / 100),
    multiplier('Snail', Math.max(1, snailBonus)),
    multiplier('Card (Boomy Mine)', 1 + cardBonus / 100),
    multiplier('Acorn', Math.max(1, acornBonus)),
    multiplier('Best Nugget', Math.max(1, account?.gaming?.bestNugget ?? 1)),
    multiplier('Elegant Shell', 1 + ((account?.gaming?.elegantShellRank ?? 0) * elegantShellBonus) / 100),
    multiplier('Logbook', logBookBitBonus),
    multiplier('Log Game', logGameMulti),
    multiplier('Rat King', ratBitMulti),
    additiveGroup(NUMBERED_GROUP, [
      percent('Meals', mealBonus),
      percent('Ooz Ooblek (vial)', vialBonus)
    ]),
    multiplier('Rocky Boba (vial)', 1 + vialBonus2 / 100),
    multiplier('Bitty Litty Talent', 1 + (bittyLittlyTalentBonus * gamingLevel) / 100),
    multiplier('Poing Multi', Math.max(1, Math.min(25, account?.gaming?.poingMulti ?? 1))),
    multiplier('Achievements', 1 + (getAchievementStatus(account?.achievements, 296)
      + getAchievementStatus(account?.achievements, 307)) / 20),
    multiplier('Summoning', 1 + winBonus / 100),
    multiplier('Lamp', 1 + lampBonus / 100),
    multiplier('Emperor', 1 + emperorBonus / 100),
    multiplier('Palette 7', 1 + paletteBonus7 / 100),
    multiplier('Palette 18', 1 + paletteBonus18 / 100),
    multiplier('Meritocracy', 1 + meritocracyBonus / 100),
    multiplier('Sticker', 1 + stickerBonus / 100),
    multiplier('Vault Upgrade', 1 + vaultBonus / 100),
    multiplier('Sushi Station', 1 + getSushiBonus(account, 29) / 100),
    multiplier('Ore muncher', getOreMuncherMulti(account, 0, 4))
  ]);


  return {
    value,
    breakdown,
    expression: `(1 + gummyOrbArtifactBonus / 100)
  * (1 + 99 * accountOptionToggle)
  * (1 + weatherbookArtifactBonus / 100)
  * (1 + monumentBonus / 100)
  * (1 + (15 * skillMastery) / 100)
  * (1 + msaBitBonus / 100)
  * Math.max(1, snailBonus)
  * Math.max(1, acornBonus)
  * Math.max(1, bestNugget)
  * (1 + (account?.gaming?.elegantShellRank * elegantShellBonus) / 100)
  * Math.max(1, logBookBitBonus)
  * (1 + (mealBonus + vialBonus) / 100)
  * (1 + (bittyLittlyTalentBonus * gamingLevel) / 100)
  * (1 + paletteBonus7 / 100)
  * (1 + paletteBonus18 / 100)
  * (1 + meritocracyBonus / 100)
  * Math.max(1, Math.min(25, account?.gaming?.poingMulti))
  * (1 + (achievement1 + achievement1) / 20)
  * (1 + winBonus / 100) *
  (1 + lampBonus / 100) *
  (1 + emperorBonus / 100)`
  }
}

export const getNewMutationChance = (unlockedMutations: any, dna: any, voteBonus = 1, lostDna = 0) => {
  // The DNA spent on failed tries since the last new mutation
  const lostDnaBonus = 1 + 10 * Math.pow(Math.max(0, lostDna / (70 * Math.pow(1.7, unlockedMutations) + lostDna)), 2);
  return Math.floor(1e3 * (0 === unlockedMutations
    ? Math.min(0.8, (7 * dna) / (100 + dna) * voteBonus)
    : Math.min(0.99, ((42 * dna) / (100 + dna)) * Math.pow(0.31, unlockedMutations) * voteBonus * lostDnaBonus))) / 10
}

const getMutations = () => {
  const mutations = ['FunGi', 'Bonsai', 'Cactus', 'Blossom', 'Voraci', 'Berri Bush', 'EverGreen', 'Chemical']
  const plantsBonuses = randomList2?.[0];
  return mutations.map((mutation, index) => ({
    name: mutation,
    index,
    description: plantsBonuses?.[index]?.replace(/₣/g, 'bits')
  }))
}

// A wave superbit's line. Its total can be a fraction (1.12 or 0.3 per 10 waves), so it prints by the shared rule
const wavesInfo = (bonus: number, totalWaves: number) =>
  `Total Bonus: ${gameFill(bonus, 'Big')}% (${gameFill(totalWaves, 'Comma', { whole: true })} waves)`;

const calcSuperbitBonus = (characters: any, account: any, index: any) => {
  let bonus, totalBonus, additionalInfo;
  const totalWaves = account?.towers?.totalWaves ?? 0;
  if (index === 0) {
    bonus = account?.achievements?.filter(({ completed }: any) => completed)?.length ?? 0;
    totalBonus = Math.pow(1.03, bonus);
  }
  else if (index === 3 || index === 16) {
    bonus = Math.floor(totalWaves / 10);
    additionalInfo = wavesInfo(bonus, totalWaves);
  }
  else if (index === 11) {
    bonus = 1.12 * Math.floor(totalWaves / 10);
    additionalInfo = wavesInfo(bonus, totalWaves);
  }
  else if (index === 13) {
    bonus = Math.floor(totalWaves / 10) * 13;
    additionalInfo = wavesInfo(bonus, totalWaves);
  }
  else if (index === 7) {
    bonus = Math.floor(totalWaves / 10);
    additionalInfo = wavesInfo(bonus, totalWaves);
  }
  else if (index === 12) {
    // The game multiplies this superbit by Lv0[15] of the character you're logged in as, not by the
    // account's best gamer, so using the highest level made the library book timer run fast for
    // anyone whose last-played character wasn't their top gamer. getBestActiveCharacter recovers
    // that character from the newest PTimeAway stamp, which is also the only one whose skill levels
    // aren't frozen at the moment it was left.
    totalBonus = Math.floor(getLoggedInSkillLevel(characters, 'gaming'));
  }
  else if (index === 20) {
    bonus = Math.floor(totalWaves / 10) * 50;
    additionalInfo = wavesInfo(bonus, totalWaves);
  }
  else if (index === 27) {
    bonus = 2.5 * Math.max(0, Math.floor((totalWaves - 300) / 10));
    additionalInfo = wavesInfo(bonus, totalWaves);
  }
  else if (index === 24) {
    const discoveriesCount = account?.spelunking?.discoveriesCount ?? 0;
    totalBonus = Math.pow(1.01, discoveriesCount);
    additionalInfo = `${discoveriesCount} discoveries`
  }
  else if (index === 26) {
    const discoveriesCount = account?.spelunking?.discoveriesCount ?? 0;
    totalBonus = Math.pow(1.02, discoveriesCount);
    additionalInfo = `${discoveriesCount} discoveries`
  }
  else if (index === 28) {
    const snailLevel = account?.gaming?.snailLevel ?? 0;
    totalBonus = Math.round(20 * Math.max(0, snailLevel - 25));
    additionalInfo = `${snailLevel} snail level`
  }
  else if (index === 32) {
    const discoveriesCount = account?.spelunking?.discoveriesCount ?? 0;
    totalBonus = Math.pow(1.05, discoveriesCount);
    additionalInfo = `${discoveriesCount} discoveries`
  }
  else if (index === 38) {
    totalBonus = account?.gaming?.paletteFinalBonus;
  }
  // 42 (Bigger_Palette) is a flag. The game still replaces "{" with Lv0[17] (sneaking level), a
  // leftover with nothing to replace in its description, so it shows no value.
  else if (index === 44) {
    bonus = 0.3 * Math.max(0, Math.floor((totalWaves - 300) / 10));
    additionalInfo = wavesInfo(bonus, totalWaves);
  }
  else if (index === 45) {
    // game: PaletteLuck reads Lv0[15], the logged-in character's gaming level
    const gamingLevel = getLoggedInSkillLevel(characters, 'gaming');
    totalBonus = Math.round(Math.max(0, 3 * (gamingLevel - 200)));
    additionalInfo = `${gamingLevel} gaming level`
  }
  else if (index === 47) {
    // game: floor((Lv0[0] - 500) / 100), the logged-in character's class level
    const classLevel = getBestActiveCharacter(characters)?.level ?? getHighestLevelCharacter(characters);
    totalBonus = Math.floor(Math.max(0, 0.01 * (classLevel - 500)));
    additionalInfo = `${classLevel} level`
  }
  else if (index === 55) {
    // game: 1 + 0.02 * max(0, Lv0[16] - 300), the logged-in character's farming level
    const farmingLevel = getLoggedInSkillLevel(characters, 'farming');
    totalBonus = getMegacropSuperbitMulti(farmingLevel);
    additionalInfo = `${farmingLevel} farming level`
  }
  return { bonus: isNaN(bonus) ? 0 : bonus, totalBonus: isNaN(totalBonus) ? 0 : totalBonus, additionalInfo }
}

const getDropsAmount = (baseValue: any, fertilizerUpgrades: any) => {
  const importBonus = fertilizerUpgrades?.[0]?.level;
  return Math.floor(Math.pow(baseValue
    * (1 + importBonus / 100) / 3600, .75));

}

// The best roll a dig can land (1e-5, raised to -0.64): the panel's lowest roll is the max over this
const NUGGET_ROLL_RANGE = 1 / Math.pow(1e-5, 0.64);

const maxNuggetRoll = (importName: string | undefined, bonus: any, equinoxBonus: any, nbNuggetsSinceUpgrade: any) => {
  const metalDetector = 1 + (equinoxBonus ?? 0) * nbNuggetsSinceUpgrade / 100;
  const maxNuggetValue = bonus * NUGGET_ROLL_RANGE * metalDetector;
  return {
    maxNuggetValue,
    maxNuggetValueBreakdown: createBreakdown('Rolls', formatNum(maxNuggetValue ?? 0, 'whole'), [
      flat(importName || 'Dirty Shovel', bonus ?? 0),
      multiplier('Luckiest dig', NUGGET_ROLL_RANGE),
      multiplier(sourceName('Equinox', 'Metal_Detector'), metalDetector)
    ])
  };
}

const calcResourcePerTime = (type: any, squirrelLevel: any) => {
  const bpObject = [1, 2, 3, 4, 5, 6].reduce(({ breakpoints, lastClicked }: any, _, index) => {
    let time = (Math.floor(lastClicked) * 3600) + ((lastClicked % 1) * 60 * 100);
    let amount = type === 'nugget' ? calcGoldNuggets(time) : calcAcorns(time, squirrelLevel);
    if (breakpoints.length === 0) {
      return { breakpoints: [...breakpoints, { time, amount }], lastClicked: lastClicked + .1 }
    }
    while (amount <= breakpoints?.[index - 1]?.amount && lastClicked % 1 !== 0) {
      amount = type === 'nugget' ? calcGoldNuggets(time) : calcAcorns(time, squirrelLevel);
      if (amount <= breakpoints?.[index - 1]?.amount) {
        lastClicked += 0.1;
        time = (Math.floor(lastClicked) * 3600) + ((lastClicked % 1) * 60 * 100);
      }
    }
    return { breakpoints: [...breakpoints, { time, amount }], lastClicked };
  }, { breakpoints: [] as any[], lastClicked: 1 });
  return (bpObject as any)?.breakpoints;
}

export const calcGoldNuggets = (lastClick: any) => {
  return Math.floor(Math.pow(lastClick / 3600, 0.44));
}

export const calcAcorns = (lastClick: any, squirrelLevel: any) => {
  return Math.floor(Math.pow(lastClick * (1 + squirrelLevel / 100) / 3600, .85));
}

const calcSprinklerSave = (goldenSprinkler: any) => {
  return 1 === goldenSprinkler ? 0.3 : 2 === goldenSprinkler ? 0.43 : 3 === goldenSprinkler
    ? 0.53
    : 4 === goldenSprinkler ? 0.6 : 0;
}

const calcImportBonus = (index: any, minorBonus: any, gamingImportsValues: any) => {
  const value = gamingImportsValues?.[index]?.[0];
  let fixedMinorBonus = minorBonus;
  if (index === 1) {
    const result = Math.floor(10 * (1 + Math.pow((60 * value) / (250 + value), 1.7))) / 10;
    return { description: fixedMinorBonus.replace(/{/, result), result };
  }
  if (index === 2) {
    const result = Math.round(5 * (value))
    return { description: fixedMinorBonus.replace(/{/, result), result };
  }
  if (index === 5) {
    const result = Math.floor(((60 * value) / (100 + (value))) * 10) / 10;
    return { description: fixedMinorBonus.replace(/{/, result), result };
  }
  return { description: fixedMinorBonus.replace(/{/, Math.round(value)), value: Math.round(value) };
}

const calcImportCost = (index: any, gamingImportsValues: any) => {
  return (gamingImports?.[index]?.x1 *
    Math.pow(10, gamingImports?.[index]?.x2)) / 4 * Math.pow(1.4, gamingImportsValues?.[index]?.[0]);
}

const calcFertilizerBonus = (index: any, gamingRaw: any, sproutGrowSeconds: number, account: any) => {
  if (index === 0) {
    const baseValue = gamingRaw?.[1];
    return gameFill((1 + 4 * baseValue) * Math.pow(1.065, baseValue), 'Bits');
  }
  else if (index === 1) {
    const time = sproutGrowSeconds / 60;
    // game: 60 < x reads Hr, 1 < x reads Min, anything else Sec (the fertilizer panel)
    if (time > 60) return `${gameFill(time / 60, 'Small')} Hr`;
    if (time > 1) return `${gameFill(time, 'Small')} Min`;
    return `${gameFill(60 * time, 'Small')} Sec`;
  }
  else if (index === 2) {
    const baseValue = gamingRaw?.[3];
    const maxSprouts = account?.gemShopPurchases?.find((value: any, index: any) => index === 133) ?? 0;
    return gameFill(Math.round(Math.min(24, 3 + baseValue + (maxSprouts))), 'Big', { whole: true });
  }
}

// Sprout Speed: seconds per growth cycle, SproutGrowthTime * (1 / SproutGrowthCHANCE(-1)).
// OptionsListAccount[411] is the gaming toggle that makes sprouts grow 100x slower for 100x bits.
const calcSproutGrowSeconds = (gamingRaw: any, gamingSproutRaw: any, characters: any, account: any, acornShop: any, palette: any) => {
  const toggle = Number(account?.accountOptions?.[411]) || 0;
  const godBonus = getAccountMinorDivinityBonus(account, characters, GOD_INDEX.Purrmep);
  const growTime = 5e3 * (1 + 99 * toggle) / ((1 + (2 * (gamingRaw?.[2] ?? 0)) / 100)
    * (1 + (palette?.[8]?.bonus ?? 0) / 100)
    * (1 + (palette?.[11]?.bonus ?? 0) / 100)
    * (1 + ((acornShop?.[1]?.bonus ?? 0) + godBonus) / 100)
    * (1 + (3 + Math.round(gamingSproutRaw?.[29]?.[0] ?? 0) / 100) * (gamingSproutRaw?.[29]?.[1] ?? 0)));
  const cropEvoMulti = Math.max(1, account?.farming?.cropDepot?.gamingEvo?.value ?? 0);
  const growChance = Math.min(1, calcSproutGrowChance(gamingRaw) * cropEvoMulti);
  return growTime / growChance;
}

const calcSproutGrowChance = (gamingRaw: any) => {
  const baseValue = gamingRaw?.[7];
  return .13 + (.11 * baseValue) / (150 + baseValue);
}

const calcFertilizerCost = (index: any, gamingRaw: any, serverVars: any) => {
  if (index === 0) {
    const baseValue = gamingRaw?.[1];
    const baseMath = 1 + (3 * baseValue + Math.pow(baseValue, 2));
    const moreMath = Math.min(1.25, Math.max(1.13, 1 + serverVars?.GamingFertCostExpA / 1e3));
    const finalMath = moreMath + Math.max(0, Math.min(0.15, (0.18 * (baseValue - 50)) / ((baseValue) + 100)));
    return baseMath * Math.pow(finalMath, baseValue);
  }
  if (index === 1) {
    const baseValue = gamingRaw?.[2];
    const baseMath = 2 + (5 * baseValue + Math.pow(baseValue, 2));
    return baseMath * Math.pow(1.22, baseValue);
  }
  if (index === 2) {
    const baseValue = gamingRaw?.[3];
    if (11 > baseValue) {
      const baseMath = 25 * (baseValue + 1) + Math.pow((baseValue) + 1, 3);
      return baseMath * Math.pow(5 + 3.7 * baseValue, baseValue);
    }
    return 9999 * Math.pow(10, 39 + 2 * baseValue);
  }
}

const calcAcornShop = (gamingSproutRaw: any, account: any) => {
  const bonusTexts = ['All plants give x{ bits', 'All plants grow {% faster', 'Boosts Palette Luck by +{%']
  const [, , firstValue, secondValue] = gamingSproutRaw?.[27];
  return [firstValue, secondValue, account?.accountOptions?.[OPT.acornShopPaletteLevel] ?? 0].map((value, index) => {
    const bonus = index === 0 ? 1 + (8 * value) / (250 + (value)) : index === 1
      ? Math.pow(3 * (value), 0.8)
      : index === 2 ? Math.pow(value, 0.8) : 0;
    const cost = index === 2
      ? 4 + value + 3 * Math.max(0, value - 5)
      : 1 + value + 2 * Math.max(0, value - 5);
    return {
      level: value ?? 0,
      cost,
      description: bonusTexts?.[index].replace(/{/, formatGame(bonus, 'GamingStatType.AcornShopBonus')),
      bonus
    }
  });
}

// Superbit 55 (Mo_Stickers_Mo_Bonusers): +2% megacrop chance per farming level over 300
const MEGACROP_CHANCE_PER_FARMING_LEVEL = 0.02;
const MEGACROP_FARMING_LEVEL_THRESHOLD = 300;
export const getMegacropSuperbitMulti = (farmingLevel: number) =>
  1 + MEGACROP_CHANCE_PER_FARMING_LEVEL * Math.max(0, farmingLevel - MEGACROP_FARMING_LEVEL_THRESHOLD);

export const isSuperbitUnlocked = (account: any, superbitName: any) => {
  return account?.gaming?.superbitsUpgrades?.find(({ name, unlocked }: any) => name === superbitName && unlocked)
}

const calcRatKing = (gamingSproutRaw: any, researchRaw: any, account: any, superbitsUpg: any) => {
  const kingRatUnlocked = account?.research?.kingRatUnlocked ?? 0;
  const ratShopRaw = kingRatUnlocked ? (gamingSproutRaw?.[33] ?? []) : [];
  const [ratBaseBonus, currencyUpgLv, crownOddsUpgLv, bitMultiUpgLv] = ratShopRaw;
  const crownsCount = researchRaw?.[11]?.length ?? 0;

  const isUnlocked = (name: any) => superbitsUpg?.find(({ name: n, unlocked }: any) => n === name && unlocked);
  const superbit50 = isUnlocked('A_Kings_Ransom') ? 1 : 0;
  const superbit60 = isUnlocked('Royal_Flora') ? 1 : 0;

  const ratShopBonus0 = 5 * (currencyUpgLv ?? 0);  // +% currency gain
  const ratShopBonus1 = 3 * (crownOddsUpgLv ?? 0); // +% crown odds flat
  const ratShopBonus2 = 2 * (bitMultiUpgLv ?? 0);  // +% to crown chance

  const ratBitMulti = Math.max(1,
    Math.pow(1.13, crownsCount) + (100 * Math.min(10, crownsCount) + 50 * Math.max(0, crownsCount - 10)) / 100
  );

  const arcadeBonusCrown = getArcadeBonus(account?.arcade?.shop, 'New_Crown_Chance')?.bonus ?? 0;
  // game raises 1.5 to the box's growth level when it rolls; the King Rat screen uses level 0
  const ratCrownOdds = Math.min(1,
    0.05
    * (1 + 0.5 * superbit60)
    * (1 + (ratShopBonus2 + (ratBaseBonus ?? 0) + arcadeBonusCrown) / 100)
    * (1 + getSushiBonus(account, 31) / 100)
    * (1 + getJellyBonus(account, 42) / 100)
  );
  // King Rat screen's "1 in N": 1.111 per crown stands in for the second roll, which must land a new crown
  const ratCrownOneIn = (1 / ratCrownOdds) * Math.pow(1.111, crownsCount);
  const ratCrownOneInBreakdown = createBreakdown('Crown chance', `1 in ${formatGame(ratCrownOneIn, 'GamingStatType.RatCrownOdds')}`, [
    multiplier('Crowns owned', Math.pow(1.111, crownsCount)),
    productGroup('Chance per box', [
      flat('Base chance', 0.05, { formatted: '5%' }),
      multiplier(sourceName('Superbit', (superbitsUpgrades as any)?.[60]?.name), 1 + 0.5 * superbit60),
      additiveGroup(NUMBERED_GROUP, [
        percent('King Rat Shop (Extra crowns)', ratShopBonus2),
        percent('King Rat of Olde', ratBaseBonus ?? 0),
        percent(sourceName('Arcade', 'New_Crown_Chance'), arcadeBonusCrown)
      ]),
      multiplier(sourceName('Sushi', (researchData as any)?.[30]?.[31]), 1 + getSushiBonus(account, 31) / 100),
      multiplier(sourceName('Jelly Operator', (researchData as any)?.[45]?.[42]), 1 + getJellyBonus(account, 42) / 100)
    ], { unit: 'flat', max: 1, formatted: `${formatNum(100 * ratCrownOdds)}%` })
  ], { combine: 'divide' });

  // game: "GamingStatType:RatCurrencyGain" reads Magenta (palette 36) since 2.3.564, palette 34 before
  const magentaBonus = getPaletteBonus(account, 36) ?? 0;
  const gridBonus108 = getResearchGridBonus(account, 108, 0);
  const ratCurrencyGain = kingRatUnlocked === 0 ? 0
    : (1 + 0.5 * superbit50)
      * (1 + (magentaBonus + gridBonus108) / 100)
      * (1 + crownsCount / 100)
      * (1 + ratShopBonus0 / 100);

  const shopUpgrades = [
    { name: 'Extra tokens', level: currencyUpgLv ?? 0, bonus: ratShopBonus0, cost: calcRatShopCost(0, ratShopRaw) },
    { name: 'Palette multi', level: crownOddsUpgLv ?? 0, bonus: ratShopBonus1, cost: calcRatShopCost(1, ratShopRaw) },
    { name: 'Extra crowns', level: bitMultiUpgLv ?? 0, bonus: ratShopBonus2, cost: calcRatShopCost(2, ratShopRaw) },
  ];

  return { crownsCount, kingRatUnlocked: !!kingRatUnlocked, ratBitMulti, ratCurrencyGain, ratCrownOdds, ratCrownOneIn, ratCrownOneInBreakdown, shopUpgrades };
};

const calcRatShopCost = (t: any, ratShopRaw: any) => {
  const level = ratShopRaw?.[t + 1] ?? 0;
  return 2 * (Math.pow(1.15, level) + level);
};

export const calcSnailSuccessChance = (snailLevel: number, encouragement: number, holeBonus = 0) => {
  if (snailLevel > 24) {
    return Math.min(1, (1 - 0.6 * Math.pow(snailLevel - 24, 0.16))
      * (1 + holeBonus / 100)
      * (1 + (50 * encouragement) / (3 + encouragement) / 100));
  }
  return Math.min(1, (1 - 0.1 * Math.pow(snailLevel, 0.71))
    * (1 + holeBonus / 100)
    * (1 + (110 * encouragement) / (25 + encouragement) / 100));
};

const calcSnailResetChance = (snailLevel: number, encouragement: number) => {
  if (snailLevel > 24) {
    return Math.max(0, (Math.pow(snailLevel - 24, 0.19) - 0.9)
      / (1 + (60 * encouragement) / (3 + encouragement) / 100));
  }
  return Math.max(0, (Math.pow(snailLevel + 1, 0.07) - 1)
    / (1 + (300 * encouragement) / (100 + encouragement) / 100));
};

const getSnailStats = (snailLevel: number, encouragement: number, superbitsUpg: any[], account: any) => {
  const isUnlocked = (name: string) => superbitsUpg?.some((upgrade: any) => upgrade?.name === name && upgrade?.unlocked);
  const level = snailLevel ?? 0;
  const enc = encouragement ?? 0;
  const holeBonus = getSchematicBonus({ holesObject: account?.hole?.holesObject, t: 53, i: 0 }) ?? 0;
  const maxLevel = Math.round(10 * (isUnlocked('Snail_Genesis') ? 1 : 0)
    + 5 * (isUnlocked('Snail_Omega') ? 1 : 0) + 10 * (isUnlocked('Snail_Zenith') ? 1 : 0) + 25);
  const successChance = calcSnailSuccessChance(level, enc, holeBonus);
  const resetChance = calcSnailResetChance(level, enc);
  return { maxLevel, holeBonus, successChance, resetChance };
};

export const calculateSnailEncouragementForSuccessChance = (snailLevel: any, desiredSuccessChance: any, holeBonus = 0) => {
  const epsilon = 1; // Set epsilon to 1 to work with whole numbers
  let low = 0;
  let high = 1000; // Adjust the upper bound based on your specific scenario.

  const calculateSuccessChance = (encouragement: any) => calcSnailSuccessChance(snailLevel, encouragement, holeBonus);

  while (high - low > epsilon) {
    const mid = Math.floor((low + high) / 2); // Use Math.floor to ensure whole numbers
    const midValue = calculateSuccessChance(mid);

    if (midValue < desiredSuccessChance) {
      low = mid + 1; // Increment low by 1 to ensure progress
    }
    else {
      high = mid;
    }
  }
  return low; // Return low as a whole number
}

// Neighbouring hexes per palette slot, mirrors the game's AdjacentHex{i} code blocks.
// A locked colour is only rollable (and only shows its unlock chance) when it borders an owned one.
const paletteAdjacency = [
  [1, 7, 8], [0, 2, 8, 9], [1, 3, 9, 10], [2, 4, 10, 11], [3, 5, 11, 12], [4, 6, 12, 13], [5, 13, 14],
  [0, 8, 15], [0, 1, 7, 9, 15, 16], [1, 2, 8, 10, 16, 17], [2, 3, 9, 11, 17, 18], [3, 4, 10, 12, 18, 19],
  [4, 5, 11, 13, 19, 20], [5, 6, 12, 14, 20, 21], [6, 13, 21],
  [7, 8, 16, 22, 23], [8, 9, 15, 17, 23, 24], [9, 10, 16, 18, 24, 25], [10, 11, 17, 19, 25, 26],
  [11, 12, 18, 20, 26, 27], [12, 13, 19, 21, 27, 28], [13, 14, 20, 28, 29],
  [15, 23, 30], [15, 16, 22, 24, 30, 31], [16, 17, 23, 25, 31, 32], [17, 18, 24, 26, 32, 33],
  [18, 19, 25, 27, 33, 34], [19, 20, 26, 28, 34, 35], [20, 21, 27, 29, 35, 36], [21, 28, 36],
  [22, 23, 31], [23, 24, 30, 32], [24, 25, 31, 33], [25, 26, 32, 34], [26, 27, 33, 35], [27, 28, 34, 36], [28, 29, 35]
];

// game: "GamingStatType:PaletteBonus"
const getPalette = (account: any, ratKing: any, spelunkRaw: any, characters: any) => {
  const palette = [];
  let sum = 0;
  const selectedSlots = spelunkRaw?.[10];
  // Calculate sum first (needed for paletteLuck)
  for (let i = 0; i < 37; i++) {
    sum += spelunkRaw?.[9]?.[i] ?? 0;
  }

  // Superbits that double specific palette indices: sb → index
  const superbitDoubleMap = { 49: 25, 51: 13, 52: 31, 54: 18, 58: 3, 61: 12 };
  const superbit59 = isSuperbitUnlocked(account, superbitsUpgrades?.[59]?.name) ? 1 : 0;
  const legendBonus10 = getLegendTalentBonus(account, 10);
  const spelunkingBossDefeated = account?.spelunking?.loreBosses?.[8]?.defeated ? 1 : 0;
  const paletteGlobalMulti = (1 + legendBonus10 / 100) * (1 + 0.5 * spelunkingBossDefeated);

  // Build palette items and calculate level up chance in the same loop
  for (let i = 0; i < 37; i++) {
    const spelunkValue = spelunkRaw?.[9]?.[i];
    const paletteMultiplier = gamingPalette?.[i]?.x4;
    const paletteType = gamingPalette?.[i]?.x5;
    const active = selectedSlots?.includes(i) ?? false;
    let bonus;
    if (paletteType === 1) {
      bonus = (spelunkValue / (spelunkValue + 25)) * paletteMultiplier;
    }
    else {
      bonus = spelunkValue * paletteMultiplier;
    }

    // Apply superbit doubling for specific palette indices
    const doublingSuperbitIndex = Object.entries(superbitDoubleMap).find(([, paletteIdx]) => paletteIdx === i)?.[0];
    if (doublingSuperbitIndex && isSuperbitUnlocked(account, superbitsUpgrades?.[Number(doublingSuperbitIndex)]?.name)) {
      bonus *= (2 + 0.5 * superbit59);
    }

    // Menagerie black stars, Spelunk[49][i] (0-2): x2 for one, x4 for two
    const blackStars = Number(spelunkRaw?.[49]?.[i]) || 0;
    const getBlackStarMulti = (stars: number) => Math.max(1, 1 + (stars + Math.floor(stars / 2)));
    const blackStarMulti = getBlackStarMulti(blackStars);

    // Apply global multipliers (legend talent + black stars + lore boss)
    const unstarredBonus = bonus * paletteGlobalMulti;
    bonus = unstarredBonus * blackStarMulti;

    const formatDescription = (value: number) => {
      const template = gamingPalette?.[i]?.description || '';
      if (!template) return template;
      return template
        .replace(/\{/g, gameFill(value, 'Comma'))
        .replace(/#/g, '' + (Math.floor(100 * value) / 100))
        .replace(/\}/g, gameFill(1 + value / 100, 'MultiplierInfo'));
    };
    const description = formatDescription(bonus);
    // game: "CanWeDoubleBlackstar" is always 1, so any colour takes up to 2 stars
    const blackStarPreviews = unstarredBonus > 0
      ? [1, 2].filter((stars) => stars > blackStars).map((stars) => ({
        stars,
        description: formatDescription(unstarredBonus * getBlackStarMulti(stars))
      })).filter((preview, index, previews) => preview.description !== (previews[index - 1]?.description ?? description))
      : [];

    palette.push({
      ...gamingPalette?.[i],
      index: i,
      level: spelunkValue,
      bonus,
      blackStars,
      blackStarMulti,
      blackStarPreviews,
      description,
      active
    });
  }

  // The game keeps the level sum raw here, the legend talent multiplier only applies per colour
  const finalBonus = Math.round(sum);
  const paletteLuck = getPaletteLuck(sum, ratKing, { ...account, gaming: { ...account?.gaming, palette } }, characters);
  palette.push(finalBonus);

  const unlockableSlots = new Set<number>();
  for (let i = 0; i < 37; i++) {
    if ((spelunkRaw?.[9]?.[i] ?? 0) > 0) {
      for (const neighbour of paletteAdjacency[i]) {
        unlockableSlots.add(neighbour);
      }
    }
  }

  for (let i = 0; i < 37; i++) {
    const spelunkValue = spelunkRaw?.[9]?.[i];

    // Calculate level up chance
    const baseValue = gamingPalette?.[i]?.x6;
    const multiplier = Math.max(1.2, (gamingPalette?.[i]?.x7 ?? 1.25) - 0.05);
    let levelUpChance;
    if (baseValue && spelunkValue >= 0) {
      levelUpChance = paletteLuck?.value * (1 / (baseValue * Math.pow(multiplier, spelunkValue)));
    }
    if (spelunkValue >= 1) {
      (palette[i] as any).chance = levelUpChance;
    }
    else if (unlockableSlots.has(i)) {
      (palette[i] as any).chance = paletteLuck?.value
        * (1 / gamingPalette?.[i]?.x8);
    }
    else {
      (palette[i] as any).chance = undefined;
    }
  }

  return {
    palette,
    paletteFinalBonus: finalBonus,
    paletteLuck
  };
}

export const getPaletteBonus = (account: any, index: any) => {
  return account?.gaming?.palette?.[index]?.bonus ?? 0;
}

// game: "PaletteLuck"
export const getPaletteLuck = (paletteFinalBonus: any, ratKing: any, account: any, characters: any) => {
  const superbit42Unlocked = isSuperbitUnlocked(account, 'Bigger_Palette') ? 1 : 0;
  const meritocracyBonus = getMeritocracyBonus(account, 8) ?? 0;
  const paletteBonus3 = getPaletteBonus(account, 3) ?? 0;
  const loreEpiBonus = getLoreBossBonus(account, 5) ?? 0;
  const superbit38Unlocked = isSuperbitUnlocked(account, 'Colourful_Luck') ? 1 : 0;
  // The game reads Lv0[15], the logged-in character's gaming level, not the account's best gamer
  const gamingLevel = getLoggedInSkillLevel(characters, 'gaming');
  const superbit45Unlocked = isSuperbitUnlocked(account, 'Gamer_Luck') ? 1 : 0;
  const snailLevel = account?.gaming?.snailLevel ?? 0;
  const superbit28Unlocked = isSuperbitUnlocked(account, 'Lucky_Snail') ? 1 : 0;
  const acornShopBonus2 = account?.gaming?.imports?.[2]?.acornShop?.[2]?.bonus ?? 0;
  const exoticBonus44 = getExoticMarketBonus(account, 44) ?? 0;
  const jadeEmporiumBonus = isJadeBonusUnlocked(account, 'Palette_Slot') ? 1 : 0;
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Palette_Luck')?.bonus ?? 0;
  const gridBonus = getResearchGridBonus(account, 107, 2);
  const superbit65Unlocked = isSuperbitUnlocked(account, 'Artistic_Gamer') ? 1 : 0;
  const ratKingBonus = ratKing?.shopUpgrades?.[1]?.bonus ?? 0;
  const spelunkBossDefeated = account?.spelunking?.loreBosses?.[8]?.defeated ? 1 : 0;
  const sushiBonus = getSushiBonus(account, 42);

  const colourfulLuckContent = 4 * gamingLevel * spelunkBossDefeated + paletteFinalBonus + loreEpiBonus;

  const value = (1 + superbit42Unlocked)
    * (1 + meritocracyBonus / 100)
    * (1 + ratKingBonus / 100)
    * (1 + 0.3 * superbit65Unlocked)
    * (1 + (paletteBonus3
      + (colourfulLuckContent * superbit38Unlocked
        + (Math.max(0, 3 * (gamingLevel - 200) * superbit45Unlocked)
          + (20 * Math.max(0, snailLevel - 25) * superbit28Unlocked
            + (acornShopBonus2 + exoticBonus44
              + (100 * jadeEmporiumBonus + arcadeBonus + gridBonus)))))) / 100)
    * (1 + sushiBonus / 100);

  return {
    value,
    breakdown: createBreakdown('Palette Luck', notateNumber(value, 'MultiplierInfo'), [
      multiplier('Bigger Palette', 1 + superbit42Unlocked),
      multiplier('Meritocracy', 1 + meritocracyBonus / 100),
      multiplier('Rat King', 1 + ratKingBonus / 100),
      multiplier('Artistic Gamer', 1 + 0.3 * superbit65Unlocked),
      multiplier('Sushi Station', 1 + sushiBonus / 100),
      additiveGroup(NUMBERED_GROUP, [
        percent('Palette', paletteBonus3),
        percent('Colourful Luck', colourfulLuckContent * superbit38Unlocked),
        percent('Gamer Luck', Math.max(0, 3 * (gamingLevel - 200) * superbit45Unlocked)),
        percent('Lucky Snail', 20 * Math.max(0, snailLevel - 25) * superbit28Unlocked),
        percent('Acorn Shop', acornShopBonus2),
        percent('Exotic shop', exoticBonus44),
        percent('Jade Emporium', 100 * jadeEmporiumBonus),
        percent('Arcade', arcadeBonus),
        percent('Research grid', gridBonus)
      ])
    ])
  }
}