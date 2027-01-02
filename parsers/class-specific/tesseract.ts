import { commaNotation, gameFill, lavaLog, lavaLog2, notateNumber, tryToParse } from '@utility/helpers';
import { getFilteredPortals, getMultiCharDoorLock } from '@parsers/portals';
import { liveEntries } from '@parsers/catalog';
import { mapEnemiesArray, mapPortals, monsterCoinQuantity, monsters, tesseract, items, gameTables } from '@website-data';
import { CLASSES, getCharacterByHighestTalent, getTalentBonus, getHighestTalentAcrossCharacters, ownTalentLine } from '@parsers/talents';
import { getStatsFromGear } from '@parsers/items';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getJewelBonus } from '@parsers/world-4/lab';
import { bubbleLineName, getBubbleBonus } from '@parsers/world-2/alchemy';
import { getLoreBossBonus } from '@parsers/world-7/spelunking';
import { getMeritocracyBonus } from '@parsers/world-2/voteBallot';
import { getEmperorBonus } from '@parsers/world-6/emperor';
import { getCharmBonus } from '@parsers/world-6/sneaking';
import { hasItemDropped, isBundlePurchased, getMasterclassCostReduction, getAllMasterclassDropz } from '@parsers/misc';
import { getOptimizedGenericUpgrades } from '@parsers/genericUpgradeOptimizer';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getPaletteBonus } from '@parsers/world-5/gaming';
import { getExoticMarketBonus } from '@parsers/world-6/farming';
import { companionLineName, isCompanionBonusActive } from '@parsers/misc';
import { getSushiBonus } from '@parsers/world-7/sushiStation';
import { getJellyBonus } from '@parsers/world-7/jellyOperator';
import { additiveGroup, createBreakdown, flat, multiplier, NUMBERED_GROUP, percent, sumGroup } from '@parsers/breakdown';
import { formLines } from '@parsers/class-specific/formBreakdown';
import { OPT } from '@parsers/accountOptions';

export const tachyonNames = {
  0: 'Purple',
  1: 'Brown',
  2: 'Green',
  3: 'Red',
  4: 'Silver',
  5: 'Gold'
};

export const TESSERACT_UPGRADE_CATEGORIES = {
  damage: {
    name: 'Damage',
    stats: ['damage'],
    upgradeIndices: [0, 4, 6, 12, 15, 24, 31, 36, 42, 50, 53, 39, 49, 54]
  },
  accuracy: {
    name: 'Accuracy',
    stats: ['accuracy'],
    upgradeIndices: [1, 9, 19, 22, 27, 38, 44, 52, 55, 39, 49, 54]
  },
  defence: {
    name: 'Defence',
    stats: ['defence'],
    upgradeIndices: [2, 11, 22, 29, 44, 46, 55, 39, 49, 54, 41]
  },
  crit: {
    name: 'Crit',
    stats: ['critPct', 'critDamage'],
    upgradeIndices: [8, 14, 39, 49, 54]
  },
  attackSpeed: {
    name: 'Attack Speed',
    stats: ['attackSpeed'],
    upgradeIndices: [21, 39, 49, 54]
  },
  tachyons: {
    name: 'Extra Tachyons',
    stats: ['tachyons'],
    // 39 multiplies 17, 34 and 56 (game ArcaneUpgBonus)
    upgradeIndices: [17, 34, 56, 39]
  }
};

export const mapBonusNames = {
  0: 'DR',
  1: 'EXP',
  2: 'AFK'
}

export const getTesseract = (idleonData: any, characters: any[], account: any, _unused3?: any) => {
  const tachyons = Object.entries(tachyonNames).map(([index, name]) => ({
    value: account?.accountOptions?.[388 + Number(index)] ?? 0,
    name
  }));
  const totalTachyons = tachyons?.reduce((sum: any, { value }: any) => sum + value, 0) ?? 0;
  const tesseractRaw = tryToParse(idleonData?.Arcane) || [];
  const [portalsRaw] = tryToParse(idleonData?.Tess) || [];
  const mapBonusRaw = tryToParse(idleonData?.MapBon) || [];
  const totalUpgradeLevels = tesseractRaw?.reduce((sum: any, level: any) => sum + level, 0) ?? 0;
  let upgrades = liveEntries<any>(tesseract).map(({ entry: upgrade, index }) => {
    const level = tesseractRaw?.[index] ?? 0;
    return {
      ...upgrade,
      level,
      index
    }
  });
  upgrades = upgrades.map((upgrade, index) => {
    const bonus = calcTesseractBonus(upgrades, index, 0);
    const nextLevelBonus = getTesseractBonusAtLevel(upgrades, index, upgrade?.level + 1);
    return {
      ...upgrade,
      unlocked: upgrade?.x6 <= totalUpgradeLevels,
      bonus,
      nextLevelBonus,
      bonusDiff: nextLevelBonus - bonus,
      description: getDescription(upgrade?.description, bonus)
    }
  })
  upgrades = upgrades.map((upgrade, index) => {
    const cost = getUpgradeCost({ ...upgrade, index, account, upgrades });
    return {
      ...upgrade,
      cost
    }
  })

  const crystalChargeReq = getCrystalChargeReq(characters, upgrades)
  // game: ArcaneType("WepDropChance" / "RingDropChance"), each slowed by +1% per OptionsListAccount[396 / 397]
  const weaponDropChance = 1 / (300 * (1 + (account?.accountOptions?.[OPT.arcanistWeaponDropsToday] ?? 0) / 100));
  const weaponQuality = calcTesseractBonus(upgrades, 5, 0);
  const ringDropChance = 1 / (500 * (1 + (account?.accountOptions?.[OPT.arcanistRingDropsToday] ?? 0) / 100));
  const ringQuality = calcTesseractBonus(upgrades, 23, 0);

  const unlockedPortals = (portalsRaw || []).reduce((result: any, mapRaw: any) => {
    return {
      ...result,
      [mapRaw]: true
    }
  }, {});

  return {
    upgrades,
    tachyons,
    totalTachyons,
    totalUpgradeLevels,
    crystalChargeReq,
    weaponDropChance,
    weaponQuality,
    ringDropChance,
    ringQuality,
    unlockedPortals,
    mapBonusRaw
  }
}

// OptionsListAccount[388-393] = tachyons held per type, [394] = lifetime tachyons: every drop adds to both, so the game's
// "Tachyons Collected" (talent 598) is [394] alone. Adding the balances counted every held tachyon twice.
export const getTotalTachyonsCollected = (account: any) => {
  const lifetime = Number(account?.accountOptions?.[394] ?? 0);
  return Number.isFinite(lifetime) ? lifetime : 0;
};

export const getTesseractBonus = (account: any, index: any) => {
  return account?.tesseract?.upgrades?.[index]?.bonus || 0;
}

export const getWeaponBaseStats = (itemQuality: any) => {
  const item = items?.["EquipmentWandsArc0"];
  const baseStats = {
    speed: item?.Speed ?? 0,
    weaponPower: item?.Weapon_Power ?? 0,
    uq1: item?.UQ1val ?? 0,
    uq2: item?.UQ2val ?? 0,
  };
  const pow15 = (v: any) => Math.pow(v, 15);

  // === Speed ===
  // Original: randomInt(-2, min(6, 2 + floor(quality/300))) * pow(randomFloat(min(.7, .4 + quality/6000), 1), 15)
  const speedIntMin = -2;
  const speedIntMax = Math.min(6, 2 + Math.floor(itemQuality / 300));
  const speedFloatMin = Math.min(0.7, 0.4 + itemQuality / 6000);
  const speedFloatMax = 1;
  const speedMin = baseStats.speed + Math.round(speedIntMin * pow15(speedFloatMin));
  const speedMax = baseStats.speed + Math.round(speedIntMax * pow15(speedFloatMax));

  // === Weapon Power ===
  // Original: randomInt(-5, 15) * pow(randomFloat(min(.92, .8 + quality/20000), 1), 15) + floor(quality/25)
  const wpIntMin = -5;
  const wpIntMax = 15;
  const wpFloatMin = Math.min(0.92, 0.8 + itemQuality / 20000);
  const wpFloatMax = 1;
  const qualityBonus = Math.floor(itemQuality / 25);
  const wpMin = baseStats.weaponPower + Math.round(wpIntMin * pow15(wpFloatMin) + qualityBonus);
  const wpMax = baseStats.weaponPower + Math.round(wpIntMax * pow15(wpFloatMax) + qualityBonus);

  // === UQ1val (Arcanist DMG) ===
  // Original: randomInt(-10, 50) * pow(randomFloat(min(.92, .8 + quality/20000), 1), 15) + floor(quality/20)
  const uq1IntMin = -10;
  const uq1IntMax = 50;
  const uq1FloatMin = Math.min(0.92, 0.8 + itemQuality / 20000);
  const uq1FloatMax = 1;
  const uq1QualityBonus = Math.floor(itemQuality / 20);
  const uq1Min = baseStats.uq1 + Math.round(uq1IntMin * pow15(uq1FloatMin) + uq1QualityBonus);
  const uq1Max = baseStats.uq1 + Math.round(uq1IntMax * pow15(uq1FloatMax) + uq1QualityBonus);

  // === UQ2val (Extra Tachyons) ===
  // Original: randomInt(-1, 30) * pow(randomFloat(min(.92, .8 + quality/20000), 1), 15) + floor(quality/15)
  const uq2IntMin = -1;
  const uq2IntMax = 30;
  const uq2FloatMin = Math.min(0.92, 0.8 + itemQuality / 20000);
  const uq2FloatMax = 1;
  const uq2QualityBonus = Math.floor(itemQuality / 15);
  const uq2Min = baseStats.uq2 + Math.round(uq2IntMin * pow15(uq2FloatMin) + uq2QualityBonus);
  const uq2Max = baseStats.uq2 + Math.round(uq2IntMax * pow15(uq2FloatMax) + uq2QualityBonus);

  return [
    { title: 'Base stats' },
    { name: 'Speed', min: speedMin, max: speedMax },
    { name: 'Weapon Power', min: wpMin, max: wpMax },
    { name: 'Arcanist DMG', min: uq1Min, max: uq1Max },
    { name: 'Extra Tachyons', min: uq2Min, max: uq2Max }
  ]
}

export const getRingBaseStats = (itemQuality: any) => {
  const item = items?.["EquipmentRingsArc0"];
  const baseStats = {
    uq1: item?.UQ1val ?? 0,
    uq2: item?.UQ2val ?? 0,
  };
  const pow15 = (v: any) => Math.pow(v, 15);

  // === UQ1val (Arcanist ACC) ===
  // Original: randomInt(-5, 40) * pow(randomFloat(min(.92, .8 + quality/20000), 1), 15) + floor(quality/15)
  const uq1IntMin = -5;
  const uq1IntMax = 40;
  const uq1FloatMin = Math.min(0.92, 0.8 + itemQuality / 20000);
  const uq1FloatMax = 1;
  const uq1QualityBonus = Math.floor(itemQuality / 15);
  const uq1Min = baseStats.uq1 + Math.round(uq1IntMin * pow15(uq1FloatMin) + uq1QualityBonus);
  const uq1Max = baseStats.uq1 + Math.round(uq1IntMax * pow15(uq1FloatMax) + uq1QualityBonus);

  // === UQ2val (Extra Tachyons) ===
  // Original: randomInt(-1, 30) * pow(randomFloat(min(.92, .8 + quality/20000), 1), 15) + floor(quality/10)
  const uq2IntMin = -1;
  const uq2IntMax = 30;
  const uq2FloatMin = Math.min(0.92, 0.8 + itemQuality / 20000);
  const uq2FloatMax = 1;
  const uq2QualityBonus = Math.floor(itemQuality / 10);
  const uq2Min = baseStats.uq2 + Math.round(uq2IntMin * pow15(uq2FloatMin) + uq2QualityBonus);
  const uq2Max = baseStats.uq2 + Math.round(uq2IntMax * pow15(uq2FloatMax) + uq2QualityBonus);

  return [
    { title: 'Base stats' },
    { name: 'Arcanist ACC', min: uq1Min, max: uq1Max },
    { name: 'Extra Tachyons', min: uq2Min, max: uq2Max }
  ]
}

export const getTesseractMapBonus = (account: any, characters: any, character: any, bonusIndex: any) => {
  const tesseractMapBonuses = getMaps(account, characters, character);
  const charMap = tesseractMapBonuses?.find(({ mapIndex }) => parseFloat(mapIndex) === parseFloat(character?.mapIndex));
  const bonus = charMap?.mapBonuses?.[bonusIndex]?.value;
  return bonus! > 0 ? bonus : 0;
}
// game: ArcaneType("ArcaneMapMulti_bonMAX"), in percent
export const getMaxMapBonus = (account: any, characters: any, character: any): number => {
  const highestOverwhelmingEnergy = getHighestTalentAcrossCharacters(characters, 'OVERWHELMING_ENERGY', character);
  return 100 * (highestOverwhelmingEnergy - 1) + Math.min(10, calcTesseractBonus(account?.tesseract?.upgrades, 58, 0));
};

export const getMaps = (account: any, characters: any, character: any) => {
  const { unlockedPortals, mapBonusRaw } = account?.tesseract ?? {};
  const maxMapBonus = getMaxMapBonus(account, characters, character);
  return getFilteredPortals()?.map(({ mapIndex, mapName }) => {
    const availablePortals = mapPortals?.[mapIndex];
    // A bought door 0 still stays shut until enough characters have cleared the map (Portal0 checks both)
    const doorZeroLock = getMultiCharDoorLock(mapIndex, characters);
    const portals = availablePortals.map((_: any, portalIndex: any) => {
      return {
        unlocked: unlockedPortals?.[mapIndex + '_' + portalIndex],
        multiCharLock: portalIndex === 0 ? doorZeroLock : null
      }
    });
    const monsterRawName = (mapEnemiesArray as any)?.[mapIndex];
    const coinQuantity = (monsterCoinQuantity as any)?.[monsterRawName];
    const tachyonQuantity = getTachyonQuantityBase(coinQuantity);
    const tachyonType = getTachyonType(coinQuantity);
    const mapBonuses = getMapMultiBonus(mapBonusRaw?.[mapIndex], maxMapBonus);

    return {
      mapIndex,
      mapName,
      portals,
      reqKills: getMapKillsReq(mapIndex),
      timeLeft: getMapTimeLeft(mapIndex),
      monster: monsters?.[monsterRawName],
      unlocked: portals.every(({ unlocked }: any) => unlocked),
      tachyonQuantity,
      tachyonType,
      mapBonuses
    }
  });

}

const getMapMultiBonus = (mapBonuses: any, maxMapBonus: any) => {
  const multiBonuses = [];

  for (let index = 0; index < 3; index++) {
    const rawKills = parseInt(mapBonuses?.[index], 10) || 0;
    const arcaneValue = getMapMulti(rawKills);
    const clampedValue = Math.min(maxMapBonus, arcaneValue);

    let killsToNext;
    let testKills = rawKills;

    // First check: if adding 100,000 kills doesn't change the value at 1000x precision
    if (Math.floor(1000 * arcaneValue) === Math.floor(1000 * getMapMulti(testKills + Math.pow(10, 5)))) {
      killsToNext = 'TONS';
    }
    else {
      let precisionPower = 4;
      let iterationCount = 0;

      while (iterationCount < 5) {
        iterationCount++;

        while (Math.floor(10 * getMapMulti(rawKills)) === Math.floor(10 * getMapMulti(testKills + Math.pow(10, precisionPower)))) {
          testKills += Math.pow(10, precisionPower);
        }

        precisionPower--;
      }

      killsToNext = testKills - rawKills;
    }

    multiBonuses.push({
      kills: rawKills,
      value: clampedValue,
      killsToNext,
      type: (mapBonusNames as Record<string, any>)?.[index]
    });
  }

  return multiBonuses;
};

// game: ArcaneType("ArcaneMapMulti"), a map bonus in percent from its Arcanist Form kills
export const getMapMulti = (index: any) => {
  return (2 * Math.max(0, lavaLog(index) - 3.5)
    + Math.max(0, lavaLog2(index) - 12))
    * (lavaLog(index) / 2.5)
    + (Math.min(2, index / 1e3) + Math.max(5 * (lavaLog(index) - 5), 0));
}

// The kills a map bonus (in percent) takes: getMapMulti only climbs, so halve the range until one kill is left
export const getKillsForMapMulti = (bonus: number) => {
  let low = 0;
  let high = 1;
  while (getMapMulti(high) < bonus && high < Number.MAX_SAFE_INTEGER / 2) high *= 2;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (getMapMulti(middle) < bonus) low = middle;
    else high = middle;
  }
  return high;
};

export const getTachyonQuantityBase = (index: any) => {
  const type = getTachyonType(index);

  if (type >= 5) {
    return Math.pow(Math.max(1, index - 9999) / 8, 0.83);
  }
  else if (type >= 4) {
    return Math.pow(Math.max(1, index - 3999) / 6, 0.87);
  }
  else if (type >= 3) {
    if (index === 1850) return 40;
    if (index === 2500) return 80;
    return Math.max(5, Math.pow(Math.max(1, index - 2749) / 5, 0.9));
  }
  else if (type >= 2) {
    return Math.max(3, Math.pow(Math.max(1, index - 799) / 3, 0.9));
  }
  else if (type >= 1) {
    return Math.pow(Math.max(1, index - 249) / 2, 0.9);
  }
  else {
    return Math.pow(Math.max(1, index) / 2, 0.9);
  }
};

export const getTachyonType = (index: any) => {
  if (index === 5e5) return 5;
  if (index === 12500 || index === 4e5) return 4;
  if (index === 2500 || index === 1850) return 3;
  if (index === 770 || index === 870 || index === 1500 || index === 22e3 || index === 23e4) return 2;
  if (index === 6e3 || index === 2e5) return 1;
  if (index === 8500 || index === 17e3 || index === 175e3) return 0;
  if (index >= 1e4) {
    return Math.min(Math.floor(index / 71) % 6, 5);
  }
  if (index >= 4e3) {
    return Math.min(Math.floor(index / 71) % 5, 4);
  }
  if (index >= 2750) {
    return Math.min(Math.floor(index / 35) % 4, 3);
  }
  if (index >= 800) {
    return Math.min(Math.floor(index / 35) % 3, 2);
  }
  if (index >= 250) {
    return Math.min(Math.floor(index / 35) % 2, 1);
  }
  return 0;
};

export const getExtraTachyon = (character: any, account: any) => {
  const upgrades = account?.tesseract?.upgrades;
  const tesseract = getTalentBonus(character?.flatTalents, 'TESSERACT');
  const { value: equipBonus } = getStatsFromGear(character, 95, account);
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Arcane_Tachyons')?.bonus ?? 0;
  // game MainframeBonus(123): ids of 100+ are jewels (123 - 100 = Eternal Energy Jewel), not lab bonuses
  const mainframeBonus = getJewelBonus(account?.lab?.jewels, 23);
  const paletteBonus = getPaletteBonus(account, 29) ?? 0;
  const exoticBonus = getExoticMarketBonus(account, 55) ?? 0;
  const emperorBonus = getEmperorBonus(account, 6);
  const bubbleBonus = getBubbleBonus(account, 'TACHYON_BUBBLE') ?? 0; // AlchBubbles.M13 = TACHYON_BUBBLE (high-iq, stat tag M13)
  const charmBonus = getCharmBonus(account, 'Mystery_Fizz'); // Pristine charm 22
  const loreBonus = getLoreBossBonus(account, 6) ?? 0; // Tome epilogue (LoreEpiBon 6)
  const meritocracyBonus = getMeritocracyBonus(account, 25) ?? 0;
  const { value: allMasterclassDropz, breakdown: masterclassDropsGroup } = getAllMasterclassDropz(character, account);
  const backupEnergy = getTalentBonus(character?.flatTalents, 'BACKUP_ENERGY');
  const bundleBonus = isBundlePurchased(account, 'bun_x') ? 1.2 : 1; // ExtraTachyonMulti

  const upgrade17 = calcTesseractBonus(upgrades, 17, 0);
  const upgrade34 = calcTesseractBonus(upgrades, 34, 0) * lavaLog(account?.accountOptions?.[OPT.greenTachyons] ?? 0);
  const upgrade56 = calcTesseractBonus(upgrades, 56, 0) * lavaLog(account?.accountOptions?.[OPT.goldTachyons] ?? 0);

  const additive = upgrade17 + tesseract + upgrade34 + upgrade56
    + equipBonus + mainframeBonus + arcadeBonus + paletteBonus + exoticBonus;

  const value = (1 + additive / 100)
    * (1 + (emperorBonus + bubbleBonus) / 100)
    * allMasterclassDropz
    * (1 + meritocracyBonus / 100)
    * (1 + loreBonus / 100)
    * (1 + charmBonus / 100)
    * Math.max(1, backupEnergy)
    * bundleBonus;

  return {
    value,
    breakdown: createBreakdown('Extra Tachyon', notateNumber(value, 'MultiplierInfo') + 'x', [
      additiveGroup(NUMBERED_GROUP, [
        percent('Upgrade (Ripple in Spacetime)', upgrade17),
        ownTalentLine(character, 'TESSERACT', percent('Talent (Tesseract)', tesseract)),
        percent('Upgrade (Verdon Hoarding)', upgrade34),
        percent('Upgrade (Aurion Hoarding)', upgrade56),
        percent('Gear', equipBonus),
        percent('Lab', mainframeBonus),
        percent('Arcade', arcadeBonus),
        percent('Palette', paletteBonus),
        percent('Exotic Market', exoticBonus)
      ]),
      additiveGroup(NUMBERED_GROUP, [
        percent('Emperor', emperorBonus),
        percent(bubbleLineName('TACHYON_BUBBLE'), bubbleBonus)
      ]),
      masterclassDropsGroup,
      multiplier('Meritocracy', 1 + meritocracyBonus / 100),
      multiplier('Tome Epilogue', 1 + loreBonus / 100),
      multiplier('Charm (Mystery Fizz)', 1 + charmBonus / 100),
      ownTalentLine(character, 'BACKUP_ENERGY', multiplier('Backup Energy', Math.max(1, backupEnergy))),
      multiplier('Bundle', bundleBonus)
    ])
  };
}

// game: ArcaneType("KillsReq"), per world (mapId / 50), with an early-map value and per-map overrides
// (gameTables.arcaneKillsReq)
export const getMapKillsReq = (mapId: any) => {
  const { early, overrides, perWorld } = gameTables.arcaneKillsReq;
  if (early.below > mapId) return early.value;
  return overrides[mapId] ?? perWorld[Math.floor(mapId / 50)];
}

// game: ArcaneType("TimeLeft"), seconds per world (mapId / 50) (gameTables.arcaneTimeLeft)
export const getMapTimeLeft = (mapId: any) => {
  return gameTables.arcaneTimeLeft[Math.floor(mapId / 50)]
}

export const getArcanistStats = (upgrades: any, totalUpgradeLevels: any, character: any, account: any) => {
  const labotomizer = getTalentBonus(character?.flatTalents, 'LABOTOMIZER')
  const ghastlyPowerX = getTalentBonus(character?.flatTalents, 'GHASTLY_POWER');
  const ghastlyPowerY = getTalentBonus(character?.flatTalents, 'GHASTLY_POWER', true);
  const goulishPower = getTalentBonus(character?.flatTalents, 'GHOULISH_POWER');
  const arcanistForm = getTalentBonus(character?.flatTalents, 'ARCANIST_FORM');
  const { value: equipBonus } = getStatsFromGear(character, 94, account);
  const { value: equipBonus2 } = getStatsFromGear(character, 93, account);
  let equipmentWeaponPower = 0;
  const bowWeaponPower = character?.equipment?.[1];

  if (bowWeaponPower?.rawName?.includes('EquipmentWandsArc')) {
    equipmentWeaponPower += bowWeaponPower?.Weapon_Power;
  }

  const damage = (5 + (calcTesseractBonus(upgrades, 0, 0) + (calcTesseractBonus(upgrades, 6, 0)
    + (calcTesseractBonus(upgrades, 15, 0) + (calcTesseractBonus(upgrades, 36, 0)
      + calcTesseractBonus(upgrades, 50, 0)))))) * (1 + (ghastlyPowerX
        * (totalUpgradeLevels / 100)) / 100)
    * Math.pow(1.04, Math.max(0, equipmentWeaponPower))
    * (1 + arcanistForm / 100)
    * (1 + (calcTesseractBonus(upgrades, 12, 0)
      * lavaLog(account?.accountOptions?.[OPT.purpleTachyons] ?? 0)
      + (calcTesseractBonus(upgrades, 4, 0) + (calcTesseractBonus(upgrades, 24, 0)
        + (calcTesseractBonus(upgrades, 31, 0)
          + (calcTesseractBonus(upgrades, 42, 0) + calcTesseractBonus(upgrades, 53, 0)))))) / 100)
    * (1 + equipBonus2 / 100);
  const defence = (calcTesseractBonus(upgrades, 2, 0)
    + (calcTesseractBonus(upgrades, 11, 0)
      + (calcTesseractBonus(upgrades, 29, 0)
        + calcTesseractBonus(upgrades, 46, 0))))
    * (1 + (goulishPower *
      (totalUpgradeLevels / 100)) / 100)
    * (1 + (calcTesseractBonus(upgrades, 22, 0)
      + (calcTesseractBonus(upgrades, 44, 0)
        + calcTesseractBonus(upgrades, 55, 0))) / 100)
    * (1 + (calcTesseractBonus(upgrades, 41, 0)
      * lavaLog(account?.accountOptions?.[OPT.redTachyons] ?? 0)) / 100);

  const accuracy = (2 + (calcTesseractBonus(upgrades, 1, 0)
    + (calcTesseractBonus(upgrades, 9, 0)
      + (calcTesseractBonus(upgrades, 19, 0)
        + (calcTesseractBonus(upgrades, 38, 0)
          + calcTesseractBonus(upgrades, 52, 0))))))
    * (1 + (goulishPower *
      (totalUpgradeLevels / 100)) / 100)
    * (1 + (calcTesseractBonus(upgrades, 22, 0)
      + (calcTesseractBonus(upgrades, 44, 0) +
        calcTesseractBonus(upgrades, 55, 0))) / 100)
    * (1 + (calcTesseractBonus(upgrades, 27, 0) *
      lavaLog(account?.accountOptions?.[OPT.brownTachyons] ?? 0)) / 100)
    * (1 + equipBonus / 100);
  const mastery = 0.25;
  const laboratoryLevel = character?.skillsInfo?.laboratory?.level ?? 0;
  const critPct = 5 + calcTesseractBonus(upgrades, 8, 0) + labotomizer
    * Math.floor(laboratoryLevel / 10);
  const critDamage = 1 + (20 + calcTesseractBonus(upgrades, 14, 0)) / 100;
  const attackSpeed = ghastlyPowerY
    * (totalUpgradeLevels / 100)
    + calcTesseractBonus(upgrades, 21, 0);

  return {
    damage,
    defence,
    accuracy,
    mastery,
    critPct,
    critDamage,
    attackSpeed,
    // game ACzWepAtk: the Arcanist wand's weapon power
    weaponPower: equipmentWeaponPower
  }
}

// The breakdown behind each getArcanistStats value, by its key (mastery is a fixed 25%, so it has none). Apart from
// getArcanistStats, which the optimizer runs for every upgrade it weighs
export const getArcanistBreakdowns = (upgrades: any, totalUpgradeLevels: any, character: any, account: any) => {
  const stats = getArcanistStats(upgrades, totalUpgradeLevels, character, account);
  const options = account?.accountOptions;
  const bonus = (index: number) => calcTesseractBonus(upgrades, index, 0);
  const { flatUpgrade, percentUpgrade, multiUpgrade, percentTalent, multiTalent } =
    formLines(character, upgrades, '/account/class-specific/tesseract', bonus);
  const gear = (bonusIndex: number) => multiplier('Gear', 1 + getStatsFromGear(character, bonusIndex, account).value / 100);
  const perHundredLevels = (talentName: string) => multiTalent(talentName,
    1 + getTalentBonus(character?.flatTalents, talentName) * (totalUpgradeLevels / 100) / 100);
  const hoarding = (index: number, tachyons: number) => multiUpgrade(index, 1 + bonus(index) * lavaLog(options?.[tachyons] ?? 0) / 100);
  // 22, 44 and 55 raise accuracy and defence together
  const accuracyAndDefence = additiveGroup(NUMBERED_GROUP, [22, 44, 55].map((index) => percentUpgrade(index)));

  return {
    damage: createBreakdown('Arcanist Form damage', stats.damage, [
      sumGroup('Base damage', [flat('Base', 5), ...[0, 6, 15, 36, 50].map((index) => flatUpgrade(index))]),
      perHundredLevels('GHASTLY_POWER'),
      multiTalent('ARCANIST_FORM', 1 + getTalentBonus(character?.flatTalents, 'ARCANIST_FORM') / 100),
      multiplier('Weapon Power', Math.pow(1.04, Math.max(0, stats.weaponPower))),
      additiveGroup(NUMBERED_GROUP, [
        percentUpgrade(12, bonus(12) * lavaLog(options?.[OPT.purpleTachyons] ?? 0)),
        ...[4, 24, 31, 42, 53].map((index) => percentUpgrade(index))
      ]),
      gear(93)
    ]),
    accuracy: createBreakdown('Arcanist Form accuracy', stats.accuracy, [
      sumGroup('Base accuracy', [flat('Base', 2), ...[1, 9, 19, 38, 52].map((index) => flatUpgrade(index))]),
      perHundredLevels('GHOULISH_POWER'),
      accuracyAndDefence,
      hoarding(27, OPT.brownTachyons),
      gear(94)
    ]),
    defence: createBreakdown('Arcanist Form defence', stats.defence, [
      sumGroup('Base defence', [2, 11, 29, 46].map((index) => flatUpgrade(index))),
      perHundredLevels('GHOULISH_POWER'),
      accuracyAndDefence,
      hoarding(41, OPT.redTachyons)
    ]),
    critPct: createBreakdown('Arcanist Form crit chance', stats.critPct, [
      percent('Base', 5),
      percentUpgrade(8),
      percentTalent('LABOTOMIZER', getTalentBonus(character?.flatTalents, 'LABOTOMIZER')
        * Math.floor((character?.skillsInfo?.laboratory?.level ?? 0) / 10))
    ], { combine: 'sum' }),
    critDamage: createBreakdown('Arcanist Form crit damage', stats.critDamage, [
      percent('Base', 20),
      percentUpgrade(14)
    ], { combine: 'additive' }),
    attackSpeed: createBreakdown('Arcanist Form attack speed', 100 + stats.attackSpeed, [
      percent('Base', 100),
      percentUpgrade(21),
      percentTalent('GHASTLY_POWER', getTalentBonus(character?.flatTalents, 'GHASTLY_POWER', true) * (totalUpgradeLevels / 100))
    ], { combine: 'sum' })
  };
};

// game: { CommaNotation under 1e9, NotateNumber Big past it; } the CommaNotation of its floor from 1M up
export const formatTesseractBonus = (bonus: number) => gameFill(bonus, bonus < 1e9 ? 'Comma' : 'Big');
export const formatTesseractMulti = (bonus: number) => {
  const multiplier = 1 + bonus / 100;
  if (multiplier < 1e6) return gameFill(multiplier, 'MultiplierInfo');
  return bonus < 1e9 ? commaNotation(Math.floor(multiplier)) : String(notateNumber(multiplier, 'Big'));
};

export const getDescription = (description: any, bonus: any) => description
  .replace('{', formatTesseractBonus(bonus))
  .replace('}', formatTesseractMulti(bonus));

// game: the arcane panel's own "$" fills (the MenuType2 arcane draw). prismaChance and the Tenteyecle talent are the
// picked Arcane Cultist's: the game reads the active character, so with none they have no number
export const getArcaneDollar = (upgrade: any, { prismaChance, crystalChargeReq, bonusOf, character }: any) => {
  const round2 = (value: number) => `${Math.round(100 * value) / 100}`;
  switch (upgrade?.index) {
    case 3:
      if (prismaChance == null) return undefined;
      return gameFill(prismaChance > 0 ? 1 / prismaChance : 1e4, 'Big', { whole: true });
    case 7:
      return character ? `${Math.round(Math.min(bonusOf(7), getTalentBonus(character?.flatTalents, 'TENTEYECLE')))}` : undefined;
    case 13:
      return crystalChargeReq == null ? undefined : gameFill(crystalChargeReq, 'Round', { whole: true });
    case 40:
      return round2(1.1 + bonusOf(40) / 100);
    case 45:
      return round2(2 + bonusOf(45) / 100);
    case 58:
      return round2(bonusOf(58));
    default:
      return undefined;
  }
};

const getCrystalChargeReq = (characters: any, upgrades: any) => {
  // game: GetTalentNumber(2, 599), BACKUP_ENERGY's y bonus (the "- charge" half), of the Arcane
  // Cultist doing the charging
  const bestArcane = getCharacterByHighestTalent(characters, CLASSES.Arcane_Cultist, 'BACKUP_ENERGY', true);
  const bestBackupEnergy = getTalentBonus(bestArcane?.flatTalents, 'BACKUP_ENERGY', true);

  return Math.ceil(Math.max(50, 200
    - (Math.min(100, calcTesseractBonus(upgrades, 13, 0))
      + Math.min(10, bestBackupEnergy))));
}
// game: "PrismaBubDropChance". The exponent is OLA[395] + GenINFO[43]; GenINFO[43] counts bubbles
// dropped this session but not yet picked up (+1 on drop, -1 on pickup, which adds 1 to OLA[395]).
// It lives on an actor and never reaches the save, so it is 0 for any loaded account.
export const getPrismaFragChance = (character: any, account: any, upgrades: any) => {
  // game: 0 == ArcaneUpgBonus(3) ? 0 : ..., no chance before upgrade 3 (whose sentence then prints 1 in 10,000)
  if (!(calcTesseractBonus(upgrades, 3, 0) > 0)) return 0;
  const primoPrisma = getTalentBonus(character?.flatTalents, 'PRIMO_PRISMA');
  return (1 / (1e3 * Math.pow(1.27, account?.accountOptions?.[OPT.prismaFound] ?? 0)))
    * Math.max(1, (character?.dropRate?.dropRate - 1)
      * (calcTesseractBonus(upgrades, 51, 0) / 100))
    * Math.max(1, primoPrisma * Math.pow(1.5, Math.floor((character?.mapIndex ?? 0) / 50)))
}

const MAX_PRISMA_MULTI = 5;

// game: "PrismaBonusMult"
export const getPrismaMulti = (account: any) => {
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Prisma_Bonuses')?.bonus ?? 0;
  const tesseractBonus = getTesseractBonus(account, 45) ?? 0;
  const paletteBonus = getPaletteBonus(account, 28) ?? 0;
  const exoticMarketBonus = getExoticMarketBonus(account, 48) ?? 0;
  const legendBonus = getLegendTalentBonus(account, 36) ?? 0;
  const trophyBonus = hasItemDropped(account, 'Trophy23') ? 10 : 0;
  const totalEtherealSigils = account?.alchemy?.p2w?.totalEtherealSigils || 0;
  const sigilsBonus = 0.2 * totalEtherealSigils;
  // Rift Hivemind (88): the game reads CompanionBon, which holds upgradedBonus (1.5) once the
  // pet is upgraded to level 1, so Hivemind+ is worth 75% here instead of 50%.
  const companionBonus = isCompanionBonusActive(account, 88) ? (account?.companions?.list?.at(88)?.bonus ?? 0) : 0;
  const sushiBonus = getSushiBonus(account, 23);
  const jellyBonus = getJellyBonus(account, 36);

  const uncapped = 2 + (tesseractBonus
    + (arcadeBonus + (sushiBonus + jellyBonus) + (trophyBonus + (paletteBonus
       + (sigilsBonus + exoticMarketBonus)))) + legendBonus + 50 * companionBonus) / 100;
  const value = Math.min(MAX_PRISMA_MULTI, uncapped);

  return {
    value,
    // The base x2 is +100% on top of the additive total's own 1
    breakdown: createBreakdown('Prisma multi', notateNumber(value, 'MultiplierInfo'), [
      percent('Base', 100),
      percent('Tesseract', tesseractBonus),
      percent('Arcade', arcadeBonus),
      percent('Sushi', sushiBonus),
      percent('Jelly Operator', jellyBonus),
      percent('Trophy', trophyBonus),
      percent('Palette', paletteBonus),
      percent('Ethereal Sigils', sigilsBonus),
      percent('Exotic Market', exoticMarketBonus),
      percent('Legend Talent', legendBonus),
      percent(companionLineName(88), 50 * companionBonus),
      percent('Cap', 100 * (value - uncapped), { note: `At most ×${MAX_PRISMA_MULTI}` })
    ], { combine: 'additive' })
  };
}

const getUpgradeCost = ({ index, x1, x2, level, account, upgrades, forceLegendTalent }: any) => {
  return 3 * getMasterclassCostReduction(account, forceLegendTalent)
    * (1 / (1 + (calcTesseractBonus(upgrades, 49, 0)
      * lavaLog(account?.accountOptions?.[OPT.silverTachyons] ?? 0)) / 100))
    * Math.pow(1.04, index) * (level + (x1 + level) * Math.pow(x2 + 0.01, level))
}

// Summed cost of every level from the upgrade's current one up to targetLevel (capped at x4).
// Upgrade 49 discounts every tesseract cost, its own included, so its level is simulated too.
export const getTesseractTotalUpgradeCost = (account: any, upgrade: any, targetLevel: number, forceLegendTalent?: boolean) => {
  const upgrades = [...(account?.tesseract?.upgrades ?? [])];
  const position = upgrades.findIndex((entry: any) => entry?.index === upgrade?.index);
  if (position < 0) return 0;
  const end = Math.min(targetLevel, upgrade?.x4 ?? targetLevel);
  let total = 0;
  for (let level = upgrade?.level ?? 0; level < end; level++) {
    upgrades[position] = { ...upgrade, level };
    total += getUpgradeCost({ ...upgrade, index: position, level, account, upgrades, forceLegendTalent });
  }
  return total;
}

const getTesseractBonusAtLevel = (upgrades: any, index: any, levelOverride: any) => {
  const tempUpgrades = upgrades.map((u: any, i: any) =>
    i === index ? { ...u, level: levelOverride } : { ...u }
  );

  return calcTesseractBonus(tempUpgrades, index, 0);
};

export const calcTesseractBonus = (upgrades: any, index: any, anotherIndex: any): any => {
  const upgrade = upgrades?.[index];
  if (!upgrade && 999 !== anotherIndex) return 0;
  return 3 === index || 7 === index || 8 === index || 10 === index ||
    13 === index || 16 === index || 20 === index ||
    25 === index || 26 === index || 28 === index ||
    33 === index || 35 === index || 39 === index ||
    40 === index || 43 === index || 45 === index ||
    48 === index || 57 === index || 58 === index
    ? 999 === anotherIndex
      ? 0
      : upgrade?.level * upgrade?.x5
    : 999 === anotherIndex
      ? 69.42
      : upgrade?.level * upgrade?.x5 * (1 + calcTesseractBonus(upgrades, 39, 0) / 100);
}

export const getOptimizedTesseractUpgrades = (character: any, account: any, category = 'damage', maxUpgrades = 100, options = {}) => {
  const categoryInfo = (TESSERACT_UPGRADE_CATEGORIES as Record<string, any>)[category];
  if (category === 'tachyons') {
    (options as any).getExtraTachyon = getExtraTachyon;
  }
  return getOptimizedGenericUpgrades({
    character,
    account,
    category,
    maxUpgrades,
    categoryInfo,
    getUpgrades: (acc: any) => acc?.tesseract?.upgrades || [],
    getResources: (acc: any) => acc?.tesseract?.tachyons || [],
    getCurrentStats: (upgrades: any, char: any, acc: any) => getArcanistStats(upgrades, acc?.tesseract?.totalUpgradeLevels, char, acc),
    getUpgradeCost: (upgrade: any, index: any, { account, upgrades, forceLegendTalent }: any) => getUpgradeCost({ ...upgrade, index, account, upgrades, forceLegendTalent }),
    updateResourcesAfterUpgrade: (resources: any, upgrade: any, resourceNames: any, cost: any) => {
      const tachyonType = (tachyonNames as Record<string, any>)[upgrade.x3];
      const resource = resources.find((r: any) => r.name === tachyonType);
      if (resource) resource.value -= cost;
    },
    resourceNames: tachyonNames,
    // x6 is the unlock gate, checked against total levels bought anywhere in the tree
    getUnlockedIndices: (upgrades: any) => {
      const totalLevels = upgrades.reduce((sum: number, upgrade: any) => sum + (upgrade?.level ?? 0), 0);
      return new Set(upgrades
        .filter((upgrade: any) => (upgrade?.x6 ?? 0) <= totalLevels)
        .map((upgrade: any) => upgrade.index));
    },
    heldResourceOptionBase: 388, // accountOptions[388 + color] = tachyons currently held
    extraArgs: options
  });
};