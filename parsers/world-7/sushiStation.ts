import { getOreMuncherMulti } from '@parsers/world-1/oreMunchers';
import { cleanUnderscore, gameFill, tryToParse, lavaLog, lavaLog2, GAME_LN10 } from '@utility/helpers';
import { sumSaveArray } from '@parsers/world-7/saveTotals';
import { additiveGroup, createBreakdown, flat, multiplier, percent, productGroup, sourceName } from '@parsers/breakdown';
import { artifacts, gameTables, oreMunchers, researchGridSquares, research as researchData, superbitsUpgrades, sushiUpgrades as sushiUpgradesData } from '@website-data';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getResearchGridBonus } from '@parsers/world-7/research';
import { getMineheadBonusQTY } from '@parsers/world-7/minehead';
import { getAtomBonus } from '@parsers/world-3/atomCollider';
import { isSuperbitUnlocked } from '@parsers/world-5/gaming';
import { isBundlePurchased, getEventShopBonus } from '@parsers/misc';
import { getButtonBonus } from '@parsers/world-7/button';
import { getJellyBonus } from '@parsers/world-7/jellyOperator';
import { DOUBLER_SPELUNK_ROW, getDoublerMulti, isDoublerEligible } from '@parsers/world-7/menagerie';

// The highest sushi tier index: research row 30 is the game's sushi name table, one entry per
// tier, so the last valid index is its length - 1.
// game: "MaxTier" (a literal there; the name table here follows it)
const MAX_TIER = ((researchData as any[])?.[30]?.length ?? 1) - 1;

// game: the board is 15 columns of 8 slots, a fireplace under each column
const SUSHI_SLOTS = 120;
// game: 10 slots to start, one more per level of Sushi Slot (0) and the Hot (14), Cold (15) and Milktoast (16) Slots
const BASE_SUSHI_SLOTS = 10;
const SLOT_UPGRADES = [0, 14, 15, 16];

// game: SushiStuff("KnowledgeXP_req")
const getKnowledgeXpReq = (level: number) => (3 + (level + Math.pow(level, 1.5))) * Math.pow(1.5, Math.max(0, level - 2));
// The level and leftover EXP once the Knowledge tab spends the banked EXP (it levels one step at a time, any number)
const getKnowledgeAfterOpen = (level: number, xp: number) => {
  let openLevel = level;
  let openXp = xp;
  for (let i = 0; i < 1000 && openXp >= getKnowledgeXpReq(openLevel); i++) {
    openXp -= getKnowledgeXpReq(openLevel);
    openLevel += 1;
  }
  return { openLevel, openXp, openXpReq: getKnowledgeXpReq(openLevel), pendingLevels: openLevel - level };
};
const SUSHI_COLUMNS = 15;

const SUSHI_URL = '/account/world-7/sushi-station';
const SUSHI_BOARD_LINK = { url: SUSHI_URL, tab: 'Sushi' };
const SUSHI_UPGRADES_LINK = { url: SUSHI_URL, tab: 'Upgrades' };
const SUSHI_KNOWLEDGE_LINK = { url: SUSHI_URL, tab: 'Sushi Bonuses' };

// game: "SushiStuff:FuelCost", the fuel to cook a tier
const getNextFuelCost = (tier: number) => (tier === 5 ? 176 : 10 * Math.pow(1.83, tier) - Math.pow(tier, 2));

const getRawSushi = (idleonData: any) => {
  const raw = tryToParse(idleonData?.Sushi) || idleonData?.Sushi;
  return Array.isArray(raw) ? raw : [];
};

// Both the spark and overtuned multis are `coefficient * ln(raw / scale)` percentages, and the
// game renders them as Math.round(100 * (1 + pct / 100)) / 100 - so the displayed multiplier
// ticks up every whole percent. Inverting gives the raw amount each next tick needs.
const SPARK_COEFFICIENT = 0.2 / Math.log(2) + 1 / GAME_LN10;
const OVERTUNED_COEFFICIENT = 5 / Math.log(2) + 10 / GAME_LN10;

const getNextBreakpoints = (currentPct: number, coefficient: number, scale: number, raw: number, perHr: number,
                            hoursOffset = 0, count = 3) => {
  const nextStep = Math.floor(currentPct + 0.5) + 1;
  return Array.from({ length: count }, (_, i) => {
    const step = nextStep + i;
    const required = scale * Math.exp((step - 0.5) / coefficient);
    const remaining = Math.max(0, required - raw);
    return {
      multi: (100 + step) / 100,
      required,
      remaining,
      hours: perHr > 0 ? hoursOffset + remaining / perHr : null
    };
  });
};

// game: "SushiStuff:UpgradeQTY" (2x when a Menagerie doubler sits on it, Spelunk[52])
const getUpgradeQTY = (idleonData: any, upgradeLevels: number[], idx: number) => {
  const upgrade = (sushiUpgradesData as any)?.[idx];
  if (!upgrade) return 0;
  const bonusPerLevel = Number(upgrade?.[3]) || 0;
  const level = Number(upgradeLevels?.[idx]) || 0;
  return getDoublerMulti(idleonData, DOUBLER_SPELUNK_ROW.sushi, idx) * bonusPerLevel * level;
};

const getUpgLvREQ = (t: number) => {
  return Math.floor(1 + (Math.min(2, t) + Math.min(4, t) + (3 * t
    - Math.max(0, t - 4) - Math.max(0, t - 8)
    + (Math.floor(t / 6) + Math.floor(t / 17)))));
};

export const getSushiStation = (idleonData: any, account: any) => {
  const raw = getRawSushi(idleonData);
  const unlocked = raw.length > 0;

  const slotTiers: number[] = raw[0] ?? [];
  const slotEffects: number[] = raw[1] ?? [];
  const upgradeLevels: number[] = raw[2] ?? [];
  const fireplaceTypes: number[] = raw[3] ?? [];
  const miscState: number[] = raw[4] ?? [];
  const uniqueSushiTracking: number[] = raw[5] ?? [];
  const knowledgeXP: number[] = raw[6] ?? [];
  const knowledgeLevels: number[] = raw[7] ?? [];

  // Misc state
  const fuel = Number(miscState[0]) || 0;
  const overtunedValue = Number(miscState[1]) || 0;
  const sparks = Number(miscState[2]) || 0;
  const bucks = Number(miscState[3]) || 0;
  const shakerUses = [
    Number(miscState[5]) || 0,
    Number(miscState[6]) || 0,
    Number(miscState[7]) || 0
  ];
  // Combo Meter (2.3.530, upgrade 39): combining sushi builds a combo, and the best one ever
  // reached pays a permanent Bucks multiplier. Cooking new sushi or stalling ends the combo.
  const bestCombo = Number(miscState[8]) || 0;
  const comboUnlocked = (Number(upgradeLevels?.[39]) || 0) >= 1;

  // Unique sushi count (consecutive discovered types)
  let uniqueSushi = 0;
  for (let i = 0; i <= MAX_TIER; i++) {
    if ((uniqueSushiTracking[i] ?? -1) >= 0) {
      uniqueSushi = i + 1;
    } else {
      break;
    }
  }

  // Static data references
  const sushiNames: string[] = (researchData as any)?.[30] ?? [];
  const upgradeOrdering: number[] = (researchData as any)?.[32] ?? [];
  const knowledgeCategories: number[] = (researchData as any)?.[33] ?? [];
  const knowledgeCategoryDescriptions: string[] = (researchData as any)?.[34] ?? [];
  const knowledgeBonusValues: number[] = (researchData as any)?.[35] ?? [];
  const rogDescriptions: string[] = (researchData as any)?.[36] ?? [];
  const rogValues: number[] = (researchData as any)?.[37] ?? [];

  // Bundle bonus
  const bonVBundle = isBundlePurchased(account, 'bon_v') ? 1 : 0;
  const banJBundle = isBundlePurchased(account, 'ban_j') ? 1 : 0;

  // --- Knowledge ---
  const getKnowledgeBonusSpecific = (sushiIdx: number) => {
    const categoryIdx = Number(knowledgeCategories?.[sushiIdx]) || 0;
    const bonusVal = Number(knowledgeBonusValues?.[categoryIdx]) || 0;
    const knowledgeLv = Number(knowledgeLevels?.[sushiIdx]) || 0;
    const uniqueTrack = Number(uniqueSushiTracking?.[sushiIdx]) || 0;
    return Math.max(0, bonusVal * knowledgeLv * Math.min(2, 1 + uniqueTrack) * (1 + sushiIdx / 30));
  };

  // Knowledge totals by category
  const numCategories = (researchData as any)?.[34]?.length ?? 0;
  const knowledgeTotals: number[] = new Array(Math.max(numCategories, 11)).fill(0);
  for (let i = 0; i <= MAX_TIER; i++) {
    const cat = Number(knowledgeCategories?.[i]) || 0;
    knowledgeTotals[cat] += getKnowledgeBonusSpecific(i);
  }

  // --- Upgrades ---
  const upgrades = upgradeOrdering?.map((upgIdx: any, visualPos: number) => {
    const idx = Number(upgIdx) || 0;
    const upgrade = (sushiUpgradesData as any)?.[idx];
    if (!upgrade) return null;
    const level = Number(upgradeLevels?.[idx]) || 0;
    const maxLevel = Number(upgrade?.[1]) || 0;
    const costExponent = Number(upgrade?.[2]) || 1;
    const bonusPerLevel = Number(upgrade?.[3]) || 0;
    const costDN = Number(upgrade?.[4]) || 0;
    const name = String(upgrade?.[0] ?? `Upgrade_${visualPos}`).replace(/_/g, ' ');
    const doubled = getDoublerMulti(idleonData, DOUBLER_SPELUNK_ROW.sushi, idx) > 1;
    const upgradeQTY = getUpgradeQTY(idleonData, upgradeLevels, idx);
    const rawDesc = upgrade?.slice?.(5)?.join?.(' ') ?? '';
    const formatDesc = (qty: number) => rawDesc
      .replace(/_/g, ' ')
      .replace(/\{/g, gameFill(qty, 'Comma'))
      .replace(/\}/g, gameFill(1 + qty / 100, 'MultiplierInfo'));
    const desc = formatDesc(upgradeQTY);
    const doublerEligible = isDoublerEligible('sushi', idx);
    const doubledDescription = doublerEligible && !doubled && upgradeQTY > 0 ? formatDesc(2 * upgradeQTY) : null;

    // UpgCost calculation
    const upgQTY36 = getUpgradeQTY(idleonData, upgradeLevels, 36);
    const rogDiscount = Math.max(getSushiBonus(account, 26), getSushiBonus(account, 44));
    const knowledgeDiscount = knowledgeTotals[6] ?? 0;
    const cost = Math.max(0.1, costDN || 1)
      * (5 + visualPos + Math.pow(Math.max(0, visualPos - 1), 2))
      * Math.pow(1.5 + Math.max(0, visualPos - 3) / 16, Math.max(0, visualPos - 4))
      * Math.pow(1.3, Math.max(0, visualPos - 20))
      * (1 / (1 + upgQTY36 / 100))
      * Math.max(0.1, 1 - rogDiscount / 100)
      * (1 / (1 + knowledgeDiscount / 100))
      * (1 / (1 + getJellyBonus(account, 18) / 100))
      * Math.pow(costExponent, level);

    return {
      name,
      description: desc,
      level,
      maxLevel: maxLevel > 998 ? Infinity : maxLevel,
      cost,
      costExponent,
      bonusPerLevel,
      doubled,
      doublerEligible,
      doubledDescription,
      upgradeQTY,
      lvReq: getUpgLvREQ(visualPos),
      visualIndex: visualPos,
      upgradeIndex: idx
    };
  }).filter(Boolean) ?? [];

  // --- Fuel ---
  const fuelCap = (200 + (knowledgeTotals[3] ?? 0))
    * (1 + Math.min(1, bonVBundle))
    * (1 + 9 * getEventShopBonus(account, 66))
    * (1 + (getUpgradeQTY(idleonData, upgradeLevels, 1) + getUpgradeQTY(idleonData, upgradeLevels, 2)
      + getUpgradeQTY(idleonData, upgradeLevels, 3) + getUpgradeQTY(idleonData, upgradeLevels, 4)
      + getUpgradeQTY(idleonData, upgradeLevels, 5)) / 100)
    * (1 + (Number(upgradeLevels?.[2]) || 0) / 100)
    * (1 + (Number(upgradeLevels?.[3]) || 0) / 100)
    * (1 + (Number(upgradeLevels?.[4]) || 0) / 100)
    * (1 + (Number(upgradeLevels?.[5]) || 0) / 100);

  // Fireplace spark multi
  const fireplaceSparkMulti = sparks > 0
    ? 0.2 * lavaLog2(sparks) + lavaLog(sparks)
    : 0;

  // Each purple (Potassium) fireplace generates 1 spark per second
  const potassiumCount = fireplaceTypes.slice(0, 15).filter((type: number) => type === 4).length;
  const sparksPerHr = 3600 * potassiumCount;

  // Orange fire sum (for fuel gen)
  let orangeFireSum = 0;
  for (let i = 0; i < 120; i++) {
    if ((slotTiers[i] ?? -1) >= 0 && fireplaceTypes[i % 15] === 0) {
      const fireplaceEffBase = (1 + (knowledgeTotals[9] ?? 0) / 100)
        * (1 + fireplaceSparkMulti / 100);
      orangeFireSum += ((slotTiers[i] ?? 0) + 1) * fireplaceEffBase;
    }
  }

  const fuelGen = 50
    * (1 + Math.min(1, bonVBundle))
    * (1 + (getUpgradeQTY(idleonData, upgradeLevels, 8) + getUpgradeQTY(idleonData, upgradeLevels, 9)
      + getUpgradeQTY(idleonData, upgradeLevels, 10) + getUpgradeQTY(idleonData, upgradeLevels, 11)
      + getUpgradeQTY(idleonData, upgradeLevels, 12)) / 100)
    * (1 + orangeFireSum / 100)
    * (1 + (knowledgeTotals[4] ?? 0) / 100)
    * (1 + getKnowledgeBonusSpecific(27) / 100)
    * (1 + getKnowledgeBonusSpecific(36) / 100)
    * (1 + getKnowledgeBonusSpecific(45) / 100)
    * (1 + (Number(upgradeLevels?.[9]) || 0) / 100)
    * (1 + (Number(upgradeLevels?.[10]) || 0) / 100)
    * (1 + (Number(upgradeLevels?.[11]) || 0) / 100)
    * (1 + (Number(upgradeLevels?.[12]) || 0) / 100);

  // --- Currency ---
  const overtunedMulti = overtunedValue > 1e6
    ? 5 * lavaLog2(overtunedValue / 1e6) + 10 * lavaLog(overtunedValue / 1e6)
    : 0;

  // Overtuned Fuel (upgrade 28) converts every point of fuel generated while at max capacity,
  // so once fuel sits at the cap the whole fuel generation feeds the overtuned total.
  const overtunedUnlocked = (Number(upgradeLevels?.[28]) || 0) >= 1;
  const overtunedPerHr = overtunedUnlocked ? fuelGen : 0;
  const hoursToFuelCap = fuelGen > 0 && fuel < fuelCap ? (fuelCap - fuel) / fuelGen : 0;

  // Currency multiplier - full formula matching game's customBlock_SushiStuff("CurrencyMulti")
  const arcadeBonus67 = getArcadeBonus(account?.arcade?.shop, 'Sushi_Bucks')?.bonus ?? 0;
  const superbit67 = isSuperbitUnlocked(account, (superbitsUpgrades as any)?.[67]?.name) ? 1 : 0;
  const researchGrid189 = getResearchGridBonus(account, 189, 0) ?? 0;
  const mineheadBonus11 = getMineheadBonusQTY(account, 11) ?? 0;
  const atomBonus14 = getAtomBonus(account, 'Phosphorus_-_Sushi_Bucks_Generator') ?? 0;
  const sailingArt39 = Number(account?.sailing?.artifacts?.[39]?.acquired) || 0;

  const eventShopBonus45 = getEventShopBonus(account, 45);
  // game: "ComboMulti" - min(10, best^0.3) from the early curve, plus a second term that approaches
  // +90 as the best combo runs away past 1500, so the whole thing tops out just under 101x.
  const comboOverflow = Math.max(0, bestCombo - 1500);
  const comboMulti = 1 + Math.min(10, Math.pow(bestCombo, 0.3))
    + (comboOverflow / (20000 + comboOverflow)) * 90;
  // game: "SushiStuff:CurrencyMulti"
  const currencyMulti = (1 + arcadeBonus67 / 100)
    * getOreMuncherMulti(account, 3, 2)
    * (1 + (100 * eventShopBonus45) / 100)
    * comboMulti
    * Math.pow(1.1, uniqueSushi)
    * (1 + Math.min(1, bonVBundle))
    * (1 + (getUpgradeQTY(idleonData, upgradeLevels, 30) + getUpgradeQTY(idleonData, upgradeLevels, 31)
      + getUpgradeQTY(idleonData, upgradeLevels, 32) + getUpgradeQTY(idleonData, upgradeLevels, 33)
      + getUpgradeQTY(idleonData, upgradeLevels, 34) + 100 * superbit67) / 100)
    * (1 + (knowledgeTotals[0] ?? 0) / 100)
    * (1 + researchGrid189 / 100)
    * (1 + getUpgradeQTY(idleonData, upgradeLevels, 40) / 100)
    * Math.max(1, Math.min(1.25, 1 + mineheadBonus11 / 100))
    * (1 + (getUpgradeQTY(idleonData, upgradeLevels, 41) + getUpgradeQTY(idleonData, upgradeLevels, 43)) / 100)
    * (1 + overtunedMulti / 100)
    * (1 + atomBonus14 / 100)
    * (1 + getButtonBonus(account, 2) / 100)
    * (1 + banJBundle)
    * (1 + (100 * sailingArt39) / 100);

  // Currency per tier
  const getCurrencyPerTier = (tier: number) => {
    if (tier < 0) return 0;
    if (tier < 10) {
      return Number('1 3 8 20 50 115 250 560 1220 2650'.split(' ')[tier]) || 0;
    }
    if (tier < 16) return Math.pow(2.46 - tier / 100, tier) + (5 * tier + Math.pow(tier, 2));
    return Math.pow(2.31, tier);
  };

  // Slot effect & fireplace effect helpers
  const slotEffectBase = 1 + (knowledgeTotals[8] ?? 0) / 100;
  const fireplaceEffectBase = (1 + (knowledgeTotals[9] ?? 0) / 100)
    * (1 + fireplaceSparkMulti / 100);

  // game: the upgrade panel's $ (each upgrade's own line). 识 and 蒲 are the font's overtuned fuel and spark art.
  const panelAmount = (value: number, rule: number, options?: { whole: boolean }) => gameFill(value, rule < 1e7 ? 'Comma' : 'Big', options);
  const panelMulti = (percent: number) => gameFill(1 + percent / 100, 'Small');
  const getUpgradeDollar = (idx: number, qty: number): string => {
    if (gameTables.sushiJoinedIds.includes(idx)) return panelMulti(Number(upgradeLevels?.[idx]) || 0);
    if (idx === 6) return `${Math.round(qty) + 1}`;
    if (idx === 8) return `${panelAmount(fuelGen, fuelGen)} Fuel/hr. Max Cap is ${panelAmount(fuelCap, fuelGen, { whole: true })}`;
    if (idx === 14) return panelMulti(50 * slotEffectBase);
    if (idx === 15) return gameFill(0.2 * slotEffectBase, 'Small');
    if (idx === 16) return gameFill(slotEffectBase, 'Small');
    if (idx === 22) return `${Math.round(1 + qty)}`;
    if (idx === 25) return `You have: ${gameFill(sparks, 'Big')} Sparks. This boosts all Fireplace bonuses by ${panelMulti(fireplaceSparkMulti)}x`;
    if (idx === 26) return panelMulti(100 * fireplaceEffectBase);
    if (idx === 27) return panelMulti(150 * fireplaceEffectBase);
    if (idx === 28) return `You have: ${gameFill(overtunedValue, 'Big')} Overtuned Fuel. This boosts all Bucks gained by ${panelMulti(overtunedMulti)}x`;
    if (idx === 29) return `${Math.max(0, uniqueSushi - 6)}`;
    if (idx === 36) return gameFill(100 * (1 - 1 / (1 + qty / 100)), 'Small');
    if (idx === 37) return gameFill(1 + qty / 10, 'Small');
    return '$';
  };
  const fillUpgradeText = (text: string, idx: number, qty: number) => text.replace('$', () => getUpgradeDollar(idx, qty))
    .replace(/识/g, 'Overtuned Fuel').replace(/蒲/g, ' Spark');

  // Currency per slot
  const getCurrencyPerSlot = (slotIdx: number) => {
    const tier = slotTiers[slotIdx] ?? -1;
    if (tier < 0) return 0;
    let multi = 1;
    if ((slotEffects[slotIdx] ?? -1) === 1) {
      multi *= (1 + 50 * slotEffectBase / 100);
    }
    if ((fireplaceTypes[slotIdx % 15] ?? -1) === 1) {
      multi *= (1 + 150 * fireplaceEffectBase / 100);
    }
    return multi * currencyMulti * getCurrencyPerTier(tier);
  };

  // Total currency per hour
  let currencyPerHR = 0;
  for (let i = 0; i < SUSHI_SLOTS; i++) {
    if ((slotTiers[i] ?? -1) >= 0) {
      currencyPerHR += getCurrencyPerSlot(i);
    }
  }

  // The board without the multis: what its sushi make alone, then with their Hot Slots, then with Barium fires too
  const board = { base: 0, withSlots: 0, withFires: 0 };
  for (let i = 0; i < SUSHI_SLOTS; i++) {
    const base = getCurrencyPerTier(slotTiers[i] ?? -1);
    const withSlot = base * (slotEffects[i] === 1 ? 1 + 50 * slotEffectBase / 100 : 1);
    board.base += base;
    board.withSlots += withSlot;
    board.withFires += withSlot * (fireplaceTypes[i % SUSHI_COLUMNS] === 1 ? 1 + 150 * fireplaceEffectBase / 100 : 1);
  }
  const upgradeLine = (idx: number) => percent(cleanUnderscore((sushiUpgradesData as any)?.[idx]?.[0]) ?? `Upgrade ${idx}`,
    getUpgradeQTY(idleonData, upgradeLevels, idx), { link: SUSHI_UPGRADES_LINK });
  const currencyPerHRBreakdown = createBreakdown('Bucks per hour', currencyPerHR, [
    productGroup('Sushi on your board', [
      flat('Sushi', board.base),
      multiplier('Hot Slots', board.base > 0 ? board.withSlots / board.base : 1, { link: SUSHI_BOARD_LINK }),
      multiplier('Barium fireplaces', board.withSlots > 0 ? board.withFires / board.withSlots : 1, { link: SUSHI_BOARD_LINK })
    ], { unit: 'flat' }),
    productGroup('Sushi Station', [
      multiplier('Unique sushi', Math.pow(1.1, uniqueSushi), { link: SUSHI_BOARD_LINK }),
      multiplier('Combo Meter', comboMulti, { link: SUSHI_UPGRADES_LINK }),
      multiplier('Knowledge', 1 + (knowledgeTotals[0] ?? 0) / 100, { link: SUSHI_KNOWLEDGE_LINK }),
      multiplier('Overtuned Fuel', 1 + overtunedMulti / 100, { link: SUSHI_UPGRADES_LINK }),
      additiveGroup('Customer Surcharge', [
        ...[30, 31, 32, 33, 34].map(upgradeLine),
        percent(sourceName('Superbit', (superbitsUpgrades as any)?.[67]?.name), 100 * superbit67)
      ]),
      additiveGroup('No Tax on Tips', [upgradeLine(40)]),
      additiveGroup('Wage Meter and Tier Vision', [41, 43].map(upgradeLine))
    ]),
    productGroup('Other sources', [
      multiplier('Arcade (Sushi Bucks)', 1 + arcadeBonus67 / 100),
      multiplier('Event Shop', 1 + eventShopBonus45),
      multiplier(sourceName('Ore muncher', (oreMunchers as any)?.[3]?.[2]?.name), getOreMuncherMulti(account, 3, 2)),
      multiplier("Bundle (Kelp N' Roll Pack)", 1 + bonVBundle),
      multiplier('Bundle (Gelatinous Pack)', 1 + banJBundle),
      multiplier('Button', 1 + getButtonBonus(account, 2) / 100),
      multiplier(sourceName('Research Grid', (researchGridSquares as any)?.[189]?.name), 1 + researchGrid189 / 100),
      multiplier('Minehead (max 1.25x)', Math.max(1, Math.min(1.25, 1 + mineheadBonus11 / 100))),
      multiplier('Atom (Phosphorus)', 1 + atomBonus14 / 100),
      multiplier(sourceName('Artifact', (artifacts as any)?.[39]?.name), 1 + sailingArt39)
    ])
  ]);

  // --- Slots ---
  const slots = Array.from({ length: SUSHI_SLOTS }, (_, i) => {
    const tier = slotTiers[i] ?? -1;
    return {
      tier,
      slotEffect: slotEffects[i] ?? -1,
      fireplaceType: fireplaceTypes[i % SUSHI_COLUMNS] ?? -1,
      currencyPerSlot: tier >= 0 ? getCurrencyPerSlot(i) : 0
    };
  });

  // --- Cooking ---
  const maxCookTier = Math.round(getUpgradeQTY(idleonData, upgradeLevels, 6));
  const bonusCookTierPCT = getUpgradeQTY(idleonData, upgradeLevels, 7) + (knowledgeTotals[2] ?? 0);
  const perfectOdds = (idx: number) =>
    ((0.6 * Math.pow(0.81, idx)) / (1 + idx / 8))
    * (1 + (knowledgeTotals[10] ?? 0) / 100);

  // --- Knowledge per sushi type ---
  const knowledge = sushiNames.map((name: string, i: number) => {
    const cat = Number(knowledgeCategories?.[i]) || 0;
    const bonus = getKnowledgeBonusSpecific(i);
    const catDesc = String(knowledgeCategoryDescriptions?.[cat] ?? '')
      .replace(/_/g, ' ')
      .replace(/\{/g, gameFill(bonus, 'Comma'))
      .replace(/\}/g, gameFill(1 + bonus / 100, 'MultiplierInfo'))
      .replace(/\^/g, gameFill(bonus, 'Comma'));
    return {
      name: String(name ?? '').replace(/_/g, ' '),
      rawName: name,
      level: Number(knowledgeLevels?.[i]) || 0,
      xp: Number(knowledgeXP?.[i]) || 0,
      xpReq: getKnowledgeXpReq(Number(knowledgeLevels?.[i]) || 0),
      // The game spends banked EXP into levels only while its Knowledge tab is open: what the tab will reach
      ...getKnowledgeAfterOpen(Number(knowledgeLevels?.[i]) || 0, Number(knowledgeXP?.[i]) || 0),
      bonusSpecific: bonus,
      bonusDescription: catDesc,
      category: cat,
      discovered: (uniqueSushiTracking[i] ?? -1) >= 0,
      perfecto: (uniqueSushiTracking[i] ?? 0) >= 1,
      perfectOdds: (uniqueSushiTracking[i] ?? 0) >= 1 ? undefined : perfectOdds(i),
      highestTier: uniqueSushiTracking[i] ?? -1
    };
  });

  // --- Knowledge summary (aggregate bonuses per category) ---
  const knowledgeSummary = knowledgeCategoryDescriptions.map((desc: string, i: number) => {
    const total = knowledgeTotals[i] ?? 0;
    const label = String(desc ?? '')
      .replace(/_/g, ' ')
      .replace(/\{/g, gameFill(total, 'Comma'))
      .replace(/\}/g, gameFill(1 + total / 100, 'MultiplierInfo'))
      .replace(/\^/g, gameFill(total, 'Comma'));
    const sources: { index: number; name: string; bonus: number; level: number; perfecto: boolean }[] = [];
    for (let s = 0; s <= MAX_TIER; s++) {
      if ((Number(knowledgeCategories?.[s]) || 0) === i && (uniqueSushiTracking[s] ?? -1) >= 0) {
        sources.push({
          index: s,
          name: String(sushiNames[s] ?? '').replace(/_/g, ' '),
          bonus: getKnowledgeBonusSpecific(s),
          level: Number(knowledgeLevels?.[s]) || 0,
          perfecto: (uniqueSushiTracking[s] ?? 0) >= 1
        });
      }
    }
    return { label, value: total, category: i, sources };
  });

  // --- Rest of game bonuses ---
  const rogBonuses = rogDescriptions?.map((desc: string, i: number) => {
    const rawVal = Number(rogValues?.[i]) || 0;
    const bonusDesc = String(desc ?? '')
      .replace(/_/g, ' ')
      .replace(/\{/g, gameFill(rawVal, 'Comma'))
      .replace(/\}/g, gameFill(1 + rawVal / 100, 'MultiplierInfo'))
      .replace(/@/g, '\n');
    return {
      index: i,
      name: String(sushiNames[i] ?? '').replace(/_/g, ' '),
      description: bonusDesc,
      value: uniqueSushi > i ? rawVal : 0,
      rawValue: rawVal,
      unlocked: uniqueSushi > i
    };
  }) ?? [];

  const nextUnperfectedIdx = knowledge.findIndex(k => k.discovered && !k.perfecto);

  // --- Fireplaces ---
  const fireplaces = Array.from({ length: SUSHI_COLUMNS }, (_, i) => {
    const type = fireplaceTypes[i] ?? -1;
    return { index: i, type, active: type >= 0 };
  });

  return {
    unlocked,
    uniqueSushi,
    nextFuelCost: getNextFuelCost(uniqueSushi),
    // Past the cap, the game moves the rest into Overtuned (when owned) and sets fuel to the cap the next time the
    // station draws, so the save can hold more than the cap
    fuel: { current: Math.min(fuel, fuelCap), stored: fuel, overCap: Math.max(0, fuel - fuelCap), cap: fuelCap, generation: fuelGen },
    currency: {
      bucks, currencyMulti, currencyPerHR, currencyPerHRBreakdown, overtunedMulti,
      combo: {
        best: bestCombo,
        multi: comboMulti,
        unlocked: comboUnlocked
      },
      overtuned: {
        value: overtunedValue,
        multi: overtunedMulti,
        perHr: overtunedPerHr,
        unlocked: overtunedUnlocked,
        hoursToFuelCap,
        nextBreakpoints: getNextBreakpoints(overtunedMulti, OVERTUNED_COEFFICIENT, 1e6, overtunedValue,
          overtunedPerHr, hoursToFuelCap)
      }
    },
    sparks,
    sparkBonus: {
      multi: fireplaceSparkMulti,
      perHr: sparksPerHr,
      potassiumCount,
      nextBreakpoints: getNextBreakpoints(fireplaceSparkMulti, SPARK_COEFFICIENT, 1, sparks, sparksPerHr)
    },
    slots,
    slotsOwned: Math.min(SUSHI_SLOTS, BASE_SUSHI_SLOTS + SLOT_UPGRADES.reduce((sum, idx) => sum + (Number(upgradeLevels?.[idx]) || 0), 0)),
    upgrades: upgrades.map((upgrade: any) => ({
      ...upgrade,
      description: fillUpgradeText(upgrade.description, upgrade.upgradeIndex, upgrade.upgradeQTY),
      doubledDescription: upgrade.doubledDescription
        ? fillUpgradeText(upgrade.doubledDescription, upgrade.upgradeIndex, 2 * upgrade.upgradeQTY)
        : null
    })),
    knowledge,
    knowledgeTotals,
    rogBonuses,
    fireplaces,
    sushiCooking: {
      maxCookTier,
      bonusCookTierPCT,
      perfectOdds: nextUnperfectedIdx >= 0 ? perfectOdds(nextUnperfectedIdx) : 0,
      nextUnperfectedIdx
    },
    knowledgeSummary,
    shakerUses,
    // the leaderboard totals: Sushi[2] upgrades, Sushi[7] knowledge, Sushi[5] >= 1 perfectos
    saveTotals: {
      upgradeLevels: sumSaveArray(upgradeLevels),
      knowledgeLevels: sumSaveArray(knowledgeLevels),
      perfectos: Array.isArray(uniqueSushiTracking) ? uniqueSushiTracking.filter((value) => Number(value) >= 1).length : 0
    },
  };
};

/**
 * Returns the Rest of game (sushi) bonus value for a given index.
 * Game: customBlock_SushiStuff("RoG_BonusQTY", index, 0)
 * If uniqueSushi > index, returns research[37][index]; else 0.
 */
// game: "SushiStuff:RoG_BonusQTY"
export const getSushiBonus = (account: any, index: number): number => {
  const uniqueSushi = account?.sushiStation?.uniqueSushi ?? 0;
  if (uniqueSushi <= index) return 0;
  return Number((researchData as any)?.[37]?.[index]) || 0;
};
