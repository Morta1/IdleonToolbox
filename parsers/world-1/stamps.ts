import { cleanUnderscore, groupByKey, growth, notateNumber, tryToParse } from '@utility/helpers';
import { type BreakdownNode, type BreakdownUnit, createBreakdown, evaluateBreakdownNode, flat, percent, sumGroup } from '@parsers/breakdown';
import { crafts, items, stamps } from '@website-data';
import { liveEntries } from '@parsers/catalog';
import { getTalentBonus } from '@parsers/talents';
import { calculateItemTotalAmount, flattenCraftObject } from '@parsers/items';
import { getEventShopBonus, getHighestCapacityCharacter, isBundlePurchased, isEquipmentItem } from '@parsers/misc';
import { getSigilBonus, getVialsBonusByEffect } from '@parsers/world-2/alchemy';
import { getCharmBonus, isJadeBonusUnlocked } from '@parsers/world-6/sneaking';
import { getUpgradeVaultBonus } from '@parsers/misc/upgradeVault';
import { getAtomBonus } from '@parsers/world-3/atomCollider';
import { getCompassBonus } from '@parsers/class-specific/compass';
import { getArmorSetBonus } from '@parsers/world-3/armorSmithy';
import { getWinnerBonus } from '@parsers/world-6/summoning';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getExoticMarketBonus } from '@parsers/world-6/farming';
import { getPaletteBonus } from '@parsers/world-5/gaming';
import { getMeritocracyBonus } from '@parsers/world-2/voteBallot';
import { getSushiBonus } from '@parsers/world-7/sushiStation';
import { getJellyBonus } from '@parsers/world-7/jellyOperator';

export const MAX_STAMP_REDUCTION = 90;
// Meritocracy: "Stamp Max LV material costs are lower" and "All of your Sigils give higher bonuses"
export const STAMP_MERIT_INDEX = 14;
export const SIGIL_MERIT_INDEX = 21;

export const stampsMapping = { 0: 'combat', 1: 'skills', 2: 'misc' };
export const altStampsMapping = { _: 'combat', a: 'skills', b: 'misc' };

export const getStamps = (idleonData: any, account: any) => {
  const stampLevelsRaw = tryToParse(idleonData?.StampLv) || idleonData?.StampLevel;
  const stampMaxLevelsRaw = tryToParse(idleonData?.StampLvM) || idleonData?.StampLevelMAX;
  return parseStamps(stampLevelsRaw, stampMaxLevelsRaw, account);
}

export const parseStamps = (stampLevelsRaw: any, stampMaxLevelsRaw: any, account: any) => {
  return Object.entries(stampsMapping).reduce((acc: any, [categoryIndexStr, category]) => {
    const categoryIndex = Number(categoryIndexStr);
    const categoryCatalog = Object.values((stamps as Record<string, any>)[category as string]);
    const stampList = liveEntries<any>(categoryCatalog).map(({ entry: stampDetails, index }) => {
      const rawLevel = stampLevelsRaw?.[categoryIndex]?.[index];
      const level = rawLevel != null ? parseFloat(rawLevel) : 0;
      const rawMaxLevel = stampMaxLevelsRaw?.[categoryIndex]?.[index];
      const maxLevel = rawMaxLevel != null ? parseFloat(rawMaxLevel) : 0;
      const requiredItem = stampDetails?.itemReq?.[0];
      // Craft breakdown only for gear: equipment can't be stockpiled in the chest, so the cost has to
      // be judged by its sub-materials. Every other required item (food, resources) stacks and is
      // checked against the amount actually stored - flattening its craft would both mislabel the
      // stamp as an equipment one and check the wrong items.
      const materials = isEquipmentItem((items as any)?.[requiredItem?.rawName])
        ? flattenCraftObject(crafts[requiredItem?.name])
        : [];
      const ownedMats = account?.storage?.list?.reduce((sum: any, { rawName: storageRawName, amount }: any) => {
        if (storageRawName !== requiredItem?.rawName) return sum;
        return sum + (amount || 0);
      }, 0);
      const greenStackOwnedMats = Math.max(0, ownedMats - 1e7);
      return { ...stampDetails, level, maxLevel, materials, ownedMats, greenStackOwnedMats, itemReq: requiredItem, category };
    });
    return { ...acc, [category as string]: stampList };
  }, {});
}

const STAMPS_PER_DAY_BUNDLE = 5;
const STAMPS_PER_DAY_EVENT = 3;

export const getStampsPerDay = (account: any) => {
  const hasBundle = isBundlePurchased(account, 'bun_s');
  const eventBonus = getEventShopBonus(account, 1);
  const winBonus = getWinnerBonus(account, '+{ Stamp LV/day');
  const perDay = [
    flat('Bundle', hasBundle ? STAMPS_PER_DAY_BUNDLE : 0),
    flat('Event shop', eventBonus ? STAMPS_PER_DAY_EVENT : 0),
    flat('Summoning', winBonus || 0)
  ];
  const stamps = evaluateBreakdownNode(sumGroup('Stamp levels per day', perDay));

  return {
    value: stamps,
    breakdown: createBreakdown('No Stamp Left Behind', `${stamps} / day`, perDay, { combine: 'sum' })
  };
}

// A what-if for the two Meritocracy bonuses that cut stamp material costs: true prices as if that merit were the active
// one, false as if it weren't, undefined follows the save
export type StampMerits = { stamp?: boolean, sigil?: boolean };

export const evaluateStamp = (stamp: any, account: any, characters: any, gildedStamp = true, forcedStampReducer: any, forceMaxCapacity = false, withMinReduction = false, merits?: StampMerits) => {
  const rawStampReducer = forcedStampReducer ?? account?.atoms?.stampReducer;
  const stampReducer = Number.isFinite(rawStampReducer) ? rawStampReducer : 0;
  const bestCharacter = getHighestCapacityCharacter(items?.[stamp?.itemReq?.rawName], characters, account, forceMaxCapacity);
  const goldCost = getGoldCost(stamp?.level, stamp, account);
  const hasMoney = account?.currencies?.rawMoney >= goldCost;
  const materialCost = Math.floor(getMaterialCost(stamp?.level, stamp, account, stampReducer, gildedStamp, merits));

  let hasMaterials, greenStackHasMaterials;
  if (stamp?.materials?.length > 0) {
    hasMaterials = checkHasMaterials(stamp?.materials, materialCost, account, false);
    greenStackHasMaterials = checkHasMaterials(stamp?.materials, materialCost, account, true);
  }
  else {
    hasMaterials = stamp?.ownedMats >= materialCost;
    greenStackHasMaterials = Math.max(0, stamp?.ownedMats - 1e7) >= materialCost;
  }

  const enoughPlayerStorage = bestCharacter?.maxCapacity >= materialCost;

  // Only the stamps page displays this, and it costs several cost evaluations per stamp, so
  // serialization (which runs updateStamps once per pass) skips it.
  let minReduction = null;
  if (withMinReduction) {
    minReduction = getMinReduction(stamp, account, gildedStamp, bestCharacter?.maxCapacity ?? 0, merits);
  }

  const newStampData = {
    ...stamp,
    bestCharacter,
    goldCost,
    materialCost,
    enoughPlayerStorage,
    greenStackHasMaterials,
    hasMaterials,
    hasMoney,
    minReduction
  };

  const futureCosts = getFutureCosts(newStampData, account, stampReducer, gildedStamp, merits);
  return { ...newStampData, futureCosts };
}

// Updated version of updateStamps that uses the new evaluateStamp function
export const updateStamps = (account: any, characters: any, gildedStamp = true, forcedStampReducer?: any, forceMaxCapacity?: any, withMinReduction = false, merits?: StampMerits) => {
  const flatten = Object.values(account?.stamps || {}).flat().map(stamp =>
    evaluateStamp(stamp, account, characters, gildedStamp, forcedStampReducer, forceMaxCapacity, withMinReduction, merits)
  );
  return groupByKey(flatten, ({ category }: any) => category);
}

const checkHasMaterials = (materials: any, materialCost: any, account: any, subtractGreenStacks: any) => {
  return materials?.every(({ itemName, type, itemQuantity }: any) => {
    if (type === 'Equip') return true;
    let ownedMats = calculateItemTotalAmount(account?.storage?.list, itemName, true);
    return subtractGreenStacks
      ? Math.max(0, ownedMats - 1e7) >= itemQuantity * materialCost
      : ownedMats >= itemQuantity * materialCost;
  })
}

// Smallest stamp reducer % that brings the current level's material cost inside the best
// character's carry capacity. Stored materials deliberately play no part: being short on a
// material is a "Missing Materials" state the player fixes by farming, while a cost that outgrows
// carry capacity is a wall no reducer value can climb. Reduction is a single linear factor inside
// getMaterialCost, so the value is solved directly instead of scanning every reducer step. A null
// reduction means even the game's 90% cap leaves the cost above capacity.
const getMinReduction = (stamp: any, account: any, gildedStamp: any, storageLimit: number, merits?: StampMerits) => {
  const limit = Number.isFinite(storageLimit) ? Math.max(0, storageLimit) : 0;
  const costAt = (reduction: number) => Math.floor(getMaterialCost(stamp?.level, stamp, account, reduction, gildedStamp, merits));

  if (costAt(MAX_STAMP_REDUCTION) > limit) return { reduction: null };
  if (costAt(0) <= limit) return { reduction: 0 };

  const estimate = Math.ceil(100 * (1 - limit / getMaterialCost(stamp?.level, stamp, account, 0, gildedStamp, merits)));
  let reduction = Math.min(MAX_STAMP_REDUCTION, Math.max(0, estimate));
  // The Math.floor/Math.max clamps inside getMaterialCost can shift the analytic result by a step.
  while (reduction > 0 && costAt(reduction - 1) <= limit) reduction--;
  while (reduction < MAX_STAMP_REDUCTION && costAt(reduction) > limit) reduction++;
  return { reduction };
}

const getFutureCosts = (stamp: any, account: any, stampReducer: any, gildedStamp: any, merits?: StampMerits) => {
  let maxCarryLevel = stamp?.maxLevel;
  while (getMaterialCost(maxCarryLevel, stamp, account, stampReducer, gildedStamp, merits) < stamp?.bestCharacter?.maxCapacity) {
    maxCarryLevel += stamp?.reqItemMultiplicationLevel;
  }
  const reductionIncrement = account?.atoms?.atoms?.[0]?.baseBonus * account?.atoms?.atoms?.[0]?.level;
  const topTier = stamp?.level + stamp?.reqItemMultiplicationLevel * 3;
  const futureCosts = [];
  for (let tier = stamp?.level + stamp?.reqItemMultiplicationLevel; tier <= topTier; tier += stamp?.reqItemMultiplicationLevel) {
    for (let j = tier === stamp?.level + stamp?.reqItemMultiplicationLevel
      ? stampReducer
      : 0; j <= 90; j = Math.min(90, j + reductionIncrement)) {
      let materialCost, goldCost;
      const futureCost = getMaterialCost(tier - stamp?.reqItemMultiplicationLevel, stamp, account, j, gildedStamp, merits);
      if (j === 90) {
        if (futureCost < stamp?.bestCharacter?.maxCapacity) {
          materialCost = (tier - stamp?.reqItemMultiplicationLevel === stamp?.level
            ? futureCost
            : getMaterialCostToLevel(stamp?.level, tier, stamp, account, j, gildedStamp, merits));
          goldCost = getGoldCostToLevel(stamp?.level, tier, stamp, account);
          futureCosts.push({
            ...stamp?.itemReq,
            level: tier,
            goldCost,
            materialCost,
            reduction: j
          });
        }
        break;
      }
      if (futureCost < stamp?.bestCharacter?.maxCapacity) {
        materialCost = (tier - stamp?.reqItemMultiplicationLevel === stamp?.level
          ? futureCost
          : getMaterialCostToLevel(stamp?.level, tier, stamp, account, j, gildedStamp, merits));
        goldCost = getGoldCostToLevel(stamp?.level, tier, stamp, account);
        futureCosts.push({
          ...stamp?.itemReq,
          level: tier,
          goldCost,
          materialCost,
          reduction: j
        });
        break;
      }
      if (reductionIncrement === 0) {
        break;
      }
    }
  }
  if (futureCosts.length === 0) {
    const materialCost = getMaterialCost(maxCarryLevel, stamp, account, stampReducer, gildedStamp, merits);
    const goldCost = getGoldCost(maxCarryLevel, stamp, account);
    futureCosts.push({ ...stamp?.itemReq, level: maxCarryLevel, goldCost, materialCost, reduction: stampReducer });
  }
  return futureCosts;
}

const getGoldCostToLevel = (level: any, maxLevel: any, stamp: any, account: any) => {
  let total = getGoldCost(level, stamp, account);
  for (let i = level; i < maxLevel; i++) {
    total += getGoldCost(i, stamp, account);
  }
  return total
}

const getGoldCost = (level: any, stamp: any, account: any) => {
  if (!stamp || typeof level !== 'number') return 0;

  // Get alchemy vial bonus (e.g., reduces material cost for stamps)
  const reductionVal = getVialsBonusByEffect(account?.alchemy?.vials, 'material_cost_for_stamps') || 0;

  // Get bribe bonus (if bribe is completed)
  const bribe = account?.bribes?.[0];
  const hasBribe = bribe?.done;
  const bribeDiscount = hasBribe ? (bribe.value / 100) : 0;

  // Apply bribe reduction to base coin cost
  const baseCost = stamp.baseCoinCost * (1 - bribeDiscount);

  // Handle missing or zero multiplication level to avoid division by zero
  const reqLevel = stamp.reqItemMultiplicationLevel || 1;

  // Compute scaling base and exponent
  const ratio = level / (level + 5 * reqLevel);
  const powBase = Math.max(1.05, stamp.powCoinBase - ratio * 0.25);
  const exponent = level * (10 / reqLevel);

  // Final cost formula with vial-based reduction
  const rawCost = baseCost * Math.pow(powBase, exponent);
  const finalCost = rawCost * Math.max(0.1, 1 - (reductionVal / 100));

  return Math.floor(finalCost);
}

// Total coins needed to take a stamp from its current level up to its already unlocked max level.
export const getGoldCostToMaxLevel = (stamp: any, account: any) => {
  const { level, maxLevel } = stamp || {};
  if (typeof level !== 'number' || typeof maxLevel !== 'number') return 0;
  let total = 0;
  for (let i = level; i < maxLevel; i++) {
    total += getGoldCost(i, stamp, account);
  }
  return total;
}

const getMaterialCostToLevel = (level: any, maxLevel: any, stamp: any, account: any, reduction = 0, gildedStamp: any, merits?: StampMerits) => {
  let total = 0;
  for (let i = level; i < maxLevel; i += stamp?.reqItemMultiplicationLevel) {
    total += getMaterialCost(i, stamp, account, reduction, gildedStamp, merits);
  }
  return total
}

// The merit's bonus as the save has it, or as if it were (or weren't) the active one
const meritBonus = (account: any, index: number, active?: boolean) => {
  if (active === undefined) return getMeritocracyBonus(account, index) ?? 0;
  return active ? account?.voteBallot?.meritocracyBonuses?.[index]?.bonus ?? 0 : 0;
}

const getMaterialCost = (level: any, stamp: any, account: any, reduction = 0, gildedStamp: any, merits?: StampMerits) => {
  const reductionVial = getVialsBonusByEffect(account?.alchemy?.vials, 'material_cost_for_stamps');
  // The parse already multiplied every sigil by the active sigil merit: swap that factor for the what-if one
  const savedSigilBonus = getSigilBonus(account?.alchemy?.p2w?.sigils, 'ENVELOPE_PILE') ?? 0;
  const sigilBonus = merits?.sigil === undefined ? savedSigilBonus
    : savedSigilBonus / (1 + (getMeritocracyBonus(account, SIGIL_MERIT_INDEX) ?? 0) / 100)
    * (1 + meritBonus(account, SIGIL_MERIT_INDEX, merits.sigil) / 100);
  const sigilReduction = (1 / (1 + sigilBonus / 100));
  const stampReducerVal = Math.max(0.1, 1 - reduction / 100);
  const meritocracyBonus = 1 / (1 + meritBonus(account, STAMP_MERIT_INDEX, merits?.stamp) / 100);
  const vialReduction = Math.max(0.1, 1 - (reductionVial / 100));

  const tierExponent = Math.max(0, Math.round(level / stamp?.reqItemMultiplicationLevel) - 1);
  const cost = stamp?.baseMatCost * (gildedStamp ? 0.05 : 1)
    * meritocracyBonus
    * stampReducerVal
    * sigilReduction
    * Math.pow(stamp?.powMatBase, Math.pow(tierExponent, 0.8));

  // The game truncates before and after the vial cut, but skips both past 2b.
  return Math.max(1, cost > 2e9 ? cost * vialReduction : Math.floor(Math.floor(cost) * vialReduction));
}

export const getStampsBonusByEffect = (account: any, effectName: any, character?: any) => {
  return account?.stamps && Object.entries(account?.stamps)?.reduce((final: any, [stampTreeName, stampTree]: any) => {
    const foundStamps = stampTree?.filter(({ effect }: any) => effect?.includes(effectName));
    const sum = foundStamps?.reduce((stampsSum: any, { rawName }: any) => stampsSum + getStampBonus(account, stampTreeName, rawName, character), 0);
    return final + sum;
  }, 0);
}

// The game's StampBonusOfTypeX looks the name up in CustomLists.StampBonusIndex, which is the
// stamp's `stat` column rather than its display effect, and matches it whole. Multikill_Stamp is
// the case where that matters: its stat is "Overkill" while its effect reads "Base_Multikill_Rate".
export const getStampsBonusByStat = (account: any, statName: any, character?: any) => {
  return account?.stamps && Object.entries(account?.stamps)?.reduce((final: any, [stampTreeName, stampTree]: any) => {
    const foundStamps = stampTree?.filter(({ stat }: any) => stat === statName);
    const sum = foundStamps?.reduce((stampsSum: any, { rawName }: any) => stampsSum + getStampBonus(account, stampTreeName, rawName, character), 0);
    return final + sum;
  }, 0);
}

type StampMatch = { effect?: string, stat?: string };

const getMatchingStamps = (account: any, { effect, stat }: StampMatch) =>
  Object.entries(account?.stamps ?? {}).flatMap(([stampTreeName, stampTree]: any) => (stampTree ?? [])
    .filter((stamp: any) => stat ? stamp?.stat === stat : stamp?.effect?.includes(effect))
    .map((stamp: any) => ({ stampTreeName, stamp })));

const stampDisplayName = (stamp: any) => cleanUnderscore(stamp?.displayName) || 'Stamp';

// The breakdown node for a stamp total (getStampsBonusByEffect / getStampsBonusByStat): one line named as the game
// names the stamp, or a Stamps group with a line per stamp when several share the effect.
export const getStampNode = (account: any, match: StampMatch, value: number, character?: any, unit: BreakdownUnit = 'percent'): BreakdownNode => {
  const toLine = unit === 'flat' ? flat : percent;
  const matches = getMatchingStamps(account, match);
  if (matches.length === 1) return toLine(stampDisplayName(matches[0].stamp), value);
  if (!matches.length) return toLine('Stamps', value);
  return sumGroup('Stamps', matches.map(({ stampTreeName, stamp }) =>
    toLine(stampDisplayName(stamp), getStampBonus(account, stampTreeName, stamp?.rawName, character))));
}

// Name for a line that folds the stamp total into a factor: the stamp's own name when only one matches
export const getStampLineName = (account: any, match: StampMatch) => {
  const matches = getMatchingStamps(account, match);
  return matches.length === 1 ? stampDisplayName(matches[0].stamp) : 'Stamps';
}

// game: "StampDoubler" - the Exalted stamp multiplier, in percent.
export const getExaltedStampBonus = (account: any) => {
  const atomBonus = getAtomBonus(account, 'Aluminium_-_Stamp_Supercharger') ?? 0;
  const charmBonusExalted = getCharmBonus(account, 'Jellypick');
  const compassBonus = getCompassBonus(account, 76);
  const armorSetBonus = getArmorSetBonus(account, 'EMPEROR_SET');
  const eventBonus = getEventShopBonus(account, 18);
  const paletteBonus = getPaletteBonus(account, 23);
  const exoticBonus = getExoticMarketBonus(account, 49);
  const exaltedFragmentFound = account?.spelunking?.exaltedFragmentFound;
  const legendBonus = getLegendTalentBonus(account, 36);

  const sushiBonus = getSushiBonus(account, 17);
  // game: (sushi17 + J50 / 100): only the jelly term is divided, so its 1 adds 0.01 here.
  const jellyBonus = getJellyBonus(account, 50) / 100;

  const value = 100 + (atomBonus + charmBonusExalted + compassBonus + armorSetBonus +
    20 * eventBonus + paletteBonus + exoticBonus + exaltedFragmentFound + legendBonus + sushiBonus + jellyBonus);
  return {
    value,
    breakdown: createBreakdown('Exalted Multi', `${notateNumber(1 + value / 100, 'MultiplierInfo')}x`, [
      percent('Base', 100),
      percent('Stamp Supercharger (Atom)', atomBonus),
      percent('Jellypick (Charm)', charmBonusExalted),
      percent('Compass', compassBonus),
      percent('Emperor set', armorSetBonus),
      percent('Event shop', 20 * eventBonus),
      percent('Palette', paletteBonus),
      percent('Exotic market', exoticBonus),
      percent('Exalted fragment', exaltedFragmentFound),
      percent('Legend talent', legendBonus),
      percent('Sushi Station', sushiBonus),
      percent('Jelly Operator', jellyBonus)
    ], { combine: 'additive' })
  };
}

export const getStampBonus = (account: any, stampTree: any, stampName?: any, character?: any) => {
  // In-game display is missing: pristine charm bonus, upgrade vault bonus
  const stampIndex = account?.stamps?.[stampTree]?.findIndex(({ rawName }: any) => rawName === stampName);
  const stamp = account?.stamps?.[stampTree]?.[stampIndex];
  if (!stamp) return 0;
  let toiletPaperPostage = 1, charmBonus = 0;
  if (stamp?.stat?.includes('Eff')) {
    toiletPaperPostage = getTalentBonus(character?.flatStarTalents, 'TOILET_PAPER_POSTAGE')
  }
  if (stampTree !== 'misc') {
    charmBonus = getCharmBonus(account, 'Liqorice_Rolle')
  }
  const isStampExalted = account?.compass?.exaltedStamps?.[stampTree]?.[stampIndex]
  const removeLevelReduction = isJadeBonusUnlocked(account, 'Level_Exemption');
  const exaltedBase = getExaltedStampBonus(account);
  const exaltedBonus = isStampExalted ? 1 + exaltedBase.value / 100 : 1;


  if (stamp?.skillIndex > 0 && !removeLevelReduction) {
    if (stamp?.reqItemMultiplicationLevel > 1) {
      const deficitEff = 3;
      let stampLevel = stamp?.level * (200 / (20 * stamp?.reqItemMultiplicationLevel));
      if (stampLevel > deficitEff) {
        const charSkillLevel = character?.skillsInfoArray?.[stamp?.skillIndex]?.level;
        let lvlDiff = deficitEff + (stampLevel - deficitEff) * Math.pow(charSkillLevel / (stampLevel - deficitEff), 0.75);
        lvlDiff *= 20 * stamp?.reqItemMultiplicationLevel / 200;
        const reducedLevel = Math.floor(Math.min(lvlDiff, stampLevel));
        const finalLevel = Math.min(reducedLevel, stamp?.level);
        return (growth(stamp?.func, finalLevel, stamp?.x1, stamp?.x2, false) ?? 0)
          * (stamp?.multiplier || 1)
          * (toiletPaperPostage || 1)
          * (1 + charmBonus / 100)
          * exaltedBonus;
      }
    }
  }

  let upgradeVaultMulti = 0;
  if (stamp?.stat === 'BaseDmg' || stamp?.stat === 'BaseHP' || stamp?.stat === 'BaseAcc' || stamp?.stat === 'BaseDef') {
    upgradeVaultMulti = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 16);
  }
  return (growth(stamp?.func, stamp?.level, stamp?.x1, stamp?.x2, false) ?? 0)
    * (stamp?.multiplier || 1)
    * (toiletPaperPostage || 1)
    * (1 + charmBonus / 100)
    * (1 + upgradeVaultMulti / 100)
    * exaltedBonus;
}

export const applyStampsMulti = (stamps: any, multiplier: any) => {
  return Object.entries(stamps).reduce((res, [stampCategory, stamps]: any) => {
    let updatedStamps = stamps;
    if (stampCategory !== 'misc') {
      updatedStamps = stamps?.map((stamp: any) => ({ ...stamp, multiplier }));
    }
    return { ...res, [stampCategory]: updatedStamps };
  }, {});
}

export const calcStampLevels = (allStamps: any) => {
  if (!allStamps) return 0;
  return Object.values(allStamps)?.reduce((res: any, stamps: any) => res + stamps?.reduce((stampsLevels: any, { level }: any) => stampsLevels + level, 0), 0);
};

export const calcStampCollected = (allStamps: any) => {
  if (!allStamps) return 0;
  return Object.values(allStamps)?.reduce((res: any, stamps: any) => res + stamps?.reduce((stampsCollected: any, { level }: any) => stampsCollected + (level > 0
    ? 1
    : 0), 0), 0)
}

export const unobtainableStamps = (['Stat_Wallstree_Stamp', 'SpoOoky_Stamp', 'Prayday_Stamp', 'Shiny_Crab_Stamp',
  'Talent_I_Stamp', 'Talent_V_Stamp', 'Gear_Stamp'] as any).toSimpleObject();