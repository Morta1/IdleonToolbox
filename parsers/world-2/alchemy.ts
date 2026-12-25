import { cleanUnderscore, titleCaseName, commaOrBig, createArrayOfArrays, growth, notateNumber, round, tryToParse } from '@utility/helpers';
import { cauldrons, gameTables, p2w, sigils, vials } from '@website-data';
import { liveEntries } from '@parsers/catalog';
import { isArtifactAcquired } from '@parsers/world-5/sailing';
import { getSaltLickBonus } from '@parsers/world-3/saltLick';
import { getMealsBonusByEffectOrStat } from '@parsers/world-4/cooking';
import { getJewelBonus, getLabBonus } from '@parsers/world-4/lab';
import { getClamWorkBonus } from '@parsers/world-7/clamWork';
import { getEventShopBonus, getStatCurveValue, isBundlePurchased, isCompanionBonusActive, isMasteryBonusUnlocked } from '@parsers/misc';
import { GOD_INDEX, isMajorDivinityActive } from '@parsers/world-5/divinity';
import { getStampNode, getStampsBonusByEffect, getStampsBonusByStat } from '@parsers/world-1/stamps';
import { getGuildBonusBonus } from '@parsers/guild';
import { getPostOfficeBonus } from '@parsers/world-3/postoffice';
import { getStarSignBonus } from '@parsers/starSigns';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { isRiftBonusUnlocked } from '@parsers/world-4/rift';
import { getUpgradeVaultBonus } from '@parsers/misc/upgradeVault';
import { getPrismaMulti } from '@parsers/class-specific/tesseract';
import {
  getAllTalentAddedLevels,
  getBaseTalentBonus,
  getBestActiveCharacter,
  getHighestTalentAcrossCharacters,
  getTalentBonus,
  mainStatMap, ownTalentLine
} from '@parsers/talents';
import { getMeritocracyBonus, getVoteBonus } from '@parsers/world-2/voteBallot';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getZenithBonus } from '@parsers/world-1/statues';
import { getSpelunkingBonus, isEtherealBonusUnlocked } from '@parsers/world-7/spelunking';
import { getMineheadBonusQTY } from '@parsers/world-7/minehead';
import { getAchievementStatus } from '@parsers/achievements';
import { getWinnerBonus } from '@parsers/world-6/summoning';
import { isJadeBonusUnlocked } from '@parsers/world-6/sneaking';
import { getPaletteBonus } from '@parsers/world-5/gaming';
import { getSushiBonus } from '@parsers/world-7/sushiStation';
import {
  NUMBERED_GROUP,
  additiveGroup,
  createBreakdown,
  evaluateBreakdownNode,
  flat,
  info,
  multiplier,
  percent,
  productGroup,
  sumGroup
} from '@parsers/breakdown';
import { saveField } from '@parsers/saveField';
import { OPT } from '@parsers/accountOptions';

export const MAX_VIAL_LEVEL = 13;
// One row per cauldron / liquid, in save order: the slug the catalog and the rest of the app key by,
// the name the game's own p2w screen draws (N.js "POWER_CAULDRON" / "WATER_DROPS"), the chart color,
// the bubble image letter, the CauldronBubbles prefix, and the vial stat behind its brew speed. Every mapping
// below is derived from these.
export const CAULDRON_INFO = [
  { name: 'power', displayName: 'Power', color: '#ff9000', imageLetter: 'O', bubblePrefix: '_', brewVialStat: 'OrangeBrew' },
  { name: 'quicc', displayName: 'Quicc', color: '#76ef5a', imageLetter: 'G', bubblePrefix: 'a', brewVialStat: 'GreenBrew' },
  { name: 'high-iq', displayName: 'High-IQ', color: '#f1a2fc', imageLetter: 'P', bubblePrefix: 'b', brewVialStat: 'PurpleBrew' },
  { name: 'kazam', displayName: 'Kazam', color: '#f6f031', imageLetter: 'Y', bubblePrefix: 'c', brewVialStat: 'YellowBrew' }
];
export const LIQUID_INFO = [
  { name: 'water drops', displayName: 'Water Drops' },
  { name: 'liquid n2', displayName: 'Liquid N2' },
  { name: 'trench h2o', displayName: 'Trench H2O' },
  { name: 'toxic mercury', displayName: 'Toxic Hg' }
];
const byIndex = (list: any[], key: string) => Object.fromEntries(list.map((entry, index) => [index, entry[key]]));
export const cauldronColors: Record<string, any> = byIndex(CAULDRON_INFO, 'color');
export const cauldronsIndexMapping: Record<string, any> = byIndex(CAULDRON_INFO, 'name');
export const liquidsIndex: Record<string, any> = byIndex(LIQUID_INFO, 'name');
const cauldronsTextMapping: Record<string, any> = byIndex(CAULDRON_INFO, 'imageLetter');
const bigBubblesIndices: Record<string, any> = Object.fromEntries(CAULDRON_INFO.map(({ bubblePrefix, name }) => [bubblePrefix, name]));
export const CAULDRONS_MAX_LEVELS = {
  brewing: 170,
  liquidsRegen: 100,
  liquidsCapacity: 80,
  cauldronsSpeed: 150,
  cauldronsNewBubble: 125,
  cauldronsBoostReq: 100,
  vialsAttempts: 15,
  vialsRng: 45
}

export const getAlchemy = (idleonData: any, serializedCharactersData: any, account: any) => {
  const alchemyRaw = createArrayOfArrays(idleonData?.CauldronInfo);
  const cauldronJobs1Raw = tryToParse(idleonData?.CauldronJobs1);
  const cauldronsInfo = getCauldronStats(idleonData);
  if (alchemyRaw?.[8] && alchemyRaw?.[8]?.length === 0) {
    alchemyRaw[8] = cauldronsInfo?.slice(0, 16) ?? [];
  }
  return parseAlchemy(idleonData, alchemyRaw, cauldronJobs1Raw, cauldronsInfo, serializedCharactersData, account);
};

export const parseAlchemy = (idleonData: any, alchemyRaw: any, cauldronJobs1Raw: any, cauldronsInfo: any, serializedCharactersData: any, account: any) => {
  const alchemyActivity = cauldronJobs1Raw?.map((playerAlchActivity: any, index: any) => ({
    activity: playerAlchActivity,
    index
  })) ?? [];
  const p2w = getPay2Win(idleonData, alchemyActivity, serializedCharactersData);
  const bubbles = getBubbles(alchemyRaw);
  const cauldrons = getCauldrons(alchemyRaw?.[5], cauldronsInfo?.slice(0, 16) ?? [], p2w, alchemyRaw, alchemyActivity);
  const vials = getVials(alchemyRaw?.[4]);

  const totalBubbleLevelsTill100 = alchemyRaw?.slice(0, 4)?.flat()?.reduce((sum: any, level: any) => sum + Math.min(100, level), 0);
  const prismaFragments = account?.accountOptions?.[OPT.prismaFragments];
  const prismaBubbles = account?.accountOptions?.[OPT.prismaBubbles];
  return {
    p2w,
    bubbles,
    bubblesFlat: Object.values(bubbles).flat(),
    vials,
    cauldrons,
    cauldronsInfo,
    multiplierArray: alchemyRaw?.[10],
    liquids: alchemyRaw?.[6],
    activities: alchemyActivity,
    totalBubbleLevelsTill100,
    prismaFragments,
    prismaBubbles
  };
};

export const isPrismaBubble = (account: any, bubbleIndex: any) => {
  return -1 !== (account?.alchemy?.prismaBubbles || '')?.indexOf(bubbleIndex + ',')
}

// game: CauldronStats("CauldronCosts"), the bubbleCost table. `discounts` are the factors the game multiplies a cost by,
// each already floored as the game floors it. A liquid takes none, the Bits bubbles only the Bargain Tag and S-M-R-T
// ones and are never clamped or rounded; every other material takes all five, then is clamped to [1, max] and rounded.
export const getBubbleUpgradeCost = ({ rawName, bubbleIndex, level, baseCost, discounts = {} }: {
  rawName: string; bubbleIndex: number; level: number; baseCost: number;
  discounts?: { cauldronBubble?: number; cauldronLevel?: number; vialAndBubble?: number; bargainTag?: number; smrt?: number };
}) => {
  const table = gameTables.bubbleCost;
  if (/^Liquid\d$/.test(rawName)) return baseCost + Math.floor(level / table.liquidStep);
  const { cauldronBubble = 1, cauldronLevel = 1, vialAndBubble = 1, bargainTag = 1, smrt = 1 } = discounts;
  if (rawName === 'Bits') return baseCost * Math.pow(table.bitsRate, level) * bargainTag * smrt;
  const [rate, decay, offset] = bubbleIndex > table.highAboveIndex
    ? [table.highRate, table.highDecay, table.highOffset]
    : [table.lowRate, table.lowDecay, table.lowOffset];
  const cost = baseCost * Math.pow(rate - (decay * level) / (offset + level), level)
    * cauldronBubble * cauldronLevel * vialAndBubble * bargainTag * smrt;
  return Math.round(Math.min(table.max, Math.max(1, cost)));
}

export const getLiquidCauldrons = (account: any) => {
  const liquidCauldrons = account?.alchemy?.cauldronsInfo?.slice(18) ?? [];
  return LIQUID_INFO.map((_, index: any) => {
    const [decantCapProgress, decantCapLevel] = liquidCauldrons?.[index * 4] ?? [];
    const [decantRateProgress, decantRateLevel] = liquidCauldrons?.[(index * 4) + 1] ?? [];
    const decantCapLevelValue = decantCapLevel ?? 0;
    const decantRateLevelValue = decantRateLevel ?? 0;
    const [decantCapReq, decantRateReq] = [getCauldronBrewReq(decantCapLevelValue + 1),
    getCauldronBrewReq(decantRateLevelValue + 1)]
    const brewBonus = getCauldronBoostBonus(index + 4, LIQUID_CAP_BOOST, decantCapLevelValue); // CauldStatDN1
    const bleachLiquidCauldron = account?.gemShopPurchases?.find((value: any, index: any) => index === 106) ?? 0;
    const saltLickBonus = getSaltLickBonus(account?.saltLick, 5);
    let bleachLiquidBonus = 0;
    if (bleachLiquidCauldron > index) {
      bleachLiquidBonus = .5 + saltLickBonus / 100;
    }
    if (account?.accountOptions?.[OPT.dragonicCauldrons] > index) {
      if (bleachLiquidBonus === 0) {
        bleachLiquidBonus = 1;
      }
      else {
        bleachLiquidBonus = saltLickBonus / 100 + 2
      }
    }
    const bubbleBonus = getBubbleBonus(account, 'DA_DAILY_DRIP', false);
    const vialBonus = getVialsBonusByEffect(account?.alchemy?.vials, null, `Liquid${index + 1}Cap`)
    const spelunkerObolMulti = getLabBonus(account?.lab?.labBonuses, 8); // gem multi
    const blackDiamondRhinestone = getJewelBonus(account?.lab?.jewels, 16, spelunkerObolMulti);
    const mealBonus = getMealsBonusByEffectOrStat(account, null, `Liquid${index === 0 || index === 1
      ? '12'
      : '34'}`, blackDiamondRhinestone);
    // game: 5 * RiftStuff("RiftSkillBonus,4", 1), alchemy's second mastery tier (+5% all liquid cap at 200)
    const skillMasteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.alchemy?.rank, 1);
    const viaductOfGods = getLabBonus(account?.lab?.labBonuses, 6);
    const p2wBonus = account?.alchemy?.p2w?.liquids?.[index]?.capacity?.savedLevel ?? 0;
    const stampBonus = getStampsBonusByEffect(account, 'Cap_for_all_Liquids_in_Alchemy');
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Cap_for_all_Liquids')?.bonus

    const firstMath = bubbleBonus * Math.max(Math.pow((account?.totalSkillsLevels?.alchemy?.level ?? 0) / 25, 0.3), 0);
    const secondMath = bleachLiquidBonus + (mealBonus + 5 * skillMasteryBonus) / 100;
    const thirdMath = viaductOfGods * (10 + (brewBonus + (vialBonus + (p2wBonus + (firstMath + (stampBonus + Math.ceil(arcadeBonus)))))))
    const maxLiquid = Math.ceil((1 + secondMath) * thirdMath);

    return {
      isDragonic: account?.accountOptions?.[OPT.dragonicCauldrons] > index,
      maxLiquid,
      maxLiquidBreakdown: createBreakdown(`${LIQUID_INFO[index]?.displayName} capacity`, maxLiquid, [
        sumGroup('Base capacity', [
          flat('Base', 10),
          flat('Cauldron cap', brewBonus),
          flat('Vial', vialBonus),
          flat('Pay 2 Win capacity', p2wBonus),
          flat('Da Daily Drip (Bubble)', firstMath),
          getStampNode(account, { effect: 'Cap_for_all_Liquids_in_Alchemy' }, stampBonus, undefined, 'flat'),
          flat('Arcade', Math.ceil(arcadeBonus))
        ]),
        productGroup(NUMBERED_GROUP, [
          multiplier('Viaduct of the Gods (Lab)', viaductOfGods),
          additiveGroup(NUMBERED_GROUP, [
            percent('Bleach / Dragonic', 100 * bleachLiquidBonus),
            percent('Meal', mealBonus),
            percent('Skill mastery', 5 * skillMasteryBonus)
          ])
        ])
      ], { round: 'ceil' }),
      decantCap: {
        level: decantCapLevelValue,
        progress: decantCapProgress ?? 0,
        req: decantCapReq,
        bonus: brewBonus
      },
      decantRate: {
        level: decantRateLevelValue,
        progress: decantRateProgress ?? 0,
        req: decantRateReq,
        bonus: getCauldronBoostBonus(index + 4, LIQUID_RATE_BOOST, decantRateLevelValue)
      }
    }
  });
}

const getCauldronBrewReq = (level: any) => {
  return Math.floor(1.6 + Math.pow(1.25 * level, 1.8));
}

// game: the liquid jar's decant button moves one whole unit of liquid at a time into Cap or Rate. How many levels the
// liquid in the jar pays for, on top of the progress already made.
export const getDecantLevels = ({ level = 0, progress = 0 }: { level?: number; progress?: number } = {}, liquid = 0) => {
  let left = progress + Math.floor(liquid);
  let levels = 0;
  while (left >= getCauldronBrewReq(level + levels + 1)) {
    left -= getCauldronBrewReq(level + levels + 1);
    levels++;
  }
  return levels;
}

// game: CauldronStats("CauldronLvsBrewBonus", cauldron, boost). A brewing cauldron (0-3): Speed +5% brew rate a
// level, Luck a 1 + 5% a level new bubble multi, Cost a bubble cost cut that decays toward 90%, Extra +2% a level
// chance for a double level. A liquid's (4-7): Cap (2) +1 capacity a level, Rate (3) +2% regen a level.
export const getCauldronBoostBonus = (cauldronIndex: number, boostIndex: number, level: number) => {
  const lvl = Number(level) || 0;
  if (cauldronIndex < 4) {
    if (boostIndex === 0) return Math.round(5 * lvl);
    if (boostIndex === 1) return Math.round(10 * (1 + 0.05 * lvl)) / 10;
    if (boostIndex === 2) return Math.round(10 * growth('decay', lvl, 90, 100, false)) / 10;
    return Math.round(2 * lvl);
  }
  return boostIndex === 2 ? Math.round(lvl) : Math.round(2 * lvl);
}
const LIQUID_CAP_BOOST = 2;
const LIQUID_RATE_BOOST = 3;

const getPay2Win = (idleonData: any, alchemyActivity: any, serializedCharactersData: any) => {
  // game: CauldronJobs[0][liquid + 4], the job a character brews a liquid at (ResearchSpeed)
  const liquidMapping = { 0: 4, 1: 5, 2: 6, 3: 7 };
  const playersInLiquids = alchemyActivity.filter(({ activity }: any, index: any) => activity < 100 && activity >= 4 && activity !== -1 && index < serializedCharactersData?.length);
  const p2w: any = {};
  const [cauldrons = [], liquids = [], vials, player, , remainingAttempts = []] = saveField(idleonData, 'CauldronP2W') || idleonData?.CauldronP2W || [];
  p2w.cauldrons = CAULDRON_INFO.map((cauldron: any, index: any) => {
    const [speed = 0, newBubble = 0, boostReq = 0] = cauldrons.slice(index * 3, index * 3 + 3);
    return {
      name: cauldron.name,
      speed: {
        cost: getP2wCauldronCost('cauldron', 0, speed),
        costToMax: getCostToMax('cauldron', 0, speed, CAULDRONS_MAX_LEVELS.cauldronsSpeed),
        level: speed
      },
      newBubble: {
        cost: getP2wCauldronCost('cauldron', 1, newBubble),
        costToMax: getCostToMax('cauldron', 1, newBubble, CAULDRONS_MAX_LEVELS.cauldronsNewBubble),
        level: newBubble
      },
      boostReq: {
        cost: getP2wCauldronCost('cauldron', 2, boostReq),
        costToMax: getCostToMax('cauldron', 2, boostReq, CAULDRONS_MAX_LEVELS.cauldronsBoostReq),
        level: boostReq
      }
    };
  });
  p2w.liquids = LIQUID_INFO.map((liquid: any, index: any) => {
    const [regen = 0, capacity = 0] = liquids.slice(index * 2, index * 2 + 2);
    return {
      name: liquid.name,
      regen: getLiquidUpgrade(0, regen, CAULDRONS_MAX_LEVELS.liquidsRegen),
      capacity: getLiquidUpgrade(1, capacity, CAULDRONS_MAX_LEVELS.liquidsCapacity),
      players: playersInLiquids?.filter(({ activity }: any) => activity === (liquidMapping as Record<string, any>)?.[index])
    };
  });

  p2w.vials = { attempts: vials?.[0] || 0, rng: vials?.[1] || 0 };
  p2w.player = {
    speedLv: player?.[0] || 0,
    speed: getPlayerP2wUpgrades(player?.[0] || 0, 3, 0),
    extraExpLv: player?.[1] || 0,
    extraExp: getPlayerP2wUpgrades(player?.[1] || 0, 3, 1)
  };
  p2w.sigils = getSigils(idleonData, alchemyActivity, serializedCharactersData);
  p2w.totalEtherealSigils = p2w?.sigils?.filter((sigil: any) => sigil?.unlocked === 3 || sigil?.unlocked === 4)?.length || 0;
  p2w.totalEclecticSigils = p2w?.sigils?.filter((sigil: any) => sigil?.unlocked === 4)?.length || 0;
  p2w.vialsAttempts = {
    current: remainingAttempts[0],
    max: Math.round(3 + (vials?.[0] ?? 0))
  };
  return p2w;
}

export const getPlayerP2wUpgrades = (level: any, p2wIndex: any, bonusIndex: any) => {
  const [x1, x2, func] = p2w[p2wIndex][bonusIndex];
  return growth(func, level, x1, x2);
}

// -1 is the save's mark for a liquid not found yet: it reads level 0 and has no price, while the game's cap still adds
// the -1 (cauldronp2wbonuses), so the capacity keeps it as savedLevel
const getLiquidUpgrade = (index: number, level: number, maxLevel: number) => (level < 0
  ? { cost: null, costToMax: null, level: 0, savedLevel: level }
  : {
    cost: getP2wCauldronCost('liquid', index, level),
    costToMax: getCostToMax('liquid', index, level, maxLevel),
    level,
    savedLevel: level
  });

const getCostToMax = (type: any, index: any, level: any, maxLevel: any) => {
  let total = 0;
  for (let i = level; i < maxLevel; i++) {
    total += getP2wCauldronCost(type, index, i);
  }
  return total
}


const getP2wCauldronCost = (type: any, index: any, level: any) => {
  if (type === 'liquid') {
    return index === 0
      ? Math.round(2500 * Math.pow(1.19 - (0.135 * level) / (100 + level), level))
      : Math.round(3500 * Math.pow(1.2 - (0.13 * level) / (100 + level), level))
  }
  else if (type === 'cauldron') {
    return (index === 0
      ? Math.round(2500 * Math.pow(1.15 - (0.117 * level) / (100 + level), level))
      : index === 1
        ? Math.round(3200 * Math.pow(1.18 - (0.145 * level) / (100 + level), level))
        : Math.round(3750 * Math.pow(1.2 - (0.14 * level) / (100 + level), level)))
  }
  return 0;
}

const getBubbles = (bubblesRaw: any) => {
  // The panel's "$" that is words. The five that are numbers keep theirs for getBubbleDollarFills: they read a character.
  const etc = {
    0: { 7: 'Pickaxes_and_Fishing_Rods.' },
    1: { 6: 'Catching_Nets_and_Traps.' },
    2: { 6: 'Hatchets_and_Worship_Skulls.' }
  };
  return CAULDRON_INFO.reduce((res: any, { name: category }, cauldronIndex) => {
    const catalogEntries = (cauldrons as Record<string, any>)[category];
    const bubbleList = liveEntries<any>(catalogEntries).map(({ entry: bubbleDetails, index: bubbleIndex }) => {
      const rawLevel = bubblesRaw?.[cauldronIndex]?.[bubbleIndex];
      const level = rawLevel != null ? parseInt(rawLevel) || 0 : 0;
      return {
        level,
        index: bubbleIndex,
        rawName: `aUpgrades${cauldronsTextMapping[cauldronIndex]}${bubbleIndex}`,
        ...bubbleDetails,
        desc: bubbleDetails?.desc?.replace('$', (etc as Record<string, any>)?.[cauldronIndex]?.[bubbleIndex] ?? '$')
      };
    });
    return { ...res, [category]: bubbleList };
  }, {});
};

export const getEquippedBubbles = (idleonData: any, bubbles: any, serializedCharactersData: any) => {
  const equippedBubblesRaw = tryToParse(idleonData?.CauldronBubbles) || idleonData?.CauldronBubbles;
  return equippedBubblesRaw
    ?.filter((_: any, index: any) => index < serializedCharactersData?.length)
    ?.map((charBubbles: any) => {
      return charBubbles?.reduce((res: any, bubbleIndStr: any) => {
        const cauldronIndex = bigBubblesIndices[bubbleIndStr[0]];
        const bubbleIndex = cauldronIndex ? bubbleIndStr?.substring(1) : null;
        return [...res, (bubbleIndex ? bubbles?.[cauldronIndex]?.[bubbleIndex] : {})];
      }, []);
    })
    .filter((arr: any) => arr.length);
};

export const getActiveBubbleBonus = (equippedBubbles: any, bubbleName: any, account: any) => {
  const hasCompanionBonus = isCompanionBonusActive(account, 4);
  if (hasCompanionBonus) {
    return getBubbleBonus(account, bubbleName, false)
  }
  const bubble = equippedBubbles?.find((equipped: any) => equipped?.bubbleName === bubbleName);
  if (!bubble && !hasCompanionBonus) return 0;
  // The DNSM writer prices every bubble through CauldronStats("BubbleBonus"), which multiplies
  // Math.max(1, PrismaBonusMult) into prisma'd bubbles - equipped ACTIVE bubbles included.
  const prismaMultiplier = isPrismaBubble(account, bubble?.bubbleIndex)
    ? Math.max(1, getPrismaMulti(account)?.value ?? 1)
    : 1;
  return prismaMultiplier * (growth(bubble?.func, bubble?.level, bubble?.x1, bubble?.x2, false) ?? 0);
};

// Warriors Rule / Archer or Bust / Mage is Best: the class bubble of each class cauldron
const CLASS_MULTI_BUBBLE_INDEX = 1;
// Multorange / Premigreen / Severapurple: never scaled by the class bubble
const CAULDRON_MULTI_BUBBLE_INDEX = 16;
const CLASS_MULTI_INDEX_LIMIT = 30;
const CLASS_MULTI_CAULDRONS = new Set(['power', 'quicc', 'high-iq']);
const CLASS_MULTI_EXCLUDED_STAT_TAGS = ['passz', 'ACTIVE', 'AllCharz'];
// Carpenter: its description says "Not affected by 'Warriors Rule'"
const CLASS_MULTI_EXCLUDED_STAT = 'Construction';

// game: TalentCalc(-2) applies the class bubble only to these. It fills AlchBubbles in index order,
// so index 0 is priced before the class bubble at index 1 exists and never gets it.
const isClassMultiplied = (bubble: any) => {
  const { cauldron, index, stat = '' } = bubble ?? {};
  return CLASS_MULTI_CAULDRONS.has(cauldron)
    && index > CLASS_MULTI_BUBBLE_INDEX
    && index !== CAULDRON_MULTI_BUBBLE_INDEX
    && index < CLASS_MULTI_INDEX_LIMIT
    && stat !== CLASS_MULTI_EXCLUDED_STAT
    && !CLASS_MULTI_EXCLUDED_STAT_TAGS.some((tag) => stat.includes(tag));
};

// game: TalentCalc(-2) writes AlchBubbles only for a bubble with 0 < level: one not found yet gives nothing, though some
// curves start above 0 (bigBase at x1, decayMulti at 1)
export const getBubbleCurve = ({ func, level, x1, x2 }: any): number => (level > 0
  ? growth(func, level, x1, x2, false) ?? 0
  : 0);

// game: "BubbleBonus" plus the TalentCalc(-2) multipliers. shouldMultiply = the character is of the
// cauldron's class; the class bubble only lands on the bubbles that qualify for it.
// cauldron: look the bubble up in that cauldron only, for names several cauldrons share (ESSENCE_BOOST)
// Breakdown line name for a bubble key: 'REELY_SMART' -> 'Reely Smart bubble'
export const bubbleLineName = (bubbleName: string) => `${titleCaseName(cleanUnderscore(bubbleName))} bubble`;

export const getBubbleBonus = (account: any, bubbleName: any, shouldRound?: any, shouldMultiply?: any, cauldron?: string) => {
  const candidates = cauldron ? account?.alchemy?.bubbles?.[cauldron] : account?.alchemy?.bubblesFlat;
  const targetBubble = candidates?.find(
    ({ bubbleName: name }: any) => name === bubbleName
  );
  if (targetBubble === -1) return 0;

  // Calculate base bubble value (unrounded - the game never rounds intermediate growth values). The game reads a multi
  // through Math.max(1, AlchBubbles.x), so one not found yet stays the 1 its callers multiply by
  const baseBubbleValue = targetBubble?.func === 'decayMulti'
    ? growth(targetBubble?.func, targetBubble?.level, targetBubble?.x1, targetBubble?.x2, false)
    : getBubbleCurve(targetBubble ?? {});

  // Apply prisma multiplier to base bubble
  const basePrismaMultiplier = isPrismaBubble(account, targetBubble?.bubbleIndex)
    ? getPrismaMulti(account)?.value
    : 1;

  let primaryMultiplier = 1;
  if (shouldMultiply && isClassMultiplied(targetBubble)) {
    const primaryMultiBubble = account?.alchemy?.bubbles[targetBubble?.cauldron][CLASS_MULTI_BUBBLE_INDEX];
    if (primaryMultiBubble) {
      const primaryBubbleValue = growth(
        primaryMultiBubble?.func,
        primaryMultiBubble?.level,
        primaryMultiBubble?.x1,
        primaryMultiBubble?.x2,
        false
      );
      const primaryPrismaMultiplier = isPrismaBubble(account, primaryMultiBubble?.bubbleIndex)
        ? getPrismaMulti(account)?.value
        : 1;
      primaryMultiplier = primaryBubbleValue * primaryPrismaMultiplier;
    }
  }

  // Calculate secondary multiplier from bubble at index 16 (for specific bubble indexes only)
  const secondaryMultiplierIndexes = {
    quicc: new Set([0, 6, 9, 12, 14]),
    power: new Set([0, 2, 4, 7, 14]),
    'high-iq': new Set([0, 2, 6, 12, 14])
  };

  let secondaryMultiplier = 1;
  const qualifiesForSecondaryMultiplier = (secondaryMultiplierIndexes as Record<string, any>)[targetBubble?.cauldron]?.has(targetBubble?.index);

  if (qualifiesForSecondaryMultiplier) {
    const secondaryBubble = account?.alchemy?.bubbles[targetBubble?.cauldron][CAULDRON_MULTI_BUBBLE_INDEX];
    if (secondaryBubble) {
      const secondaryBubbleValue = growth(
        secondaryBubble?.func,
        secondaryBubble?.level,
        secondaryBubble?.x1,
        secondaryBubble?.x2,
        false
      );
      const secondaryPrismaMultiplier = isPrismaBubble(account, secondaryBubble?.bubbleIndex)
        ? getPrismaMulti(account)?.value
        : 1;
      secondaryMultiplier = secondaryBubbleValue * secondaryPrismaMultiplier;
    }
  }

  // Return final calculated bonus - rounding only applies to the combined result
  const result = baseBubbleValue * basePrismaMultiplier * primaryMultiplier * secondaryMultiplier;
  return shouldRound ? round(result) : result;
};

export const isNamedVial = (entry: any): boolean => !!entry?.name;

const getVials = (vialsRaw: any) => {
  return liveEntries<any>(Object.values(vials))
    .filter(({ entry }) => isNamedVial(entry))
    .map(({ entry, index }) => ({
      ...entry,
      level: parseInt(vialsRaw?.[index]) || 0
    }));
};

export const getVialsBonusByEffect = (vials: any, effectName: any, statName?: any) => {
  return vials?.reduce((sum: any, vial: any) => {
    const { func, level, x1, x2, desc, stat, multiplier = 1 } = vial;
    if (effectName && !desc.includes(effectName)) return sum;
    if (statName && !stat.includes(statName)) return sum;
    return sum + (growth(func, level, x1, x2, false) ?? 0) * multiplier;
  }, 0) ?? 0;
};

export const getVialsBonusByStat = (vials: any, statName: any) => {
  return vials?.reduce((sum: any, vial: any) => {
    const { func, level, x1, x2, multiplier = 1, stat } = vial;
    if (statName !== stat) return sum;
    return sum + (growth(func, level, x1, x2, false) ?? 0) * multiplier;
  }, 0) ?? 0;
};

export const applyVialsMulti = (vials: any, multiplier: any) => {
  return vials?.map((vial: any) => ({ ...vial, multiplier }));
};

export const getVialMultiplier = (account: any) => {
  const myFirstChemistrySet = getLabBonus(account?.lab?.labBonuses, 10); // vial multi
  const upgradeVaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 42);
  const meritocracyBonus = getMeritocracyBonus(account, 20) ?? 0;
  let vialMastery = 0;
  if (isRiftBonusUnlocked(account?.rift, 'Vial_Mastery')) {
    const maxedVials = account?.alchemy?.vials?.filter(({ level }: any) => level >= MAX_VIAL_LEVEL);
    vialMastery = 2 * maxedVials?.length;
    vialMastery = isNaN(vialMastery) ? 0 : vialMastery;
  }
  const value = myFirstChemistrySet * (1 + (vialMastery + upgradeVaultBonus) / 100) * (1 + meritocracyBonus / 100);

  return {
    value,
    breakdown: createBreakdown('Vial bonus', `${(value || 1).toFixed(3)}x`, [
      multiplier('My First Chemistry Set (Lab)', myFirstChemistrySet),
      additiveGroup(NUMBERED_GROUP, [
        percent('Vial Mastery (Rift)', vialMastery),
        percent('Upgrade Vault', upgradeVaultBonus)
      ]),
      multiplier('Meritocracy (Vote Ballot)', 1 + meritocracyBonus / 100)
    ])
  };
}

export const updateVials = (accountData: any) => {
  const { value } = getVialMultiplier(accountData);
  return applyVialsMulti(accountData.alchemy.vials, value);
}

const getCauldrons = (cauldronsProgress: any, cauldronsRaw: any, p2w: any, alchemyRaw: any, alchemyActivity: any) => {
  const playersInCauldrons = alchemyActivity.filter(({ activity }: any) => activity < 100 && activity !== -1);
  // The raw stats come in chunks of 4 per cauldron, so each cauldron starts at index * 4.
  const cauldronsLevelsMapping: Record<number, string> = Object.fromEntries(CAULDRON_INFO.map(({ name }, index) => [index * 4, name]));
  let cauldronsObject: any = {};
  const chunk = 4;
  for (const key of Object.keys(cauldronsLevelsMapping)) {
    const i = Number(key);
    const [speed, luck, cost, extra] = cauldronsRaw.slice(i, i + chunk);
    const cauldronsAsObject = { speed, luck, cost, extra };
    const players = playersInCauldrons.filter(({ activity }: any) => activity === i / 4);
    const unlockedBubbles = getUnlockedBubbleCount(alchemyRaw?.[i / 4]);
    const progress = cauldronsProgress?.[i / 4] ?? 0;
    const req = getMaxCauldron(unlockedBubbles);
    cauldronsObject[cauldronsLevelsMapping[i]] = {
      progress,
      req,
      attempts: Math.floor(progress / req),
      unlockedBubbles,
      players
    };
    Object.entries(cauldronsAsObject).forEach(([name, stats]: any, boostIndex) => {
      const [progress = 0, level = 0] = stats ?? [];
      cauldronsObject[cauldronsLevelsMapping[i]] = {
        ...cauldronsObject[cauldronsLevelsMapping[i]],
        boosts: {
          ...cauldronsObject[cauldronsLevelsMapping[i]].boosts,
          [name]: {
            progress,
            level: parseInt(level),
            bonus: getCauldronBoostBonus(i / 4, boostIndex, parseInt(level)),
            req: getCauldronBonus(0, 2, p2w.cauldrons[i / 4]?.boostReq?.level, parseInt(level))
          }
        }
      }
    })
  }
  return cauldronsObject;
}


// The game counts only the unbroken run of unlocked bubbles from the first one (NumBubblesUnlocked).
// game: "NumBubblesUnlocked"
const getUnlockedBubbleCount = (bubbleLevels: any[] = []) => {
  const firstLocked = bubbleLevels.findIndex((level) => !Number(level));
  return firstLocked === -1 ? bubbleLevels.length : firstLocked;
}

// Brew needed per new bubble attempt (MaxCauldronQTY)
// game: "MaxCauldronQTY"
export const getMaxCauldron = (unlockedBubbles: number) => {
  if (unlockedBubbles < 5) return [0.01, 0.15, 0.75, 5, 20][unlockedBubbles];
  const offset = unlockedBubbles - 3;
  return 1 + Math.pow(3 * offset, 2.2) * Math.pow(1.3, offset);
}

// PctChanceNewBubble before the per-cauldron multipliers, in percent
// game: "PctChanceNewBubble"
export const getBaseNewBubbleChance = (unlockedBubbles: number) => {
  return 139 * Math.pow(0.73, unlockedBubbles + 1) / Math.max(0.1 * unlockedBubbles + 1, 1);
}

// Average number of bubbles the stored brew yields if every attempt is rolled. Each new bubble raises the
// brew per attempt and lowers the chance, so the attempts can't just be multiplied by today's chance.
// The game has no cap on the count, bubbles past the last real one are still rolled for.
const MAX_EXPECTED_BUBBLES = 1000;
export const getExpectedNewBubbles = (brew: number, unlockedBubbles: number, multi: number) => {
  let remaining = brew;
  let unlocked = unlockedBubbles;
  let expected = 0;
  while (expected < MAX_EXPECTED_BUBBLES) {
    const req = getMaxCauldron(unlocked);
    const chance = Math.min(getBaseNewBubbleChance(unlocked) * multi / 100, 1);
    const attempts = Math.floor(remaining / req);
    if (attempts <= 0 || chance <= 0) break;
    const attemptsPerBubble = 1 / chance;
    if (attempts < attemptsPerBubble) {
      expected += attempts * chance;
      break;
    }
    expected += 1;
    remaining -= attemptsPerBubble * req;
    unlocked += 1;
  }
  return expected;
}

// Bubble Breakthrough is read off the character doing the brewing (GetTalentNumber, selected preset
// only), so show the best one the account has.
const getBestBubbleBreakthrough = (characters: any) => {
  return (characters ?? []).reduce((best: any, character: any) => {
    const talent = character?.flatTalents?.find(({ talentId }: any) => talentId === 492);
    if (!talent?.baseLevel) return best;
    const level = talent.baseLevel + getAllTalentAddedLevels(talent.talentId, character, character, false);
    const value = growth(talent.funcY, level, talent.y1, talent.y2, false) ?? 0;
    return value > best.value ? { value, characterName: character?.name } : best;
  }, { value: 0, characterName: null });
}

// OptionsListAccount[32] holds one 0/1 digit per cauldron
const IVORY_CAULDRON_MULTI = 1.5;
const isIvoryCauldron = (account: any, cauldronIndex: number) =>
  `${account?.accountOptions?.[OPT.ivoryCauldrons] ?? ''}`.charAt(cauldronIndex) === '1';

export const applyNewBubbleChances = (account: any, characters: any) => {
  const bubbleBreakthrough = getBestBubbleBreakthrough(characters);
  return Object.fromEntries(Object.entries(account?.alchemy?.cauldrons ?? {}).map(([name, cauldron]: any) => {
    const index = CAULDRON_INFO.findIndex((info) => info.name === name);
    const luckLevel = cauldron?.boosts?.luck?.level ?? 0;
    const luck = getCauldronBoostBonus(index, 1, luckLevel);
    const [x1, x2, func] = p2w[0][1];
    const p2wLevel = account?.alchemy?.p2w?.cauldrons?.[index]?.newBubble?.level ?? 0;
    const p2wBonus = Math.max(growth(func, p2wLevel, x1, x2, false), 1);
    const talentMulti = 1 + bubbleBreakthrough.value / 100;
    const ivory = isIvoryCauldron(account, index) ? IVORY_CAULDRON_MULTI : 1;
    const multi = luck * p2wBonus * talentMulti * ivory;
    const base = getBaseNewBubbleChance(cauldron?.unlockedBubbles ?? 0);
    return [name, {
      ...cauldron,
      newBubble: {
        chance: base * multi,
        multi,
        expectedBubbles: getExpectedNewBubbles(cauldron?.progress ?? 0, cauldron?.unlockedBubbles ?? 0, multi),
        talentCharacter: bubbleBreakthrough.characterName,
        breakdown: [
          { name: 'Base', value: base },
          { name: 'Luck brew', value: luck },
          { name: 'P2W', value: p2wBonus },
          { name: 'Bubble Breakthrough', value: talentMulti },
          { name: 'Ivory cauldron', value: ivory }
        ]
      }
    }];
  }));
}

// game: CauldronStats("ResearchSpeed") / ("SpecificSpdBonuses")
const ALCHEMY_LEVEL_POWER = 0.8;
const WISDOM_CURVE_DIVISOR = 0.6;
const GUILD_TOWN_PRODUCTION_INDEX = 5;
const MAFIOSO_COMPANION_INDEX = 46;
const PLAYER_P2W_INDEX = 3;
const PLAYER_P2W_SPEED = 0;
const CAULDRON_P2W_INDEX = 0;
const CAULDRON_P2W_SPEED = 0;

// game: cauldronp2wbonuses("CauldronBonus"), unrounded and never below 0
const getCauldronP2wBonus = (p2wIndex: number, bonusIndex: number, level: number) => {
  const [x1, x2, func] = p2w[p2wIndex][bonusIndex];
  return Math.max(0, growth(func, level, x1, x2, false) ?? 0);
}

// The brew rate a character adds to any cauldron it stands in, per hour. The logged-in character uses its
// live WIS, Busy Brewin' with added levels and the town production speed; every other one its saved WIS
// and raw Busy Brewin' level, with no town production speed. The stamp, guild, bubble, post office and
// companion terms are account-wide (the bubble's class multi and the box follow the logged-in character).
export const getCharacterBrewSpeed = (character: any, account: any, characters: any) => {
  const loggedIn = getBestActiveCharacter(characters) ?? character;
  const isLoggedIn = loggedIn?.name === character?.name;
  const alchemyLevel = character?.skillsInfo?.alchemy?.level ?? 0;
  const base = Math.round(Math.pow(alchemyLevel, ALCHEMY_LEVEL_POWER));

  const stampBonus = getStampsBonusByStat(account, 'AlchSpd');
  const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, GUILD_TOWN_PRODUCTION_INDEX);
  const bubbleBonus = getBubbleBonus(account, 'BREWSTACHIO', false, mainStatMap?.[loggedIn?.class] === 'wisdom');
  const postOfficeBonus = getPostOfficeBonus(loggedIn?.postOffice, 'Potion_Package', 0);

  const p2wSpeed = getCauldronP2wBonus(PLAYER_P2W_INDEX, PLAYER_P2W_SPEED, account?.alchemy?.p2w?.player?.speedLv ?? 0);
  const wisdomMulti = 1 + getStatCurveValue(character?.stats?.wisdom ?? 0) / WISDOM_CURVE_DIVISOR;
  const busyBrewin = isLoggedIn
    ? getTalentBonus(character?.flatTalents, 'BUSY_BREWIN\'')
    : getBaseTalentBonus(character?.flatTalents, 'BUSY_BREWIN\'');
  const brokenTime = isLoggedIn ? getTalentBonus(character?.flatTalents, 'BROKEN_TIME') : 0;
  const starSign = isLoggedIn ? getStarSignBonus(character, account, 'Speed_in_Town') : 0;
  const characterSpeed = p2wSpeed * alchemyLevel * wisdomMulti * (1 + (busyBrewin + brokenTime + starSign) / 100);

  const companionBonus = isCompanionBonusActive(account, MAFIOSO_COMPANION_INDEX)
    ? account?.companions?.list?.at(MAFIOSO_COMPANION_INDEX)?.bonus ?? 0
    : 0;

  const value = base
    * (1 + (stampBonus + guildBonus + bubbleBonus + postOfficeBonus) / 100)
    * (1 + characterSpeed / 100)
    * (1 + companionBonus / 100);

  return {
    value,
    breakdown: createBreakdown(`${cleanUnderscore(character?.name ?? '')} brew speed`, value, [
      flat('Base', base, { note: `Alchemy level ${alchemyLevel}` }),
      additiveGroup(NUMBERED_GROUP, [
        getStampNode(account, { stat: 'AlchSpd' }, stampBonus),
        percent('Guild', guildBonus),
        percent('Brewstachio (Bubble)', bubbleBonus),
        percent('Potion Package (Post Office)', postOfficeBonus)
      ]),
      additiveGroup(NUMBERED_GROUP, [
        productGroup('Alchemy speed', [
          flat('Pay 2 Win alchemy speed', p2wSpeed),
          flat('Alchemy level', alchemyLevel),
          multiplier('Wisdom', wisdomMulti),
          additiveGroup(NUMBERED_GROUP, [
            ownTalentLine(character, "BUSY_BREWIN'", percent('Busy Brewin\' (Talent)', busyBrewin)),
            ownTalentLine(character, 'BROKEN_TIME', percent('Broken Time (Talent)', brokenTime)),
            percent('Star signs', starSign)
          ])
        ], { unit: 'percent' })
      ]),
      multiplier('Mafioso (Companion)', 1 + companionBonus / 100)
    ])
  };
}

// game: CauldronStats("SpecificSpdBonuses", cauldron)
export const getCauldronBrewMulti = (account: any, cauldronIndex: number) => {
  const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, CAULDRON_INFO[cauldronIndex]?.brewVialStat) ?? 0;
  const p2wLevel = account?.alchemy?.p2w?.cauldrons?.[cauldronIndex]?.speed?.level ?? 0;
  const p2wBonus = getCauldronP2wBonus(CAULDRON_P2W_INDEX, CAULDRON_P2W_SPEED, p2wLevel);
  const ivory = isIvoryCauldron(account, cauldronIndex) ? IVORY_CAULDRON_MULTI : 1;
  const speedLevel = account?.alchemy?.cauldrons?.[CAULDRON_INFO[cauldronIndex]?.name]?.boosts?.speed?.level ?? 0;
  const speedBoost = getCauldronBoostBonus(cauldronIndex, 0, speedLevel);
  const value = (1 + vialBonus / 100) * (1 + p2wBonus / 100) * ivory * (1 + speedBoost / 100);
  return {
    value,
    lines: [
      multiplier('Vial', 1 + vialBonus / 100),
      multiplier('Pay 2 Win speed', 1 + p2wBonus / 100),
      multiplier('Ivory cauldron', ivory),
      multiplier('Speed boost', 1 + speedBoost / 100, { note: `Lv. ${speedLevel}` })
    ]
  };
}

// The brew per hour the game draws under each cauldron: the cauldron's multiplier times the speed of every
// character brewing in it.
export const applyBrewSpeeds = (account: any, characters: any) => {
  return Object.fromEntries(Object.entries(account?.alchemy?.cauldrons ?? {}).map(([name, cauldron]: any) => {
    const index = CAULDRON_INFO.findIndex((info) => info.name === name);
    const multi = getCauldronBrewMulti(account, index);
    const brewers = (cauldron?.players ?? [])
      .map(({ index: playerIndex }: any) => characters?.find(({ playerId }: any) => playerId === playerIndex))
      .filter(Boolean)
      .map((character: any) => ({ character, ...getCharacterBrewSpeed(character, account, characters) }));
    const charactersSpeed = brewers.reduce((sum: number, { value }: any) => sum + value, 0);
    const value = charactersSpeed * multi.value;
    return [name, {
      ...cauldron,
      brewSpeed: {
        value,
        multi: multi.value,
        breakdown: createBreakdown(`${CAULDRON_INFO[index]?.displayName} brew speed`, value, [
          sumGroup('Characters brewing', brewers.map(({ character, breakdown }: any) =>
            productGroup(cleanUnderscore(character?.name ?? '') ?? '', breakdown.tree, { unit: 'flat' })), {
            unit: 'flat',
            ...(brewers.length ? {} : { note: 'No character is brewing here' })
          }),
          productGroup(NUMBERED_GROUP, multi.lines)
        ])
      }
    }];
  }));
}

// game: CauldronStats("LiquidHRrate", liquid), per hour. The decant Rate and Pay 2 Win regen count only once the
// account's best Alchemy level is past the liquid's gate; the characters brewing it add their brew speed.
const LIQUID_RATE_ALCHEMY_GATE = [-1, 19, 34, 119];
const LIQUID_P2W_INDEX = 1;
const LIQUID_P2W_REGEN = 0;
const BLEACH_LIQUID_GEM_INDEX = 106;
const LIQUID_RATE_VAULT_INDEX = 38;
const LIQUID_RATE_VOTE_INDEX = 12;
const VIADUCT_LAB_INDEX = 6;
const LIQUID_RATE_SALT_LICK_INDEX = 5;

// game: CauldronStats("ResearchSpeed") for a character on a liquid job: Alchemy level only, none of the brew speed bonuses
const getLiquidBrewSpeed = (character: any) => Math.pow(2 * ((character?.skillsInfo?.alchemy?.level ?? 0) + 2), 0.65);

export const applyLiquidRates = (account: any, characters: any) => {
  const alchemyLevel = Math.max(0, ...(characters ?? []).map((character: any) => character?.skillsInfo?.alchemy?.level ?? 0));
  const vialRegen = getVialsBonusByStat(account?.alchemy?.vials, 'LiquidRegen');
  const stampBonus = getStampsBonusByStat(account, 'LiquidSpd');
  const saltLickBonus = getSaltLickBonus(account?.saltLick, LIQUID_RATE_SALT_LICK_INDEX);
  const sigilBonus = getSigilBonus(account?.alchemy?.p2w?.sigils, 'PECULIAR_VIAL');
  const vaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, LIQUID_RATE_VAULT_INDEX);
  const voteBonus = getVoteBonus(account, LIQUID_RATE_VOTE_INDEX);
  // MainframeBonus(6) is 1 while off; a save with no lab reads 0 here
  const viaduct = getLabBonus(account?.lab?.labBonuses, VIADUCT_LAB_INDEX) || 1;
  const viaductMulti = 1 - 7.5 * (viaduct - 1) / 100;
  const bleached = Number(account?.gemShopPurchases?.find((_: any, index: number) => index === BLEACH_LIQUID_GEM_INDEX) ?? 0);
  return (account?.alchemy?.liquidCauldrons ?? []).map((jar: any, index: number) => {
    const unlocked = alchemyLevel > LIQUID_RATE_ALCHEMY_GATE[index];
    const rateBoost = unlocked ? jar?.decantRate?.bonus ?? 0 : 0;
    const p2wLevel = account?.alchemy?.p2w?.liquids?.[index]?.regen?.level ?? 0;
    const p2wRegen = unlocked ? getCauldronP2wBonus(LIQUID_P2W_INDEX, LIQUID_P2W_REGEN, p2wLevel) : 0;
    const brewers = (account?.alchemy?.p2w?.liquids?.[index]?.players ?? [])
      .map(({ index: playerIndex }: any) => characters?.find(({ playerId }: any) => playerId === playerIndex))
      .filter(Boolean)
      .map((character: any) => ({ character, value: getLiquidBrewSpeed(character) }));
    const brewSpeed = brewers.reduce((sum: number, { value }: any) => sum + value, 0);
    const tankMulti = bleached > index ? (account?.accountOptions?.[OPT.dragonicCauldrons] > index ? 1.95 : 1.5) : 1;
    const value = tankMulti
      * (1 + (rateBoost + p2wRegen + vialRegen) / 100)
      * (1 + (brewSpeed + stampBonus + saltLickBonus + sigilBonus + vaultBonus) / 100)
      * viaductMulti
      * (1 + voteBonus / 100);
    return {
      ...jar,
      rate: {
        value,
        breakdown: createBreakdown(`${LIQUID_INFO[index]?.displayName} per hour`, value, [
          multiplier(jar?.isDragonic ? 'Dragonic' : 'Bleach', tankMulti),
          additiveGroup(NUMBERED_GROUP, [
            percent('Rate', rateBoost),
            percent('Pay 2 Win regen', p2wRegen),
            percent('Vial', vialRegen)
          ]),
          additiveGroup(NUMBERED_GROUP, [
            sumGroup('Characters brewing', brewers.map(({ character, value: speed }: any) =>
              percent(cleanUnderscore(character?.name ?? '') ?? '', speed)), {
              unit: 'percent',
              ...(brewers.length ? {} : { note: 'No character is brewing here' })
            }),
            getStampNode(account, { stat: 'LiquidSpd' }, stampBonus),
            percent('Salt Lick', saltLickBonus),
            percent('Peculiar Vial (Sigil)', sigilBonus),
            percent('Upgrade Vault', vaultBonus)
          ]),
          multiplier('Viaduct of the Gods (Lab)', viaductMulti),
          multiplier('Vote', 1 + voteBonus / 100)
        ])
      }
    };
  });
}

const getP2WBonus = (p2wIndex: any, bonusIndex: any, level: any) => {
  const [x1, x2, func] = p2w[p2wIndex][bonusIndex];
  const growthVal = Math.max(0, growth(func, level, x1, x2));
  return Math.max((100 - growthVal) / 100, .05)
}

const getCauldronBonus = (p2wIndex: any, bonusIndex: any, p2wCauldronLevel: any, cauldronBonusLevel: any) => {
  const baseMath = getP2WBonus(0, 2, p2wCauldronLevel);
  const moreMath = Math.pow(1.5 * (cauldronBonusLevel + 1), 1.6);
  const extraMath = moreMath * Math.pow(1.073, (cauldronBonusLevel + 1))
  return Math.floor(1 + 2 * extraMath * (baseMath));
}

const getCauldronStats = (idleonData: any) => {
  let stats;
  if (idleonData?.CauldUpgLVs && idleonData?.CauldUpgXPs) {
    stats = idleonData?.CauldUpgLVs?.map((lvl: any, index: any) => [idleonData?.CauldUpgXPs?.[index], lvl]);
  }
  else {
    stats = idleonData?.CauldronInfo?.[8]?.reduce((res: any, array: any) => [...res, ...array], []);
  }
  return stats;
};

export const getSigils = (idleonData: any, alchemyActivity: any, serializedCharactersData: any) => {
  const sigilsRaw = saveField(idleonData, 'CauldronP2W') || idleonData?.CauldronP2W;
  return parseSigils(sigilsRaw, alchemyActivity, serializedCharactersData);
};

const SIGIL_UNDISCOVERED = -1;

const parseSigils = (sigilsRaw: any, alchemyActivity: any, serializedCharactersData: any) => {
  const sigilsData = sigilsRaw?.[4] ?? [];
  return sigils.map((sigilData: any, index: number) => {
    const [progress = 0, unlocked = SIGIL_UNDISCOVERED] = sigilsData.slice(index * 2, index * 2 + 2);
    const charactersInSigil = alchemyActivity.filter(({
      activity,
      index: characterIndex
    }: any) => activity >= 100 && Math.floor(activity - 100) === index && characterIndex < serializedCharactersData?.length);
    return {
      ...sigilData,
      unlocked,
      progress,
      bonus: unlocked === 4 ? sigilData?.eclecticBonus : unlocked === 3 ? sigilData?.etherealBonus : unlocked === 2 ? sigilData.jadeBonus : unlocked === 1 ? sigilData?.boostBonus : unlocked === 0
        ? sigilData?.unlockBonus
        : 0,
      characters: charactersInSigil,
      index
    };
  });
};

export const getSigilBonus = (sigils: any, name: any, excludeEclectic?: boolean) => {
  if (!sigils) return 0;
  return sigils?.reduce((res: any, sigil: any) => {
    if (sigil?.name !== name) return res;
    const bonus = excludeEclectic && sigil?.unlocked === 4
      ? sigil?.etherealBonus
      : sigil?.bonus;
    return res + bonus;
  }, 0);
};

const SIGIL_SPEED_ACHIEVEMENT_INDEX = 112;
const SIGIL_SPEED_GEM_SHOP_INDEX = 110;
const SIGIL_SPEED_GEM_SHOP_PERCENT = 20;
const SIGIL_SPEED_ARCADE_INDEX = 43;
const SIGIL_SPEED_VOTE_INDEX = 17;
const SIGIL_SPEED_PALETTE_INDEX = 20;
const SIGIL_SPEED_LEGEND_INDEX = 31;
const SIGIL_SPEED_SUSHI_INDEX = 41;
// Lab "Sigils of Olden Alchemy" (MainframeBonus(12)): without it no sigil charges at all
const SIGILS_LAB_BONUS_INDEX = 12;
// The game's charge loop walks CauldronJobs[1] up to index 9 only, so an 11th character never charges a sigil
const SIGIL_CHARGING_SLOTS = 10;

// game: Labb("SigilBonusSpeed"), sigil EXP per hour for every character assigned to a sigil
export const getSigilSpeed = (account: any) => {
  const achievement = getAchievementStatus(account?.achievements, SIGIL_SPEED_ACHIEVEMENT_INDEX);
  const peaPod = getSigilBonus(account?.alchemy?.p2w?.sigils, 'PEA_POD');
  const gemShop = SIGIL_SPEED_GEM_SHOP_PERCENT * (account?.gemShopPurchases?.[SIGIL_SPEED_GEM_SHOP_INDEX] ?? 0);
  const vial = getVialsBonusByStat(account?.alchemy?.vials, 'SigSpd');
  const stamps = getStampsBonusByEffect(account, '+{%_Sigil_Charge_rate');
  const winner = getWinnerBonus(account, '<x Sigil SPD');
  const sushi = getSushiBonus(account, SIGIL_SPEED_SUSHI_INDEX);
  const arcade = getArcadeBonus(account?.arcade?.shop, SIGIL_SPEED_ARCADE_INDEX)?.bonus ?? 0;
  const turtleVial = getVialsBonusByStat(account?.alchemy?.vials, '6turtle');
  const vote = getVoteBonus(account, SIGIL_SPEED_VOTE_INDEX);
  const palette = getPaletteBonus(account, SIGIL_SPEED_PALETTE_INDEX);
  const legend = getLegendTalentBonus(account, SIGIL_SPEED_LEGEND_INDEX) ?? 0;
  const tree = [
    additiveGroup(NUMBERED_GROUP, [
      percent('Achievement', achievement),
      percent('Pea Pod (Sigil)', peaPod),
      percent('Gem store', gemShop),
      percent('Vial', vial),
      getStampNode(account, { effect: '+{%_Sigil_Charge_rate' }, stamps)
    ]),
    multiplier('Summoning', 1 + winner / 100),
    multiplier('Sushi Station', 1 + sushi / 100),
    multiplier('Arcade', 1 + arcade / 100),
    multiplier('Turtle Vial', 1 + turtleVial / 100),
    multiplier('Vote', 1 + vote / 100),
    multiplier('Palette', 1 + palette / 100),
    multiplier('Legend talent', 1 + legend / 100)
  ];
  const value = evaluateBreakdownNode(productGroup('Sigil speed', tree));
  const display = `${commaOrBig(value)}x`;
  return {
    value,
    display,
    breakdown: createBreakdown('Sigil Speed', display, tree)
  };
};

// The tier a sigil can level into next needs its own account unlock
export const getSigilTierUnlocks = (account: any) => ({
  // Ninja("EmporiumBonus", 31)
  jade: !!isJadeBonusUnlocked(account, 'Ionized_Sigils'),
  // Spelunk("DoWeHaveLoreN1", 6)
  ethereal: !!isEtherealBonusUnlocked(account),
  // ResearchStuff("GreenSigilsUnlocked"): Grid_Bonus(128) >= 1 and the same lore boss
  eclectic: !!account?.research?.greenSigilsUnlocked
});

// EXP the sigil needs for its next level, or null when it cannot level further (maxed, or the tier is locked)
export const getSigilNextCost = (sigil: any, unlocks: ReturnType<typeof getSigilTierUnlocks>) => {
  switch (sigil?.unlocked) {
    case SIGIL_UNDISCOVERED:
      return sigil?.unlockCost ?? null;
    case 0:
      return sigil?.boostCost ?? null;
    case 1:
      return unlocks.jade ? sigil?.jadeCost ?? null : null;
    case 2:
      return unlocks.ethereal ? sigil?.etherealCost ?? null : null;
    case 3:
      return unlocks.eclectic ? sigil?.eclecticCost ?? null : null;
    default:
      return null;
  }
};

// Needs achievements, gem shop, stamps, summoning, arcade, vote, gaming, legend talents, research and sushi: run last
export const applySigilProgression = (account: any) => {
  const p2wData = account?.alchemy?.p2w;
  if (!p2wData) return;
  const sigilSpeed = getSigilSpeed(account);
  const unlocks = getSigilTierUnlocks(account);
  const labConnected = getLabBonus(account?.lab?.labBonuses, SIGILS_LAB_BONUS_INDEX) > 0;
  p2wData.sigilSpeed = sigilSpeed;
  p2wData.sigils = p2wData.sigils?.map((sigil: any) => {
    const chargingCharacters = sigil?.characters?.filter(({ index }: any) => index < SIGIL_CHARGING_SLOTS)?.length ?? 0;
    return {
      ...sigil,
      nextCost: getSigilNextCost(sigil, unlocks),
      chargeRate: labConnected ? chargingCharacters * sigilSpeed.value : 0
    };
  });
};

export const applyArtifactBonusOnSigil =(sigils: any, artifacts: any, meritocracyBonus = 0) => {
  const chilledYarnArtifact = isArtifactAcquired(artifacts, 'Chilled_Yarn');
  const multi = (1 + (chilledYarnArtifact?.bonus ?? 0)) * (1 + meritocracyBonus / 100);
  if (multi === 1) return sigils;
  return sigils?.map((sigil: any) => ({
    ...sigil,
    bonus: sigil.bonus * multi,
    unlockBonus: sigil.unlockBonus * multi,
    boostBonus: sigil.boostBonus * multi,
    jadeBonus: sigil.jadeBonus * multi,
    etherealBonus: sigil.etherealBonus * multi,
    eclecticBonus: sigil.eclecticBonus * multi
  }))
}

export const vialCostsArray = [0, 100, 1E3, 2500, 1E4, 5E4, 1E5, 5E5, 1000001, 5E6, 25E6, 1E8, 1E9, 5E10]

// game: AtomCollider("AtomBubbleUpgCost", bubbleIndex, cost)
export const getBubbleAtomCost = (bubbleIndex: any, cost: any) => {
  return Math.floor(cost / 1e9 * (bubbleIndex + 1) * Math.pow(1.04, bubbleIndex) * 100)
}

const BORON_ATOM_INDEX = 4;
const PARTICLE_BUBBLE_MIN_COST = 1e8;
// The bubble panel offers particles (Boron atom) for the FIRST ingredient only, once one level of it costs
// 1e8 or more, and never when that ingredient is Bits or a W6 item. Returns 0 when particles aren't offered.
export const getBubbleParticleCost = (account: any, bubbleIndex: number, itemRawName: string, itemIndex: number, cost: number) => {
  const boronLevel = account?.atoms?.atoms?.[BORON_ATOM_INDEX]?.level ?? 0;
  if (itemIndex !== 0 || boronLevel <= 0 || cost < PARTICLE_BUBBLE_MIN_COST
    || itemRawName === 'Bits' || itemRawName?.startsWith('W6item')) {
    return 0;
  }
  return getBubbleAtomCost(bubbleIndex, cost);
}

export const calcBubbleLevels = (allBubbles: any) => {
  if (!allBubbles) return 0;
  return Object.values(allBubbles)?.reduce((res: any, bubbles: any) => res + bubbles?.reduce((bubbleLevels: any, { level }: any) => bubbleLevels + level, 0), 0);
};
export const calcVialsLevels = (vials: any) => {
  if (!vials) return 0;
  return Object.values(vials)?.reduce((res: any, { level }: any) => res + level, 0);
};
export const calcSigilsLevels = (sigils: any) => {
  if (!sigils) return 0;
  return Object.values(sigils)?.reduce((res: any, { unlocked }: any) => res + (unlocked + 1), 0);
};

// game: the daily walk's 15% roll reaches index 30 only with 0.5 < Atoms[2] (Lithium), and takes a bubble from Lv 2
const LITHIUM_ATOM_INDEX = 2;
const getNblbBubbles = (acc: any, maxBubbleIndex: any, numberOfBubbles: any) => {
  if (!(acc?.atoms?.atoms?.[LITHIUM_ATOM_INDEX]?.level > 0)) return [];
  const bubblesArrays = Object.values(acc?.alchemy?.bubbles || {})
    .map((array: any) => array.filter(({
      level,
      index
    }: any) => level >= 2 && index < maxBubbleIndex).sort((a: any, b: any) => a.level - b.level).filter(({ level }: any) => level < 1e4));
  const bubblePerCauldron = Math.ceil(Math.min(10, numberOfBubbles) / 4);
  const lowestBubbles = [];
  for (let j = 0; j < bubblesArrays.length; j++) {
    const bubblesArray = bubblesArrays[j];
    lowestBubbles.push(bubblesArray.slice(0, bubblePerCauldron));
  }
  return lowestBubbles.flat();
}

export const getNblbLevel = (acc: any, characters: any, isMin?: any) => {
  const noBubbleLeftBehind = acc?.lab?.labBonuses?.find((bonus: any) => bonus.name === 'No_Bubble_Left_Behind');
  // game: ArcaneType("NBLB_bubbleLVrangeDisp"); MainframeBonus(3) holds the Pyrite Rhinestone
  const mainframeBonus = getLabBonus(acc?.lab?.labBonuses, noBubbleLeftBehind?.index);
  let level = Math.max(1, mainframeBonus - 1);
  if (isMin) {
    return Math.round(level);
  }
  level = Math.round(level + 1);

  const sBundle = isBundlePurchased(acc, 'bun_s');
  if (sBundle) {
    level += 3;

    if (mainframeBonus > 0.5) {
      level += 1;
    }
  }

  const eventBonus = getEventShopBonus(acc, 2);
  if (eventBonus) {
    level += 2;
  }

  const tachyonTruth = getHighestTalentAcrossCharacters(characters, 'TACHYON_TRUTH', getBestActiveCharacter(characters));
  if (tachyonTruth >= 1) {
    level += 3;
  }
  return level;

}
const MIN_UPGRADEABLE_BUBBLES = 3;
const NBLB_BASE_BUBBLES = 2;
const NBLB_MAINFRAME_BUBBLES_CAP = 4;
const MAX_UPGRADEABLE_BUBBLES = 10;
// game: ArcaneType("is_NBLB_on") / ("NBLB_bubbleQTY")
export const getUpgradeableBubbles = (acc: any, characters: any) => {
  const noBubbleLeftBehind = acc?.lab?.labBonuses?.find((bonus: any) => bonus.name === 'No_Bubble_Left_Behind');
  const isNblbOn = noBubbleLeftBehind?.active || isBundlePurchased(acc, 'bun_s') || getEventShopBonus(acc, 2) === 1;
  if (!isNblbOn) return {
    normal: [],
    atomBubbles: [],
    upgradeableBubblesAmount: 0,
    maxBubblesToUpgrade: MAX_UPGRADEABLE_BUBBLES,
    minLevel: 0,
    maxLevel: 0,
    breakdown: createBreakdown('Upgradeable Bubbles', 0, [
      info('No Bubble Left Behind (Lab)', 0, { formatted: 'Not active' })
    ], { combine: 'sum' })
  };
  const allBubbles = Object.values(acc?.alchemy?.bubbles ?? {}).flatMap((bubbles: any, index: any) => {
    return bubbles.map((bubble: any, bubbleIndex: any) => {
      return { ...bubble, tab: index, flatIndex: 1e3 * index + bubbleIndex }
    });
  });

  const found = allBubbles.filter(({ level, index }) => level >= 2 && index < 15).filter(({ level }) => level < 1e4);
  const sorted = found.sort((a, b) => b.flatIndex - a.flatIndex).sort((a, b) => a.level - b.level);
  // min(4, MainframeBonus(3) + 2); the Pyrite Rhinestone share of MainframeBonus(3) is split out for the breakdown
  const mainframeBonus = getLabBonus(acc?.lab?.labBonuses, noBubbleLeftBehind?.index);
  const pyriteRhinestone = noBubbleLeftBehind?.active ? noBubbleLeftBehind?.jewelBoost ?? 0 : 0;
  const mainframeBubbles = Math.min(NBLB_MAINFRAME_BUBBLES_CAP, NBLB_BASE_BUBBLES + mainframeBonus);
  const base = Math.min(mainframeBubbles, NBLB_BASE_BUBBLES + mainframeBonus - pyriteRhinestone);
  const jewelBonus = mainframeBubbles - base;
  const amberiteArtifact = isArtifactAcquired(acc?.sailing?.artifacts, 'Amberite');
  const multi = amberiteArtifact?.acquired || 1;
  const artifactBonus = amberiteArtifact ? amberiteArtifact?.baseBonus * multi : 0;
  const moreBubblesFromMerit = acc?.tasks?.[2]?.[3]?.[6] ?? 0
  const meritBonus = moreBubblesFromMerit > 0 ? moreBubblesFromMerit : 0;

  const upgradeableBubblesAmount = Math.min(MAX_UPGRADEABLE_BUBBLES, Math.max(MIN_UPGRADEABLE_BUBBLES,
    Math.round(base + jewelBonus + artifactBonus + meritBonus)));
  const normal = sorted.slice(0, upgradeableBubblesAmount);
  const atomBubbles = getNblbBubbles(acc, 30, upgradeableBubblesAmount).map((bubble) => ({ ...bubble, lithium: true }));

  const minLevel = getNblbLevel(acc, characters, true);
  const maxLevel = getNblbLevel(acc, characters);

  return {
    normal,
    atomBubbles,
    upgradeableBubblesAmount,
    maxBubblesToUpgrade: MAX_UPGRADEABLE_BUBBLES,
    minLevel,
    maxLevel,
    breakdown: createBreakdown('Upgradeable Bubbles', upgradeableBubblesAmount, [
      sumGroup('Bubbles upgraded daily', [
        flat('Base', base),
        flat('Artifact', artifactBonus),
        flat('Merit', meritBonus),
        flat('Jewel', jewelBonus)
      ], {
        min: MIN_UPGRADEABLE_BUBBLES,
        max: MAX_UPGRADEABLE_BUBBLES,
        round: 'round',
        note: `At least ${MIN_UPGRADEABLE_BUBBLES}, at most ${MAX_UPGRADEABLE_BUBBLES}`
      })
    ], { combine: 'sum' })
  };
}

export const getGrindTimeBubbleDaily = (account: any) => {
  const grindTimeBubble = account?.coralReef?.grindTimeDaily;
  const bubbles = account?.alchemy?.bubblesFlat;
  const bubble = bubbles?.find(({ bubbleName }: any) => bubbleName === 'GRIND_TIME');

  return {
    ...bubble,
    isGrindTime: true,
    dailyLevels: grindTimeBubble,
  }
}
export const getKrukBubbles = (account: any) => {
  const allBubblesIndexes = ['_0', 'a0', 'b0', 'c0', 'c9', '_11', 'a11', 'a2'];
  const zenithMarketBonus = getZenithBonus(account, 1);

  // Always include the first 3 elements
  const bubblesIndexes = allBubblesIndexes.slice(0, 3);

  // Conditionally add elements starting from index 3 based on zenithMarketBonus
  for (let i = 3; i < allBubblesIndexes.length; i++) {
    const requiredBonus = i - 2; // Index 3 requires bonus >= 1, index 4 requires >= 2, etc.
    if (zenithMarketBonus >= requiredBonus) {
      bubblesIndexes.push(allBubblesIndexes[i]);
    }
  }
  return account?.alchemy?.bubblesFlat?.filter((bubble: any) => bubblesIndexes.includes(bubble.bubbleIndex)) ?? [];
}

export const getPossibleZenithMarketBubbles = (account: any, characters: any) => {
  const krukLevelsDaily = getKrukBubblesDaily(account);
  // game: Divinity("Bonus_MAJOR", 0, 8) at the daily reset, so King Doot follows the logged-in
  // character's divinity level; the player index only matters for links, and Kattlekruk's is account wide.
  const hasKrukMajor = isMajorDivinityActive(characters?.[0], account, GOD_INDEX.Kattlekruk, getBestActiveCharacter(characters));
  if (!hasKrukMajor) return [];
  return getKrukBubbles(account).map((bubble: any) => ({ ...bubble, isZenithMarket: true, dailyLevels: krukLevelsDaily.value, dailyLevelsBreakdown: krukLevelsDaily.breakdown }));
}

// game: "KrukBubblesDaily"
export const getKrukBubblesDaily = (account: any) => {
  const stampBonus = getStampsBonusByEffect(account, 'daily_Kattlekruk_bubble_LVs');
  const legendBonus = getLegendTalentBonus(account, 5);
  const zenithBonus = getZenithBonus(account, 4);
  const meritocracyBonus = getMeritocracyBonus(account, 3);
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Kruk_Bubble_LVs')?.bonus;
  const bubbleBonus = getBubbleBonus(account, 'KATTLE_DA_GOAT', false);
  const spelunkBonus = getSpelunkingBonus(account, 47);
  const eventShopBonus = getEventShopBonus(account, 31);
  const mineheadBonus = getMineheadBonusQTY(account, 15);
  // 10 * Thingies("ClamWorkBonus", 2) since 2.3.564
  const clamWorkBonus = 10 * getClamWorkBonus(account, 2);

  const baseAmount = 20;
  const additiveBonus = stampBonus + legendBonus + zenithBonus;
  const meritocracyMulti = 1 + meritocracyBonus / 100;
  const eventShopMulti = 1 + 0.5 * eventShopBonus;
  const percentBonus = bubbleBonus + arcadeBonus + spelunkBonus;
  const percentMulti = 1 + percentBonus / 100;

  const scaledLevels = (baseAmount + additiveBonus) * meritocracyMulti * eventShopMulti * percentMulti;
  const total = Math.floor(mineheadBonus + clamWorkBonus + scaledLevels);

  return {
    value: total,
    breakdown: createBreakdown('Kruk Bubbles Daily', total, [
      productGroup(NUMBERED_GROUP, [
        sumGroup('Base levels', [
          flat('Base', baseAmount),
          getStampNode(account, { effect: 'daily_Kattlekruk_bubble_LVs' }, stampBonus, undefined, 'flat'),
          flat('Legend Talent', legendBonus),
          flat('Zenith', zenithBonus)
        ]),
        productGroup(NUMBERED_GROUP, [
          multiplier('Meritocracy', meritocracyMulti),
          multiplier('Event Shop', eventShopMulti),
          additiveGroup(NUMBERED_GROUP, [
            percent(bubbleLineName('KATTLE_DA_GOAT'), bubbleBonus),
            percent('Arcade', arcadeBonus),
            percent('Spelunk', spelunkBonus)
          ])
        ])
      ], { unit: 'flat' }),
      flat('Minehead', mineheadBonus),
      flat('Clam Work', clamWorkBonus),
      flat('Rounded down', total - mineheadBonus - clamWorkBonus - scaledLevels)
    ], { combine: 'sum' })
  };
}

export const getMaxBonus = (func: any, x1: any) => {
  if (!func) return null;
  const f = func.toLowerCase();
  if (f === 'decay') return x1;
  if (f === 'decaymulti') return x1 + 1;
  if (f === 'adddecay') {
    return x1 * 100000; // asymptotic cap from the game formula
  }

  return null;
};

export const findAddDecayThresholdLevel = (func: any, x1: any, x2: any, prismaMulti: any, effThreshold: any, maxBonus: any) => {
  // maxBonus already includes prismaMulti, so divide it back out to solve on the raw growth curve
  const target = (maxBonus * (effThreshold / 100)) / prismaMulti;

  // addDECAY is linear (x1 * level) up to level 50000, then decays toward an extra x1 * 50000
  const linearPart = x1 * 50000;
  if (target <= linearPart) return target / x1;

  const remainder = target - linearPart;
  // the decaying half never delivers its full x1 * 50000, so anything at or past it is unreachable
  if (remainder >= linearPart) return Infinity;

  return 50000 + (150000 * remainder) / (linearPart - remainder);
};

// Mirrors the bubbles page: prisma bubbles scale both the bonus and its cap by the prisma multi.
const getBubblePrismaMulti = (account: any, bubble: any) =>
  isPrismaBubble(account, bubble?.bubbleIndex) ? (getPrismaMulti(account)?.value ?? 1) : 1;

export const getBubbleEffectPercent = (account: any, bubble: any, level: number = bubble?.level): number | null => {
  const { func, x1, x2 } = bubble ?? {};
  const rawMax = getMaxBonus(func, x1);
  if (rawMax === null) return null;
  const prismaMulti = getBubblePrismaMulti(account, bubble);
  const maxBonus = rawMax * prismaMulti;
  if (func.toLowerCase() === 'adddecay' && maxBonus) {
    return round(growth(func, level, x1, x2, false) * prismaMulti) / maxBonus * 100;
  }
  return level / (level + x2) * 100;
};

export const getBubbleLevelForPercent = (account: any, bubble: any, percent: number): number | null => {
  const { func, x1, x2 } = bubble ?? {};
  const rawMax = getMaxBonus(func, x1);
  if (rawMax === null) return null;
  if (func.toLowerCase() !== 'adddecay') {
    const level = Math.ceil(percent / (100 - percent) * x2);
    return Number.isFinite(level) ? level : null;
  }
  const prismaMulti = getBubblePrismaMulti(account, bubble);
  const exact = findAddDecayThresholdLevel(func, x1, x2, prismaMulti, percent, rawMax * prismaMulti);
  if (!Number.isFinite(exact)) return null;
  // The shown bonus is rounded to 2 decimals, so the exact root can land a few levels short or long: search the rounded curve.
  const reaches = (level: number) => (getBubbleEffectPercent(account, bubble, level) as number) >= percent;
  let hi = Math.ceil(exact);
  while (!reaches(hi)) hi *= 2;
  let lo = 0;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (reaches(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
};
