import {
  commaNotation,
  excludedPortals,
  gameFill,
  lavaLog,
  notateNumber,
  tryToParse
} from '@utility/helpers';
import { getFilteredPortals, getMapDoorRequirements, getMultiCharDoorLock } from '@parsers/portals';
import { liveEntries } from '@parsers/catalog';
import {
  abominations,
  compass,
  items,
  mapEnemiesArray,
  mapNames,
  monsterCoinQuantity,
  monsters,
  randomList
} from '@website-data';
import { getCharmBonus } from '@parsers/world-6/sneaking';
import { getTalentBonus, ownTalentLine } from '@parsers/talents';
import { getStatsFromGear } from '@parsers/items';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getEmperorBonus } from '@parsers/world-6/emperor';
import { getEventShopBonus } from '@parsers/misc';
import { altStampsMapping } from '@parsers/world-1/stamps';
import { getOptimizedGenericUpgrades } from '@parsers/genericUpgradeOptimizer';
import { getMasterclassCostReduction } from '@parsers/misc';
import { getJewelBonus } from '@parsers/world-4/lab';
import { getPaletteBonus } from '@parsers/world-5/gaming';
import { getExoticMarketBonus } from '@parsers/world-6/farming';
import { bubbleLineName, getBubbleBonus } from '@parsers/world-2/alchemy';
import { getLoreBossBonus } from '@parsers/world-7/spelunking';
import { getMeritocracyBonus } from '@parsers/world-2/voteBallot';
import { getAllMasterclassDropz } from '@parsers/misc';
import { additiveGroup, createBreakdown, flat, multiplier, NUMBERED_GROUP, percent, productGroup, sumGroup } from '@parsers/breakdown';
import type { BreakdownLine } from '@parsers/breakdown';
import { formLines } from '@parsers/class-specific/formBreakdown';
import { OPT } from '@parsers/accountOptions';

export const dustNames = {
  0: 'Stardust',
  1: 'Moondust',
  2: 'Solardust',
  3: 'Cooldust',
  4: 'Novadust'
};

// Tempest HP (game Compass_HP: 28, 87, then 140, 146 and 92 as a %) also feeds damage and accuracy through their
// log(HP) upgrades (78, 84), so the HP upgrades count for all three
const HP_UPGRADES = [28, 87, 140, 146, 92];

export const UPGRADE_CATEGORIES = {
  damage: {
    name: 'Damage',
    stats: ['damage'],
    upgradeIndices: [6, 8, 10, 23, 113, 112, 14, 119, 15, 122, 123, 121, 129, 130, 127, 24, 132, 135, 126, 48, 155, 157,
      158, 60, 64, 74, 75, 81, 85, 94, 78, 26, ...HP_UPGRADES]
  },
  dust: {
    name: 'Dust',
    stats: ['dust'],
    upgradeIndices: [139, 142, 34, 145, 31, 38, 33, 148, 150, 68, 86, 89, 93]
  },
  accuracy: {
    name: 'Accuracy',
    stats: ['accuracy'],
    upgradeIndices: [6, 17, 22, 120, 124, 19, 22, 125, 134, 128, 133, 25, 131, 136, 147, 61, 79, 84, 90, ...HP_UPGRADES]
  },
  defence: {
    name: 'Defence',
    stats: ['defence'],
    upgradeIndices: [29, 137, 30, 141, 138, 144, 149, 143, 63, 83, 91]
  },
  crit: {
    name: 'Crit',
    stats: ['critPct', 'critDamage'],
    upgradeIndices: [16, 123, 20, 42, 66, 75]
  },
  attackSpeed: {
    name: 'Attack Speed',
    stats: ['attackSpeed'],
    upgradeIndices: [21, 69]
  },
  hp: {
    name: 'HP',
    stats: ['hp'],
    upgradeIndices: [84, ...HP_UPGRADES]
  }
};

const weaknesses = {
  0: 'Fire',
  1: 'Wind',
  2: 'Grass',
  3: 'Ice'
}

export const getCompass = (idleonData: any, charactersData: any, accountData: any, serverVars: any) => {
  const compassRaw = tryToParse(idleonData?.Compass);
  return parseCompass(compassRaw, charactersData, accountData, serverVars);
};

const parseCompass = (compassRaw: any, charactersData: any, accountData: any, serverVars: any) => {
  const [upgradesLevels, abominationsRaw, portalsRaw, medallionsRaw, exaltedStampsRaw] = compassRaw || [];

  const totalUpgradeLevels = upgradesLevels?.reduce((sum: any, level: any) => sum + level, 0) ?? 0;
  const dusts = Object.entries(dustNames).map(([index, name]) => ({
    value: accountData?.accountOptions?.[357 + Number(index)] ?? 0,
    name
  }));
  const totalDustsCollected = accountData?.accountOptions?.[OPT.compassTotalDustCollected] ?? 0;

  const unlockedPortals = (portalsRaw || []).reduce((result: any, mapRaw: any) => {
    return {
      ...result,
      [mapRaw]: true
    }
  }, {});

  const maps = getFilteredPortals({ includeSkillingMaps: true })?.map(({ mapIndex, mapName, afkType }) => {
    // A bought door 0 still stays shut until enough characters have cleared the map (Portal0 checks both)
    const doorZeroLock = getMultiCharDoorLock(mapIndex, charactersData);
    const portals = getMapDoorRequirements(mapIndex).map((_: any, portalIndex: any) => {
      const costQuantity = getPortalCostQuantity(mapIndex, portalIndex);
      const costType = getPortalCostType(mapIndex);
      const forceUnlock = (excludedPortals as Record<string, any>)[mapIndex]?.includes(portalIndex);
      return {
        costQuantity,
        costType,
        unlocked: forceUnlock || unlockedPortals?.[mapIndex + '_' + portalIndex],
        multiCharLock: portalIndex === 0 ? doorZeroLock : null
      }
    });

    const monsterRawName = (mapEnemiesArray as any)?.[mapIndex];
    return {
      mapIndex,
      mapName,
      portals,
      monster: monsters?.[monsterRawName],
      afkType,
      unlocked: portals.every(({ unlocked }: any) => unlocked)
    }
  })
  const abominationsList = abominations.map((abomination, index) => {
    const unlocked = abominationsRaw?.[index] ?? false
    return {
      ...abomination,
      unlocked,
      hp: (400 + (123 + 2 * Math.pow(index, 3.5) + 50 * Math.pow(index, 2)) * Math.pow(2.4, index)),
      weakness: getAbominationWeakness(abomination),
      map: mapNames?.[abomination?.x2],
      world: Math.floor((abomination?.x2 / 50) + 1)
    }
  })
  let upgrades = liveEntries<any>(compass).map(({ entry: upgrade, index }) => {
    const level = upgradesLevels?.[index] ?? 0;
    const shapeIcon = 1 === upgrade?.x9 ? 'CompassCir' : level >= upgrade?.x4 ? 'CompassSqMax' : 'CompassSq';
    return {
      ...upgrade,
      level,
      shapeIcon,
      index
    }
  });
  let topOfTheMorninKills;
  upgrades = upgrades.map((upgrade, index) => {
    const bonus = getLocalCompassBonus(upgrades, index);
    const nextLevelBonus = getCompassBonusAtLevel(upgrades, index, upgrade?.level + 1);
    const cost = getUpgradeCost(upgrades, index, serverVars, accountData);
    const isMulti = upgrade?.description.includes('}');
    let killsProgress;
    if (upgrade?.name === 'Top_of_the_Mornin\'') {
      const killsLeft = Math.max(0, accountData?.accountOptions?.[OPT.topOfTheMorninKillsLeft] ?? 0);
      const total = getLocalCompassBonus(upgrades, 9) + getLocalCompassBonus(upgrades, 71);
      killsProgress = { kills: total - killsLeft, total };
      topOfTheMorninKills = killsProgress;
    }
    const smallNotation = upgrade?.x5 < SMALL_NOTATION_BELOW;
    let description = upgrade?.description
      .replace(/{/g, '' + formatCompassBonus(bonus, smallNotation))
      .replace(/}/g, '' + formatCompassMulti(bonus));
    const totalBonus = getTotalBonusText(index, bonus, accountData);
    if (totalBonus !== null) {
      description = description.replace(/\$/g, () => totalBonus);
    }
    return {
      ...upgrade,
      bonus,
      nextLevelBonus,
      bonusDiff: nextLevelBonus - bonus,
      cost,
      isMulti,
      smallNotation,
      description,
      killsProgress
    }
  });

  const medallions = getMedallions((medallionsRaw || []).toSimpleObject(), upgrades)

  const exaltedStamps = (exaltedStampsRaw || []).reduce((result: any, stamp: any) => {
    const [, category, stampIndex] = stamp.match(/^([a-zA-Z_]+)(\d+)$/);
    const categoryName = (altStampsMapping as Record<string, any>)?.[category];
    return {
      ...result,
      [categoryName]: {
        ...(result?.[categoryName] || {}),
        [stampIndex]: true
      }
    }
  }, { combat: {}, skills: {}, misc: {} });
  const remainingExaltedStamps = getRemainingExaltedStamps(accountData, exaltedStampsRaw?.length ?? 0, 0);
  return {
    upgrades,
    groupedUpgrades: getGroupedUpgrades(upgrades, abominationsList),
    abominations: abominationsList,
    medallions,
    maps,
    totalAcquiredMedallions: medallionsRaw?.length ?? 0,
    totalKilledAbominations: abominationsRaw?.reduce((sum: any, killed: any) => killed > 0 ? sum + 1 : sum, 0) ?? 0,
    dusts,
    exaltedStamps,
    usedExaltedStamps: exaltedStampsRaw?.length ?? 0,
    remainingExaltedStamps,
    totalUpgradeLevels,
    totalDustsCollected,
    topOfTheMorninKills
  }
}

// game: Windwalker("PortalCostQTY", map, door). The game reads every map term off CurrentMap and only
// the requirement off the map argument; standing on that map they are the same.
export const getPortalCostQuantity = (mapIndex: number | string, portalIndex: number) => {
  const map = Number(mapIndex);
  const world = Math.floor(map / 50);
  const requirement = getMapDoorRequirements(map)[portalIndex ?? 0] ?? 0;
  const baseCostQuantity = 3 * (25
    + 5 * map
    + requirement
    * Math.pow(1.3, (map - 50 * world) * Math.min(1, world + 0.2))
    * Math.pow(4, world));
  return 1 === map ? 50 : 2e9 > baseCostQuantity ? Math.ceil(baseCostQuantity) : 2e9;
}

export const getPortalCostType = (mapIndex: number | string) => {
  const map = Number(mapIndex);
  return Math.min(Math.floor(map / 100) + Math.floor(map / 249), 3)
}

const getMedallions = (medallions: any, upgrades: any[]) => {
  return Array.from(
    new Map(
      randomList?.[112]?.map((monsterRawName: any) => {
        const coinQuantity = (monsterCoinQuantity as any)?.[monsterRawName];
        const bowDrop = 5 > Math.floor(coinQuantity / 3) % 16 ? (1 <= getLocalCompassBonus(upgrades, 3)
          ? Math.floor(coinQuantity / 3) % 16 : -1) : 670 === coinQuantity
            || 2500 === coinQuantity || 13e4 === coinQuantity
          ? 4 : 1850 === coinQuantity || 7e3 === coinQuantity || 19e3 === coinQuantity || 16e4 === coinQuantity
            ? 3
            : -1;
        const ringDrop = 9 > Math.floor(coinQuantity / 2) % 42
          ? (1 <= getLocalCompassBonus(upgrades, 12)
            ? Math.floor(coinQuantity / 2) % 42
            : -1)
          : 460 === coinQuantity || 1260 === coinQuantity || 2300 === coinQuantity || 8500 === coinQuantity || 8e4 === coinQuantity
            ? 3
            : -1;
        const weakness = Math.round(coinQuantity / 17) % 4;
        const dustType = 145e3 === Math.floor(coinQuantity) || 72e3 === Math.floor(coinQuantity) || 2700 === Math.floor(coinQuantity) || -1 === Math.floor(coinQuantity)
          ? 0
          : 310 === Math.floor(coinQuantity) || 770 === Math.floor(coinQuantity) || 1500 === Math.floor(coinQuantity) || 29e3 === Math.floor(coinQuantity)
            ? 1
            : 4e5 === Math.floor(coinQuantity) || 98500 === Math.floor(coinQuantity) || 865 === Math.floor(coinQuantity) || -1 === Math.floor(coinQuantity)
              ? 2
              : 89e3 === Math.floor(coinQuantity) || 12500 === Math.floor(coinQuantity) || 5e4 === Math.floor(coinQuantity) || -1 === Math.floor(coinQuantity)
                ? 3
                : 5e3 <= coinQuantity ? Math.min(Math.floor(coinQuantity / 35) % 4, 3) : 1e3 <= coinQuantity
                  ? Math.min(Math.floor(coinQuantity / 35) % 3, 2)
                  : 350 <= coinQuantity ? Math.min(Math.floor(coinQuantity / 35) % 2, 1) : 0;
        const dustBaseQuantity = 3 <= dustType
          ? Math.pow(Math.max(1, coinQuantity - 4999) / 3, 0.9) : 2 <= dustType
            ? Math.pow(Math.max(1, coinQuantity - 999) / 3, 0.9) : 1 <= dustType
              ? Math.pow(Math.max(1, coinQuantity - 349) / 2, 0.9) : Math.pow(Math.max(1, coinQuantity) / 2, 0.9);
        // Description logic
        let description = undefined;
        if (monsterRawName === 'rockS') description = 'W3 Colo';
        else if (['Meteor', 'rocky', 'snakeZ', 'iceknight',
          'frogGR'].includes(monsterRawName)) description = 'Event Boss';
        else if (
          ['poopBig', 'babayaga', 'babaHour', 'babaMummy', 'mini3a', 'mini4a', 'mini5a',
            'mini6a'].includes(monsterRawName)
        ) description = 'Boss';
        else if (/^Crystal\d$/.test(monsterRawName)) description = 'Glitterbug prayer';
        else if (/^Chest[ABC]\d$/.test(monsterRawName)) description = `W ${monsterRawName.slice(-1)}`;

        // Chest logic
        let customName = undefined;
        const chestMatch = monsterRawName.match(/^Chest([ABC])(\d)$/);
        if (chestMatch) {
          const [, type, wave] = chestMatch;
          description = `W ${wave}`;
          customName =
            type === 'A'
              ? 'Bronze_Chest'
              : type === 'B'
                ? 'Silver_Chest'
                : 'Golden_Chest';
        }

        return [
          monsterRawName,
          {
            ...monsters[monsterRawName],
            ...(customName ? { Name: customName } : {}),
            rawName: monsterRawName,
            imageName: customName ?? monsterRawName,
            acquired: medallions?.[monsterRawName],
            weakness,
            drops: [
              (bowDrop !== -1 ? { ...items?.[`EquipmentBowsTempest${bowDrop}`] } : null),
              (ringDrop !== -1 ? { ...items?.[`EquipmentRingsTempest${ringDrop}`] } : null)
            ].filter(Boolean),
            description,
            dustType,
            dustBaseQuantity
          }
        ];
      })
    ).values()
  );
}

const getAbominationWeakness = (abomination: any) => {
  const index = 50 > abomination?.x2
    ? 0 : 100 > abomination?.x2
      ? 3 : 150 > abomination?.x2
        ? 2 : 200 > abomination?.x2
          ? 1 : abomination?.x11 % 4;

  return { name: (weaknesses as Record<string, any>)?.[index] ?? 'Unknown', index };
}

const getGroupedUpgrades = (upgrades: any[], abominations: any[]) => {
  const keyMap = {
    105: 'Elemental',
    106: 'Fighter',
    107: 'Survival',
    108: 'Nomadic',
    109: 'Abomination'
  };
  const groupedUpgrades = Object.entries(keyMap).map(([key, path]) => {
    const raw = randomList[parseInt(key)];
    let ordering = raw.map(Number).filter((v: any) => !isNaN(v));
    if (!ordering.length) return null;

    let list = ordering
      .map((index: any) => upgrades.find(upg => upg.index === index))
      .filter(Boolean);

    // Prepend specific upgrades based on path
    switch (path) {
      case 'Elemental':
        if (upgrades[1]) list.unshift(upgrades[1]);
        break;
      case 'Fighter':
        if (upgrades[13]) list.unshift(upgrades[13]);
        break;
      case 'Survival':
        if (upgrades[27]) list.unshift(upgrades[27]);
        break;
      case 'Nomadic':
        if (upgrades[40]) list.unshift(upgrades[40]);
        break;
    }
    if (path === 'Abomination') {
      list = list.map((upg: any, i: any) => ({
        ...upg,
        unlocked: !!abominations?.[i]?.unlocked,
        // Each slayer opens with its abomination's kill
        unlockText: abominations?.[i] ? `Kill ${abominations[i].name} in World ${abominations[i].world}` : undefined
      }));
    }
    else {
      // Apply "unlocked" based on first upgrade's level
      const unlockedCount = list[0]?.level ?? 0;
      const pathRootIndex = list[0]?.index;
      list = list.map((upg: any, i: any) => ({
        ...upg,
        unlocked: i <= unlockedCount,
        unlocksAt: i,
        // lets the optimizer re-check the gate as it buys root levels during the walk
        pathRootIndex
      }));
    }

    return { path, list };
  }).filter(Boolean);

  // Default group: 0 always shown, 170 gated on Pathfinder, 171/172 on their own drop-unlock upgrades
  const opensAt = (gate: number) => (upgrades[gate] ? `Unlocks at ${upgrades[gate].name} Lv. 1` : undefined);
  const defaultListWithUnlocks = [
    { upgrade: upgrades[0], unlocked: true },
    { upgrade: upgrades[170], unlocked: (upgrades[0]?.level ?? 0) >= 1, unlockText: opensAt(0) },
    { upgrade: upgrades[171], unlocked: getLocalCompassBonus(upgrades, 3) >= 0.01, unlockText: opensAt(3) },
    { upgrade: upgrades[172], unlocked: getLocalCompassBonus(upgrades, 4) >= 0.01, unlockText: opensAt(4) }
  ]
    .filter(({ upgrade }) => upgrade)
    .map(({ upgrade, unlocked, unlockText }) => ({ ...upgrade, unlocked, unlockText }));
  return [{ path: 'Default', list: defaultListWithUnlocks }, ...groupedUpgrades];
}

const getRemainingExaltedStamps = (account: any, usedExaltedStamps: number, index: number): any => {
  return 999 === index ?
    getCompassBonus(account, 44)
    + (account?.accountOptions?.[366] ?? 0)
    + getEventShopBonus(account, 18)
    : Math.round(getRemainingExaltedStamps(account, usedExaltedStamps, 999) - usedExaltedStamps);
}

export const getCompassStats = (character: any, account: any) => {
  const { upgrades, totalUpgradeLevels } = account?.compass ?? {};
  const defenceAndAccTalent = getTalentBonus(character?.flatTalents, 'WINDBORNE');
  const critTalent = getTalentBonus(character?.flatTalents, 'PUMPIN\'_POWER');
  const multiTalent = getTalentBonus(character?.flatTalents, 'ELEMENTAL_MAYHEM', true);
  const tempestTalent = getTalentBonus(character?.flatTalents, 'TEMPEST_FORM');
  const { value: equipBonus } = getStatsFromGear(character, 87, account);
  const { value: equipBonus2 } = getStatsFromGear(character, 88, account);
  const { value: equipBonus3 } = getStatsFromGear(character, 89, account);
  const { value: equipBonus4 } = getStatsFromGear(character, 86, account);
  const hp = (10 + (getLocalCompassBonus(upgrades, 28)
    + getLocalCompassBonus(upgrades, 87)))
    * (1 + (getLocalCompassBonus(upgrades, 140)
      + (getLocalCompassBonus(upgrades, 146)
        + getLocalCompassBonus(upgrades, 92))) / 100);
  let equipmentWeaponPower = 0;
  const bowWeaponPower = character?.equipment?.[1];
  const ringWeaponPower = character?.equipment?.[5];
  const ring2WeaponPower = character?.equipment?.[7];
  if (bowWeaponPower?.name?.includes('Tempest')) {
    equipmentWeaponPower += bowWeaponPower?.Weapon_Power;
  }
  if (ringWeaponPower?.name?.includes('Tempest')) {
    equipmentWeaponPower += ringWeaponPower?.Weapon_Power;
  }
  if (ring2WeaponPower?.name?.includes('Tempest')) {
    equipmentWeaponPower += ring2WeaponPower?.Weapon_Power;
  }
  const damage = 5 + (getLocalCompassBonus(upgrades, 14)
    + (getLocalCompassBonus(upgrades, 15)
      + (getLocalCompassBonus(upgrades, 24)
        + (getLocalCompassBonus(upgrades, 60)
          + getLocalCompassBonus(upgrades, 81)))))
    * Math.pow(1.05, equipmentWeaponPower)
    * (1 + equipBonus4 / 100)
    * (1 + (getLocalCompassBonus(upgrades, 23)
      * lavaLog(account?.accountOptions?.[OPT.compassCooldust] ?? 0)) / 100)
    * Math.pow(1 + getLocalCompassBonus(upgrades, 26) / 100, account?.accountOptions?.[OPT.ninjaMasteryTier] ?? 0)
    * (1 + (getLocalCompassBonus(upgrades, 6) * account?.compass?.totalAcquiredMedallions) / 100)
    * (1 + (getLocalCompassBonus(upgrades, 119) + getLocalCompassBonus(upgrades, 10) + (getLocalCompassBonus(upgrades, 121)
      + (getLocalCompassBonus(upgrades, 122) + (getLocalCompassBonus(upgrades, 123)
        + (getLocalCompassBonus(upgrades, 126) + (getLocalCompassBonus(upgrades, 127)
          + (getLocalCompassBonus(upgrades, 129) + (getLocalCompassBonus(upgrades, 130)
            + (getLocalCompassBonus(upgrades, 132) + (getLocalCompassBonus(upgrades, 135)
              + (getLocalCompassBonus(upgrades, 64) + getLocalCompassBonus(upgrades, 78)
                * lavaLog(hp) +
                (getLocalCompassBonus(upgrades, 85) + (getLocalCompassBonus(upgrades, 94)
                  + tempestTalent))))))))))))) / 100);
  const accuracy = (3 + (getLocalCompassBonus(upgrades, 17)
    + (getLocalCompassBonus(upgrades, 19)
      + (getLocalCompassBonus(upgrades, 25)
        + getLocalCompassBonus(upgrades, 61)))))
    * (1 + (defenceAndAccTalent
      * (totalUpgradeLevels / 100)) / 100)
    * (1 + (getLocalCompassBonus(upgrades, 22)
      * lavaLog(account?.accountOptions?.[OPT.compassStardust] ?? 0)) / 100)
    * (1 + (getLocalCompassBonus(upgrades, 6) * account?.compass?.totalAcquiredMedallions) / 100)
    * (1 + (getLocalCompassBonus(upgrades, 120) + (getLocalCompassBonus(upgrades, 124)
      + (getLocalCompassBonus(upgrades, 125) + (getLocalCompassBonus(upgrades, 128)
        + (getLocalCompassBonus(upgrades, 131) + (getLocalCompassBonus(upgrades, 133)
          + (getLocalCompassBonus(upgrades, 134) + (getLocalCompassBonus(upgrades, 136)
            + (getLocalCompassBonus(upgrades, 147) + (getLocalCompassBonus(upgrades, 84)
              * lavaLog(hp)
              + (getLocalCompassBonus(upgrades, 79)
                + getLocalCompassBonus(upgrades, 90)))))))))))) / 100);
  const defence = (1 + (getLocalCompassBonus(upgrades, 29)
    + getLocalCompassBonus(upgrades, 63)))
    * (1 + (defenceAndAccTalent
      * (totalUpgradeLevels / 100)) / 100)
    * (1 + (getLocalCompassBonus(upgrades, 30)
      * lavaLog(account?.accountOptions?.[OPT.compassMoondust] ?? 0)) / 100)
    * (1 + equipBonus / 100)
    * (1 + (getLocalCompassBonus(upgrades, 137)
      + (getLocalCompassBonus(upgrades, 138)
        + (getLocalCompassBonus(upgrades, 141)
          + (getLocalCompassBonus(upgrades, 143)
            + (getLocalCompassBonus(upgrades, 144)
              + (getLocalCompassBonus(upgrades, 149)
                + (getLocalCompassBonus(upgrades, 83)
                  + getLocalCompassBonus(upgrades, 91)))))))) / 100);
  const mastery = Math.min(0.7, 0.2 + getLocalCompassBonus(upgrades, 70) / 100);
  const critPct = 5 + (getLocalCompassBonus(upgrades, 16)
    + critTalent
    * Math.floor(account?.breeding?.totalBreedabilityLv / 25))
    + getLocalCompassBonus(upgrades, 66);

  const critDamage = 1 + (20 + (getLocalCompassBonus(upgrades, 20)
    + getLocalCompassBonus(upgrades, 123))
    + (getLocalCompassBonus(upgrades, 75)
      + equipBonus2)) / 100;

  const attackSpeed = getLocalCompassBonus(upgrades, 21)
    + (getLocalCompassBonus(upgrades, 69)
      + equipBonus3);

  const invulnerableTime = 2.1 + (getLocalCompassBonus(upgrades, 37)
    + getLocalCompassBonus(upgrades, 88));
  const range = getLocalCompassBonus(upgrades, 32)
    + getLocalCompassBonus(upgrades, 65);
  const moveSpeed = Math.floor(100 + getLocalCompassBonus(upgrades, 35)
    + (getLocalCompassBonus(upgrades, 141)
      + getLocalCompassBonus(upgrades, 62)));

  const multiShotPct = Math.min(800, getLocalCompassBonus(upgrades, 18)
    + (getLocalCompassBonus(upgrades, 125)
      + getLocalCompassBonus(upgrades, 73)
      + multiTalent
      * (totalUpgradeLevels / 100)));

  return {
    hp,
    damage,
    accuracy,
    defence,
    mastery,
    critPct,
    critDamage,
    attackSpeed,
    invulnerableTime,
    range,
    moveSpeed,
    multiShotPct,
    // game WWzWepAtk: the Tempest bow and rings' weapon power, which upgrade 121's sentence prints as 1.05^power
    weaponPower: equipmentWeaponPower
  }
}

// game Windwalker("CurrentEffect"): the Tempest element the gear gives most of (EffectAmount, EtcBonuses 80-83 times
// compass 8 and 74 and Elemental Mayhem per 100 upgrade levels), Wind first on a tie, then Fire, Grass, Ice; none at 0
export const getTempestElement = (character: any, account: any) => {
  if (!character) return null;
  const upgrades = account?.compass?.upgrades;
  const multi = 1 + (getLocalCompassBonus(upgrades, 8) + getLocalCompassBonus(upgrades, 74)
    + getTalentBonus(character?.flatTalents, 'ELEMENTAL_MAYHEM') * ((account?.compass?.totalUpgradeLevels ?? 0) / 100)) / 100;
  const amounts = [0, 1, 2, 3].map((element) => (getStatsFromGear(character, 80 + element, account)?.value ?? 0) * multi);
  const index = [1, 0, 2, 3].find((element) => amounts[element] > 0 && amounts.every((amount) => amounts[element] >= amount));
  return index == null ? null : { index, amount: amounts[index] };
}

export const getCompassBonus = (account: any, index: number) => {
  return account?.compass?.upgrades?.[index]?.bonus || 0;
}

// A few descriptions carry a "$" placeholder that the game fills with a per-upgrade total, computed
// separately from the "{" / "}" per-level bonus. Indices without an entry here keep the raw "$".
const getTotalBonusText = (index: number, bonus: number, accountData: any): string | null => {
  const dustOwned = (dustIndex: number) => lavaLog(accountData?.accountOptions?.[357 + dustIndex] ?? 0);
  switch (index) {
    case 22:
      return gameFill(bonus * dustOwned(0), 'Comma');
    case 23:
      return gameFill(bonus * dustOwned(3), 'Comma');
    case 26:
      return gameFill(Math.pow(1 + bonus / 100, accountData?.accountOptions?.[OPT.ninjaMasteryTier] ?? 0), 'MultiplierInfo') + 'x';
    case 30:
      return gameFill(bonus * dustOwned(1), 'Comma');
    case 34:
      return gameFill(bonus * dustOwned(2), 'Comma');
    case 36:
      return gameFill(100 * (1 - 1 / (1 + bonus / 100)), 'Small');
    default:
      return null;
  }
}

// game: the panel fills `{` with NotateNumber(bonus, "Small") for rows whose bonus per level (x5)
// is below 0.9, else CommaNotation; the mode only picks the short form from 1M up
const SMALL_NOTATION_BELOW = 0.9;
export const formatCompassBonus = (bonus: number, smallNotation: boolean) => gameFill(bonus, smallNotation ? 'Small' : 'Comma');
export const formatCompassMulti = (bonus: number) => gameFill(1 + bonus / 100, 'MultiplierInfo');

// game: Windwalker("TempestAllDropBonus"). dropRate is TotalStats("Drop_Rarity"), the logged in character's: the page's
// picked Wind Walker here
const getTempestAllDropBonus = (account: any, dropRate: number) => (0 < (account?.accountOptions?.[365] ?? 0) ? 200 : 1)
  * (1 + (getCompassBonus(account, 7) * Math.max(0, dropRate - 1)
    + getCompassBonus(account, 111) + getCompassBonus(account, 115) + getCompassBonus(account, 116)) / 100);

// game: the compass panel's "$" that read the character (the rest getTotalBonusText fills at the parse). 2's element and
// 121's multi read the picked Wind Walker's Tempest gear (EffectAmount, WWzWepAtk); with no Wind Walker they say it in words.
export const getCompassDollar = (index: number, account: any, { dropRate: rawDropRate = 0, mapIndex = 0, element, weaponPower }: {
  dropRate?: number; mapIndex?: number; element?: { index: number; amount: number } | null; weaponPower?: number
} = {}) => {
  const bonus = (upgradeIndex: number) => getCompassBonus(account, upgradeIndex);
  // A failed section's drop rate can read NaN: the sentence reads the base chance
  const dropRate = Number.isFinite(rawDropRate) ? rawDropRate : 1;
  const allDrop = getTempestAllDropBonus(account, dropRate);
  // A sure drop reads 1 in 1, where the panel's CommaNotation prints 1 in 0
  const oneIn = (chance: number) => gameFill(Math.max(1, 1 / Math.max(1e-7, chance)), 'Comma', { whole: true });
  switch (index) {
    case 2:
      if (element === undefined) return 'the one your Tempest gear gives';
      return element ? `${['Fire', 'Wind', 'Grass', 'Ice'][element.index]}, with ${gameFill(1 + element.amount / 100, 'MultiplierInfo')}x bonus dmg` : 'None';
    case 3:
      return oneIn(625e-6 * allDrop * (1 + bonus(106) / 100));
    case 4:
      return oneIn(0.0025 * allDrop * (1 + (bonus(110) + bonus(113) + bonus(82)) / 100));
    case 5:
      return oneIn(allDrop * (1 / (5e3 * Math.pow(1 + Math.floor(mapIndex / 50), 3))) * (1 + (bonus(107) + bonus(72)) / 100)
        * (1 + (account?.arcade?.shop?.[48]?.bonus ?? 0) / 100));
    case 7:
      return gameFill(bonus(7) * Math.max(0, dropRate - 1), 'Comma');
    case 12:
      return oneIn(5e-4 * allDrop * (1 + (bonus(112) + bonus(118)) / 100));
    case 121:
      return weaponPower === undefined ? 'more' : `${gameFill(Math.pow(1.05, weaponPower), 'MultiplierInfo')}x`;
    default:
      return undefined;
  }
};

const getCompassBonusAtLevel =(upgrades: any[], index: number, levelOverride: number) => {
  const tempUpgrades = upgrades.map((u, i) =>
    i === index ? { ...u, level: levelOverride } : { ...u }
  );

  return getLocalCompassBonus(tempUpgrades, index);
};
// game: "CompassBonus"
const getLocalCompassBonus = (upgrades: any[], index: number): any => {
  const upgrade = upgrades?.[index];
  if (!upgrade) return 0;
  return 1 === upgrade?.x9
    ? (1 + (getLocalCompassBonus(upgrades, 39) + getLocalCompassBonus(upgrades, 80)) / 100)
    * upgrade?.level * upgrade?.x5
    : 45 === index ? upgrade?.level * upgrade?.x5 * Math.pow(2, Math.floor(upgrade?.level / 50))
      : upgrade?.level * upgrade?.x5;
}

// Percent lines and what the game's cap takes off their sum, so the lines still add up to the stat
const cappedLines = (lines: BreakdownLine[], cap: number) => {
  const uncapped = lines.reduce((total, { value }) => total + value, 0);
  return [...lines, percent('Cap', Math.min(0, cap - uncapped), { note: `At most ${cap}%` })];
};

// The breakdown behind each getCompassStats value, by its key. Apart from getCompassStats, which the optimizer runs for
// every upgrade it weighs
export const getCompassBreakdowns = (character: any, account: any) => {
  const { upgrades, totalUpgradeLevels, totalAcquiredMedallions } = account?.compass ?? {};
  const stats = getCompassStats(character, account);
  const options = account?.accountOptions;
  const bonus = (index: number) => getLocalCompassBonus(upgrades, index);
  const { flatUpgrade, percentUpgrade, multiUpgrade, percentTalent, multiTalent } =
    formLines(character, upgrades, '/account/class-specific/compass', bonus);
  const gear = (bonusIndex: number) => getStatsFromGear(character, bonusIndex, account).value;
  const windborne = multiTalent('WINDBORNE',
    1 + getTalentBonus(character?.flatTalents, 'WINDBORNE') * (totalUpgradeLevels / 100) / 100);
  const hoarding = (index: number, dust: number) => multiUpgrade(index, 1 + bonus(index) * lavaLog(options?.[dust] ?? 0) / 100);
  const medallions = multiUpgrade(6, 1 + bonus(6) * totalAcquiredMedallions / 100);
  const hpLog = lavaLog(stats.hp);

  return {
    hp: createBreakdown('Tempest Form HP', stats.hp, [
      sumGroup('Base HP', [flat('Base', 10), flatUpgrade(28), flatUpgrade(87)]),
      additiveGroup(NUMBERED_GROUP, [140, 146, 92].map((index) => percentUpgrade(index)))
    ]),
    // game Compass_DMG: the 5 is added after every multiplier
    damage: createBreakdown('Tempest Form damage', stats.damage, [
      flat('Base', 5),
      productGroup('Damage', [
        sumGroup('Base damage', [14, 15, 24, 60, 81].map((index) => flatUpgrade(index))),
        multiplier('Weapon Power', Math.pow(1.05, stats.weaponPower)),
        multiplier('Gear', 1 + gear(86) / 100),
        hoarding(23, OPT.compassCooldust),
        multiUpgrade(26, Math.pow(1 + bonus(26) / 100, options?.[OPT.ninjaMasteryTier] ?? 0)),
        medallions,
        additiveGroup(NUMBERED_GROUP, [
          ...[119, 10, 121, 122, 123, 126, 127, 129, 130, 132, 135, 64].map((index) => percentUpgrade(index)),
          percentUpgrade(78, bonus(78) * hpLog),
          percentUpgrade(85),
          percentUpgrade(94),
          percentTalent('TEMPEST_FORM', getTalentBonus(character?.flatTalents, 'TEMPEST_FORM'))
        ])
      ], { unit: 'flat' })
    ], { combine: 'sum' }),
    attackSpeed: createBreakdown('Tempest Form attack speed', 100 + stats.attackSpeed, [
      percent('Base', 100),
      percentUpgrade(21),
      percentUpgrade(69),
      percent('Gear', gear(89))
    ], { combine: 'sum' }),
    critPct: createBreakdown('Tempest Form crit chance', stats.critPct, [
      percent('Base', 5),
      percentUpgrade(16),
      percentUpgrade(66),
      percentTalent('PUMPIN\'_POWER', getTalentBonus(character?.flatTalents, 'PUMPIN\'_POWER')
        * Math.floor(account?.breeding?.totalBreedabilityLv / 25))
    ], { combine: 'sum' }),
    critDamage: createBreakdown('Tempest Form crit damage', stats.critDamage, [
      percent('Base', 20),
      percentUpgrade(20),
      percentUpgrade(123),
      percentUpgrade(75),
      percent('Gear', gear(88))
    ], { combine: 'additive' }),
    accuracy: createBreakdown('Tempest Form accuracy', stats.accuracy, [
      sumGroup('Base accuracy', [flat('Base', 3), ...[17, 19, 25, 61].map((index) => flatUpgrade(index))]),
      windborne,
      hoarding(22, OPT.compassStardust),
      medallions,
      additiveGroup(NUMBERED_GROUP, [
        ...[120, 124, 125, 128, 131, 133, 134, 136, 147].map((index) => percentUpgrade(index)),
        percentUpgrade(84, bonus(84) * hpLog),
        percentUpgrade(79),
        percentUpgrade(90)
      ])
    ]),
    defence: createBreakdown('Tempest Form defence', stats.defence, [
      sumGroup('Base defence', [flat('Base', 1), flatUpgrade(29), flatUpgrade(63)]),
      windborne,
      hoarding(30, OPT.compassMoondust),
      multiplier('Gear', 1 + gear(87) / 100),
      additiveGroup(NUMBERED_GROUP, [137, 138, 141, 143, 144, 149, 83, 91].map((index) => percentUpgrade(index)))
    ]),
    moveSpeed: createBreakdown('Tempest Form move speed', stats.moveSpeed, [
      percent('Base', 100),
      ...[35, 141, 62].map((index) => percentUpgrade(index))
    ], { combine: 'sum', round: 'floor' }),
    mastery: createBreakdown('Tempest Form mastery', 100 * stats.mastery,
      cappedLines([percent('Base', 20), percentUpgrade(70)], 70), { combine: 'sum' }),
    invulnerableTime: createBreakdown('Tempest Form invulnerable time', stats.invulnerableTime, [
      flat('Base', 2.1),
      flatUpgrade(37),
      flatUpgrade(88)
    ], { combine: 'sum' }),
    range: createBreakdown('Tempest Form range', stats.range, [flatUpgrade(32), flatUpgrade(65)], { combine: 'sum' }),
    multiShotPct: createBreakdown('Tempest Form multishot', stats.multiShotPct, cappedLines([
      ...[18, 125, 73].map((index) => percentUpgrade(index)),
      percentTalent('ELEMENTAL_MAYHEM', getTalentBonus(character?.flatTalents, 'ELEMENTAL_MAYHEM', true) * (totalUpgradeLevels / 100))
    ], 800), { combine: 'sum' })
  };
};

export const getExtraDust = (character: any, account: any) => {
  const upgrades = account?.compass?.upgrades;
  const { value: equipBonus } = getStatsFromGear(character, 85, account);
  const { value: equipBonus1 } = getStatsFromGear(character, 79, account);
  const dustTalent = getTalentBonus(character?.flatTalents, 'ETERNAL_HUNT');
  const compassTalent = getTalentBonus(character?.flatTalents, 'COMPASS');
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Windwalker_Dust')?.bonus ?? 0;

  const charmBonus = getCharmBonus(account, 'Twinkle_Taffy'); // Pristine charm 19
  const emperorBonus = getEmperorBonus(account, 4);
  const exoticBonus = getExoticMarketBonus(account, 54) ?? 0;
  // game MainframeBonus(122): ids of 100+ are jewels (122 - 100 = North Winds Jewel), not lab bonuses
  const mainframeBonus = getJewelBonus(account?.lab?.jewels, 22);
  const paletteBonus = getPaletteBonus(account, 4) ?? 0;
  const bubbleBonus = getBubbleBonus(account, 'DUST_BUBBLE') ?? 0; // AlchBubbles.A13 = DUST_BUBBLE (quicc, stat tag A13)
  const loreBonus = getLoreBossBonus(account, 2) ?? 0; // Tome epilogue (LoreEpiBon 2)
  const meritocracyBonus = getMeritocracyBonus(account, 25) ?? 0;
  const { value: allMasterclassDropz, breakdown: masterclassDropsGroup } = getAllMasterclassDropz(character, account);

  const compassUpgrades = getLocalCompassBonus(upgrades, 31)
    + getLocalCompassBonus(upgrades, 34) * lavaLog(account?.accountOptions?.[OPT.compassSolardust] ?? 0);
  const baseUpgrades = compassUpgrades + exoticBonus;
  const upgrade38 = getLocalCompassBonus(upgrades, 38);
  const gearBonus = equipBonus + equipBonus1;
  const pathUpgrades = getLocalCompassBonus(upgrades, 139)
    + (getLocalCompassBonus(upgrades, 142)
      + (getLocalCompassBonus(upgrades, 145)
        + (getLocalCompassBonus(upgrades, 148)
          + (getLocalCompassBonus(upgrades, 150)
            + (getLocalCompassBonus(upgrades, 68)
              + (getLocalCompassBonus(upgrades, 93)
                + getLocalCompassBonus(upgrades, 89)))))));
  const pathBonuses = pathUpgrades + (compassTalent + arcadeBonus + mainframeBonus + paletteBonus);

  const value = (1 + baseUpgrades / 100)
    * (1 + upgrade38 / 100)
    * allMasterclassDropz
    * (1 + meritocracyBonus / 100)
    * (1 + charmBonus / 100)
    * (1 + loreBonus / 100)
    * (1 + gearBonus / 100)
    * (1 + (emperorBonus + bubbleBonus) / 100)
    * (1 + (0 * dustTalent) / 100) // Spirit Reindeer kills not tracked in save
    * (1 + pathBonuses / 100);

  return {
    value,
    breakdown: createBreakdown('Extra Dust', notateNumber(value, 'MultiplierInfo') + 'x', [
      additiveGroup(NUMBERED_GROUP, [
        percent('Upgrades', compassUpgrades),
        percent('Exotic Market', exoticBonus)
      ]),
      multiplier('Spire of Dust', 1 + upgrade38 / 100),
      masterclassDropsGroup,
      multiplier('Meritocracy', 1 + meritocracyBonus / 100),
      multiplier('Charm (Twinkle Taffy)', 1 + charmBonus / 100),
      multiplier('Tome Epilogue', 1 + loreBonus / 100),
      multiplier('Gear', 1 + gearBonus / 100),
      additiveGroup(NUMBERED_GROUP, [
        percent('Emperor', emperorBonus),
        percent(bubbleLineName('DUST_BUBBLE'), bubbleBonus)
      ]),
      additiveGroup(NUMBERED_GROUP, [
        percent('Path upgrades', pathUpgrades),
        ownTalentLine(character, 'COMPASS', percent('Talent (Compass)', compassTalent)),
        percent('Arcade', arcadeBonus),
        percent('Lab', mainframeBonus),
        percent('Palette', paletteBonus)
      ])
    ])
  };
}

const getUpgradeCost = (upgrades: any[], index: number, serverVars: any, accountData: any, forceLegendTalent?: any) => {
  // Set base cost reduction and surplus
  let redCost = 1;
  let surplusCost = 0;

  // Adjust WWzCostRed based on the value of `t`
  switch (index) {
    case 45:
      redCost = 1 + (
        getLocalCompassBonus(upgrades, 151) +
        getLocalCompassBonus(upgrades, 152) +
        getLocalCompassBonus(upgrades, 153)
      ) / 100;
      break;

    case 43:
      redCost = 1 + (
        getLocalCompassBonus(upgrades, 154) +
        getLocalCompassBonus(upgrades, 156)
      ) / 100;
      break;

    case 48:
      redCost = 1 + (
        getLocalCompassBonus(upgrades, 155) +
        getLocalCompassBonus(upgrades, 157) +
        getLocalCompassBonus(upgrades, 158)
      ) / 100;
      break;

    case 57:
      redCost = 1 + (
        getLocalCompassBonus(upgrades, 159) +
        getLocalCompassBonus(upgrades, 160) +
        getLocalCompassBonus(upgrades, 161) +
        getLocalCompassBonus(upgrades, 168)
      ) / 100;
      break;

    case 51:
      redCost = 1 + (
        getLocalCompassBonus(upgrades, 162) +
        getLocalCompassBonus(upgrades, 163) +
        getLocalCompassBonus(upgrades, 164) +
        getLocalCompassBonus(upgrades, 166) +
        getLocalCompassBonus(upgrades, 167)
      ) / 100;
      break;

    case 54:
      redCost = 1 + (
        getLocalCompassBonus(upgrades, 165) +
        getLocalCompassBonus(upgrades, 169)
      ) / 100;
      break;
  }

  // Check for "Path" bonus in CompassUpg
  const compassUpgPath = compass?.[index]?.x10 + '';
  const upgrade = upgrades?.[index];
  if (compassUpgPath.includes('Path')) {
    surplusCost = (Math.pow(3 * upgrade?.level, 2) + 12 * upgrade?.level) * Math.pow(1.1, upgrade?.level);
  }

  // Final cost calculation
  const dustCost = Math.max(serverVars?.DustCost ?? 0, 6.2);
  const bonusReduction = 1 + (
    getLocalCompassBonus(upgrades, 36) +
    getLocalCompassBonus(upgrades, 77)
  ) / 100;

  const compassUpg = compass?.[index];
  const randoListIndex = Math.round(105 + compassUpg?.x10);
  const randoList = randomList[randoListIndex];
  const randoMultiplier = Math.max(1, Math.pow(3.69 - randoList.length / 27, randoList.indexOf('' + index)));

  const finalCost = getMasterclassCostReduction(accountData, forceLegendTalent) * (
    surplusCost +
    dustCost * (1 / bonusReduction) *
    (1 / Math.max(1, redCost)) *
    (compassUpg?.x1 / 2) *
    randoMultiplier *
    Math.pow(compassUpg?.x2, upgrade?.level)
  );

  return finalCost;
}

// Summed cost of every level from the upgrade's current one up to targetLevel (capped at x4).
// The upgrade's own level feeds its Path surplus and the 36/77 dust discounts, so it is simulated
// in a copy of the list rather than read off the save.
export const getCompassTotalUpgradeCost = (account: any, upgrade: any, targetLevel: number, forceLegendTalent?: boolean) => {
  const upgrades = [...(account?.compass?.upgrades ?? [])];
  const position = upgrades.findIndex((entry: any) => entry?.index === upgrade?.index);
  if (position < 0) return 0;
  const end = Math.min(targetLevel, upgrade?.x4 ?? targetLevel);
  let total = 0;
  for (let level = upgrade?.level ?? 0; level < end; level++) {
    upgrades[position] = { ...upgrades[position], level };
    total += getUpgradeCost(upgrades, position, account?.serverVars, account, forceLegendTalent);
  }
  return total;
}

export const getOptimizedUpgrades = (character: any, account: any, category: string = 'damage', maxUpgrades: number = 100, options: any = {}) => {
  const categoryInfo = (UPGRADE_CATEGORIES as Record<string, any>)[category];
  if (category === 'dust') {
    options.getExtraDust = getExtraDust;
  }
  return getOptimizedGenericUpgrades({
    character,
    account,
    category,
    maxUpgrades,
    categoryInfo,
    getUpgrades: (acc: any) => (acc?.compass?.groupedUpgrades || []).flatMap(({ list }: any) => list).toSorted((a: any, b: any) => a.index - b.index) || [],
    getResources: (acc: any) => acc?.compass?.dusts || [],
    getCurrentStats: (upgrades: any, char: any, acc: any) => getCompassStats(char, { ...acc, compass: { ...acc.compass, upgrades } }),
    getUpgradeCost: (upgrade: any, index: any, {
      account,
      upgrades,
      forceLegendTalent
    }: any) => getUpgradeCost(upgrades, index, account?.serverVars, account, forceLegendTalent),
    updateResourcesAfterUpgrade: (resources: any, upgrade: any, resourceNames: any, cost: any) => {
      const dustType = (dustNames as Record<string, any>)[upgrade.x3];
      const resource = resources.find((r: any) => r.name === dustType);
      if (resource) resource.value -= cost;
    },
    resourceNames: dustNames,
    // Path upgrades unlock off their path's root upgrade level, so buying root levels opens new ones
    getUnlockedIndices: (upgrades: any) => {
      const levelByIndex = new Map(upgrades.map((upgrade: any) => [upgrade.index, upgrade?.level ?? 0]));
      return new Set(upgrades
        .filter((upgrade: any) => (upgrade?.pathRootIndex === undefined
          ? !!upgrade.unlocked
          : (upgrade?.unlocksAt ?? 0) <= (levelByIndex.get(upgrade.pathRootIndex) ?? 0)))
        .map((upgrade: any) => upgrade.index));
    },
    heldResourceOptionBase: 357, // accountOptions[357 + color] = dust currently held
    extraArgs: options
  });
}