import { notateNumber } from '@utility/helpers';
import { items, itemsArray, gameTables, randomList } from '@website-data';
import { getJadeEmporiumBonus } from '@parsers/world-6/sneaking';
import { getLoreBonus } from '@parsers/world-7/spelunking';
import { isArtifactAcquired } from '@parsers/world-5/sailing';
import {
  getEventShopBonus,
  getKillRoyShopBonus,
  companionLineName,
  isCompanionBonusActive,
  isCompanionLvl2Active,
  isBundlePurchased
} from '@parsers/misc';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getBubbleBonus } from '@parsers/world-2/alchemy';
import { getCardLevel } from '@parsers/cards';
import { getClamWorkBonus } from '@parsers/world-7/clamWork';
import { getPlayerLabChipBonus } from '@parsers/world-4/lab';
import { getSushiBonus } from '@parsers/world-7/sushiStation';
import { isMapClearedBy } from '@parsers/world-3/hatRack';
import { saveField } from '@parsers/saveField';
import { createBreakdown, percent } from '@parsers/breakdown';

export const getGallery = (idleonData: any, account: any) => {
  const rawSpelunk = saveField(idleonData, 'Spelunk');
  return parseGallery(rawSpelunk, account);
}

export const getCharacterGalleryBonuses = (idleonData: any, account: any, character: any) => {
  const rawSpelunk = saveField(idleonData, 'Spelunk');
  if (!rawSpelunk) return null;
  const bonusMulti = getGalleryBonusMulti(rawSpelunk, account, character);
  const { bonuses: trophyBonuses } = getTrophyBonuses(rawSpelunk, account, character);
  const { bonuses: nametagBonuses } = getNametagBonuses(rawSpelunk, account, character);
  return { bonusMulti, trophyBonuses, nametagBonuses };
}

// game: RANDOlist[64], the items the game draws as blank on every player but its developer. The catalogs list one only
// when it is owned.
const devItems = new Set<string>(randomList?.[64] as any);
const isListed = (item: any) => item.isAcquired || !devItems.has(item.rawName);

const parseGallery = (rawSpelunk: any, account: any, character?: any) => {
  const bonusMulti = getGalleryBonusMulti(rawSpelunk, account, character);
  const podiumsOwned = getPodiumsOwned(rawSpelunk, account);
  const { bonuses: trophyBonuses, items: trophiesUsed, inventory: inventoryTrophies } = getTrophyBonuses(rawSpelunk, account, character);
  const { bonuses: nametagBonuses, items: nametagsUsed } = getNametagBonuses(rawSpelunk, account, character);
  const allTrophies = getAllTrophies(rawSpelunk, account, character);
  const allNametags = getAllNametags(rawSpelunk, account, character);

  // Calculate from highest to lowest, subtracting higher levels from lower ones
  const lv4PodiumsOwned = getLv4PodiumsOwned(account);
  const lv3PlusPodiums = getLv3PodiumsOwned(account);
  const lv2PlusPodiums = getLv2PodiumsOwned(account);

  // A podium at level 3+ is not level 2, and a podium at level 4 is not level 3
  const lv3PodiumsOwned = lv3PlusPodiums - lv4PodiumsOwned;
  const lv2PodiumsOwned = lv2PlusPodiums - lv3PlusPodiums;

  return {
    rawSpelunk,
    bonusMulti,
    trophyBonuses,
    nametagBonuses,
    podiumsOwned,
    lv2PodiumsOwned,
    lv3PodiumsOwned,
    lv4PodiumsOwned,
    trophiesUsed,
    nametagsUsed,
    inventoryTrophies,
    allTrophies,
    allNametags
  }
}

export const getNametagBonus = (account: any, bonusName: any) => {
  return account?.gallery?.nametagBonuses?.find((bonus: any) => bonus.name === bonusName)?.value ?? 0;
}

export const getTrophyBonus = (account: any, bonusName: any) => {
  return account?.gallery?.trophyBonuses?.find((bonus: any) => bonus.name === bonusName)?.value ?? 0;
}

// game: Gallery("GalleryBonusSystemON"). Until the character clears this map, worn trophies and nametags
// give their own stats and the gallery gives nothing.
const GALLERY_UNLOCK_MAP = 250;
const NAMETAG_EVENT_SHOP = 72;
export const isGalleryActive = (character: any) => isMapClearedBy(character, GALLERY_UNLOCK_MAP);

export const getGalleryBonus = (account: any, bonusName: any, character?: any) => {
  if (character?.gallery) {
    const trophyBonus = character.gallery.trophyBonuses?.find(
      (bonus: any) => bonus.name === bonusName
    )?.value ?? 0;
    const nametagBonus = character.gallery.nametagBonuses?.find(
      (bonus: any) => bonus.name === bonusName
    )?.value ?? 0;
    return trophyBonus + nametagBonus;
  }
  return getNametagBonus(account, bonusName) + getTrophyBonus(account, bonusName);
}

const getPodiumLevel = (trophyIndex: any, account: any) => {
  if (trophyIndex < 48) return null;
  const podiumOffset = trophyIndex - 48;
  if (getLv4PodiumsOwned(account) > podiumOffset) {
    return 4;
  } else if (getLv3PodiumsOwned(account) > podiumOffset) {
    return 3;
  } else if (getLv2PodiumsOwned(account) > podiumOffset) {
    return 2;
  } else {
    return 1;
  }
}

const getTrophyMultiplier = (trophyIndex: any, rawSpelunk: any, account: any, character?: any) => {
  let baseMulti = 0.3;
  if (trophyIndex >= 48) {
    const podiumOffset = trophyIndex - 48;
    if (getLv4PodiumsOwned(account) > podiumOffset) {
      baseMulti = 2.5;
    } else if (getLv3PodiumsOwned(account) > podiumOffset) {
      baseMulti = 2;
    } else if (getLv2PodiumsOwned(account) > podiumOffset) {
      baseMulti = 1.5;
    } else {
      baseMulti = 1;
    }
  }
  return baseMulti * getGalleryBonusMulti(rawSpelunk, account, character);
}

export const getTrophyBonuses = (rawSpelunk: any, account: any, character?: any) => {
  const rawTrophies = rawSpelunk?.[16];
  const trophyCount = rawTrophies?.length;
  const trophyBonusesObj: Record<string, any> = {};
  const trophiesUsedList: any[] = [];
  const inventoryTrophiesList: any[] = [];
  const podiumsOwned = getPodiumsOwned(rawSpelunk, account);
  const maxTrophyIndex = Math.min(trophyCount, 48 + podiumsOwned);

  // Process inventory trophies (indices 0-47)
  const maxInventoryIndex = Math.min(48, trophyCount);
  for (let trophyIndex = 0; trophyIndex < maxInventoryIndex; trophyIndex++) {
    if (rawTrophies[trophyIndex] >= 1) {
      const trophy = items?.[`Trophy${rawTrophies[trophyIndex]}`];
      if (trophy) {
        // Inventory trophies use base multiplier (0.3) without podium bonuses
        const bonusMulti = 0.3 * getGalleryBonusMulti(rawSpelunk, account, character);

        // Build modified item with bonus values
        const modifiedItem: any = { ...trophy };
        if (trophy.UQ1txt && trophy.UQ1txt as any != '0' && trophy.UQ1val && trophy.UQ1val != 0) {
          modifiedItem.UQ1val = notateNumber(trophy.UQ1val * bonusMulti, 'MultiplierInfo');
        }
        if (trophy.UQ2txt && trophy.UQ2txt as any != '0' && trophy.UQ2val && trophy.UQ2val != 0) {
          modifiedItem.UQ2val = notateNumber(trophy.UQ2val * bonusMulti, 'MultiplierInfo');
        }
        modifiedItem.inventoryIndex = trophyIndex;
        modifiedItem.inventoryMultiplier = bonusMulti;
        inventoryTrophiesList.push(modifiedItem);

        // Aggregate bonuses
        for (let uqIndex = 0; uqIndex < 2; uqIndex++) {
          const uqTextKey = 'UQ' + Math.round(uqIndex + 1) + 'txt';
          const uqValueKey = 'UQ' + Math.round(uqIndex + 1) + 'val';
          const uqText = (trophy as any)?.[uqTextKey];
          const uqValue = (trophy as any)?.[uqValueKey];

          if (uqText != '0') {
            const bonusPropertyName = '' + uqText;
            const bonusPropertyValue = uqValue * bonusMulti;
            trophyBonusesObj[bonusPropertyName] = (trophyBonusesObj[bonusPropertyName] ?? 0) + bonusPropertyValue;
          }
        }

        const stats: string[] = gameTables.galleryBonusStats;
        for (let statIndex = 0; statIndex < stats.length; statIndex++) {
          const statName = stats[statIndex];
          const statValue = (trophy as any)?.[statName];
          const statBonusValue = statValue * bonusMulti;
          trophyBonusesObj[statName] = (trophyBonusesObj[statName] ?? 0) + statBonusValue;
        }
      }
    }
  }

  // Process podium trophies (indices 48+)
  for (let trophyIndex = 48; trophyIndex < maxTrophyIndex; trophyIndex++) {
    const isTrophyFilled = (trophyIndex - 48) < podiumsOwned && rawTrophies[trophyIndex] >= 1;
    if (isTrophyFilled) {
      const trophy = items?.[`Trophy${rawTrophies[trophyIndex]}`];
      if (trophy) {
        const bonusMulti = getTrophyMultiplier(trophyIndex, rawSpelunk, account, character);
        const podiumLevel = getPodiumLevel(trophyIndex, account);

        // Build modified item with bonus values
        const modifiedItem: any = { ...trophy };
        if (trophy.UQ1txt && trophy.UQ1txt as any != '0' && trophy.UQ1val && trophy.UQ1val != 0) {
          modifiedItem.UQ1val = notateNumber(trophy.UQ1val * bonusMulti, 'MultiplierInfo');
        }
        if (trophy.UQ2txt && trophy.UQ2txt as any != '0' && trophy.UQ2val && trophy.UQ2val != 0) {
          modifiedItem.UQ2val = notateNumber(trophy.UQ2val * bonusMulti, 'MultiplierInfo');
        }
        modifiedItem.podiumLevel = podiumLevel;
        modifiedItem.podiumMultiplier = bonusMulti;
        trophiesUsedList.push(modifiedItem);

        // Aggregate bonuses
        for (let uqIndex = 0; uqIndex < 2; uqIndex++) {
          const uqTextKey = 'UQ' + Math.round(uqIndex + 1) + 'txt';
          const uqValueKey = 'UQ' + Math.round(uqIndex + 1) + 'val';
          const uqText = (trophy as any)?.[uqTextKey];
          const uqValue = (trophy as any)?.[uqValueKey];

          if (uqText != '0') {
            const bonusPropertyName = '' + uqText;
            const bonusPropertyValue = uqValue * bonusMulti;
            trophyBonusesObj[bonusPropertyName] = (trophyBonusesObj[bonusPropertyName] ?? 0) + bonusPropertyValue;
          }
        }

        const stats: string[] = gameTables.galleryBonusStats;
        for (let statIndex = 0; statIndex < stats.length; statIndex++) {
          const statName = stats[statIndex];
          const statValue = (trophy as any)?.[statName];
          const statBonusValue = statValue * bonusMulti;
          trophyBonusesObj[statName] = (trophyBonusesObj[statName] ?? 0) + statBonusValue;
        }
      }
    } else {
      const podiumLevel = getPodiumLevel(trophyIndex, account);
      trophiesUsedList.push({
        isEmpty: true,
        trophyIndex,
        podiumLevel,
      });
    }
  }

  return {
    bonuses: Object.entries(trophyBonusesObj).map(([name, value]) => ({ name, value })),
    items: trophiesUsedList,
    inventory: inventoryTrophiesList
  };
}

const getNametagMultiplier = (nametagOwned: any, rawSpelunk: any, account: any, character?: any) => {
  // game: "Gallery:InitializeNametagBonuses" - Event Shop bonus 72 swaps in a list with a bigger last tier
  const multiplierLevels: number[] = getEventShopBonus(account, NAMETAG_EVENT_SHOP) === 1
    ? (gameTables as any).galleryNametagMultipliersEventShop ?? gameTables.galleryNametagMultipliers
    : gameTables.galleryNametagMultipliers;
  const levelIndex = Math.min(multiplierLevels.length - 1, Math.round(nametagOwned - 1));
  const baseMultiplier = multiplierLevels[levelIndex];
  return baseMultiplier * getGalleryBonusMulti(rawSpelunk, account, character);
}

export const getNametagBonuses = (rawSpelunk: any, account: any, character?: any) => {
  const rawNametags = rawSpelunk?.[17];
  const nametagCount = rawNametags?.length;
  const nametagBonusesObj: Record<string, any> = {};
  const nametagsUsedList: any[] = [];

  for (let nametagIndex = 0; nametagIndex < nametagCount; nametagIndex++) {
    const nametagOwned = rawNametags[nametagIndex];
    if (nametagOwned >= 1) {
      const nametagItemName = nametagIndex == 6
        ? 'EquipmentNametag6b'
        : 'EquipmentNametag' + nametagIndex;
      const nametagItem = items?.[nametagItemName];

      if (nametagItem) {
        const bonusMultiplier = getNametagMultiplier(nametagOwned, rawSpelunk, account, character);

        // Build modified item with bonus values
        const modifiedItem: any = { ...nametagItem };
        if (nametagItem.UQ1txt && nametagItem.UQ1txt as any != '0' && nametagItem.UQ1val && nametagItem.UQ1val != 0) {
          modifiedItem.UQ1val = notateNumber(nametagItem.UQ1val * bonusMultiplier, 'MultiplierInfo');
        }
        if (nametagItem.UQ2txt && nametagItem.UQ2txt as any != '0' && nametagItem.UQ2val && nametagItem.UQ2val != 0) {
          modifiedItem.UQ2val = notateNumber(nametagItem.UQ2val * bonusMultiplier, 'MultiplierInfo');
        }
        modifiedItem.level = nametagOwned;
        modifiedItem.nametagMultiplier = bonusMultiplier;
        nametagsUsedList.push(modifiedItem);

        // Aggregate bonuses
        for (let uqIndex = 0; uqIndex < 2; uqIndex++) {
          const uqTextKey = 'UQ' + Math.round(uqIndex + 1) + 'txt';
          const uqValueKey = 'UQ' + Math.round(uqIndex + 1) + 'val';
          if ((nametagItem as any)?.[uqTextKey] != '0') {
            const uqText = (nametagItem as any)?.[uqTextKey];
            const uqValue = (nametagItem as any)?.[uqValueKey];
            const uqBonusValue = uqValue * bonusMultiplier;
            nametagBonusesObj[uqText] = (nametagBonusesObj[uqText] ?? 0) + uqBonusValue;
          }
        }
        const stats: string[] = gameTables.galleryBonusStats;
        for (let statIndex = 0; statIndex < stats.length; statIndex++) {
          const statName = stats[statIndex];
          const statValue = (nametagItem as any)?.[statName];
          const statBonusValue = statValue * bonusMultiplier;
          nametagBonusesObj[statName] = (nametagBonusesObj[statName] ?? 0) + statBonusValue;
        }
      }
    }
  }

  return {
    bonuses: Object.entries(nametagBonusesObj).map(([name, value]) => ({ name, value })),
    items: nametagsUsedList
  };
}

// game: "GalleryBonusMulti". Each source in percent points, summed into 1 + total / 100.
const getGalleryBonusSources = (rawSpelunk: any, account: any, character?: any) => {
  const coralReefLevel = rawSpelunk?.[13]?.[4] ?? 0;
  const companionBonus = isCompanionBonusActive(account, 49) ? account?.companions?.list?.at(49)?.bonus : 0;
  return [
    percent('Coral Reef', 3 * coralReefLevel),
    // The chip is per character, so the account-level multi leaves it out
    ...(character ? [percent('Chip', getPlayerLabChipBonus(character, account, 16) ? 10 : 0)] : []),
    percent('Clam Work', 3 * getClamWorkBonus(account, 7)),
    percent('Killroy', getKillRoyShopBonus(account, 3)),
    // Bubble is account-wide, so it belongs on the account-level multi too. Alchemy is serialized
    // (index.ts) well before gallery in the same pass, so there is no stale-data window to guard.
    percent('Bubble', Math.min(20, getBubbleBonus(account, 'CODFREY_RULZ_OK', false))),
    // Game: min(CardLv("w7a11"), 10) - the coefficient is 1 and the cap is on the level itself.
    percent('Card (Coralcave Crab)', Math.min(getCardLevel(account?.cards, 'w7a11'), 10)),
    percent(companionLineName(49), companionBonus || 0),
    percent('Sushi', getSushiBonus(account, 54))
  ];
}

export const getGalleryBonusMulti = (rawSpelunk: any, account: any, character?: any) => {
  const total = getGalleryBonusSources(rawSpelunk, account, character).reduce((sum, { value }) => sum + (value || 0), 0);
  return 1 + total / 100;
}

export const getGalleryBonusMultiBreakdown = (rawSpelunk: any, account: any, character?: any) =>
  createBreakdown('Gallery bonus multi', getGalleryBonusMulti(rawSpelunk, account, character),
    getGalleryBonusSources(rawSpelunk, account, character), { combine: 'additive' });

// game: "PodiumsOwned"
export const getPodiumsOwned = (rawSpelunk: any, account: any) => {
  const baseValue = rawSpelunk?.[13]?.[4] ?? 0;
  const emporiumBonus = getJadeEmporiumBonus(account, 'Another_Gallery_Podium') ?? 0;
  const gemShopBonus = account?.gemShopPurchases?.find((value: any, index: any) => index === 40) ?? 0;
  const loreBonus = getLoreBonus(account, 5) ? 1 : 0;
  const artifact = isArtifactAcquired(account?.sailing?.artifacts, 'Deathskull')?.bonus ?? 0;
  const eventShopBonus = getEventShopBonus(account, 26);

  return Math.min(19, 1 +
    (Math.ceil(baseValue / 4) +
      (Math.min(1, emporiumBonus) +
        (Math.floor(gemShopBonus / 1) +
          (2 * loreBonus +
            Math.min(2, artifact) + eventShopBonus)))));
}

export const getLv2PodiumsOwned = (account: any) => {
  const clamWorkBonus = 2 * getClamWorkBonus(account, 0);
  const killroyBonus = Math.min(2, getKillRoyShopBonus(account, 3));
  const companionBonus = isCompanionBonusActive(account, 42) ? account?.companions?.list?.at(42)?.bonus : 0;
  const gemShopBonus = Math.floor((account?.gemShopPurchases?.find((value: any, index: any) => index === 40) ?? 0) / 2);
  const lv3Podiums = getLv3PodiumsOwned(account);
  const legendBonus = getLegendTalentBonus(account, 9);
  const artifact = isArtifactAcquired(account?.sailing?.artifacts, 'Deathskull')?.acquired ?? 0;
  const artifactBonus = Math.max(0,
    Math.min(2, Math.round(artifact) - 2) -
    Math.min(1, Math.floor(artifact / 5)));

  return Math.round(clamWorkBonus +
    killroyBonus + companionBonus
    + gemShopBonus + lv3Podiums
    + legendBonus + artifactBonus);
}

export const getLv3PodiumsOwned = (account: any) => {
  const gemShopBonus = Math.floor((account?.gemShopPurchases?.find((value: any, index: any) => index === 40) ?? 0) / 3);
  const artifact = isArtifactAcquired(account?.sailing?.artifacts, 'Deathskull')?.acquired ?? 0;
  const sailingBonus = Math.min(1, Math.floor(artifact / 5));
  const artifactBonus = getLv4PodiumsOwned(account);
  return Math.round(gemShopBonus + sailingBonus + artifactBonus);
}

// game: "Gallery:PodiumsOwned_Lv4"
export const getLv4PodiumsOwned = (account: any) => {
  const companionBonus = isCompanionBonusActive(account, 28) ? account?.companions?.list?.at(28)?.bonus : 0;
  // Pet Mart+: RIP_Tide (28) upgraded adds another Lv4 podium slot (CompLV2 flag).
  const companionLvl2Bonus = isCompanionLvl2Active(account, 28) ? 1 : 0;
  const eventShopBonus = getEventShopBonus(account, 29);
  const artifact = isArtifactAcquired(account?.sailing?.artifacts, 'Deathskull')?.acquired ?? 0;
  const sailingBonus = Math.min(1, Math.floor(artifact / 6)) + Math.min(1, Math.floor(artifact / 7));
  const banMBundle = isBundlePurchased(account, 'ban_m') ? 1 : 0;
  return Math.round(Math.min(1, companionBonus) + Math.min(1, companionLvl2Bonus) + eventShopBonus + sailingBonus + banMBundle);
}

export const getAllTrophies = (rawSpelunk: any, account: any, character?: any) => {
  const rawTrophies = rawSpelunk?.[16] || [];
  const trophyCount = rawTrophies?.length || 0;
  const podiumsOwned = getPodiumsOwned(rawSpelunk, account);
  const maxTrophyIndex = Math.min(trophyCount, 48 + podiumsOwned);
  const bonusMulti = getGalleryBonusMulti(rawSpelunk, account, character);

  // Create sets to track owned trophies
  const ownedTrophyIds = new Set();

  // Track inventory trophies (indices 0-47)
  const maxInventoryIndex = Math.min(48, trophyCount);
  for (let trophyIndex = 0; trophyIndex < maxInventoryIndex; trophyIndex++) {
    if (rawTrophies[trophyIndex] >= 1) {
      ownedTrophyIds.add(rawTrophies[trophyIndex]);
    }
  }

  // Track podium trophies (indices 48+)
  for (let trophyIndex = 48; trophyIndex < maxTrophyIndex; trophyIndex++) {
    const isTrophyFilled = (trophyIndex - 48) < podiumsOwned && rawTrophies[trophyIndex] >= 1;
    if (isTrophyFilled) {
      ownedTrophyIds.add(rawTrophies[trophyIndex]);
    }
  }

  // Get all trophies from items
  const allTrophies = itemsArray
    .filter((item) => item?.Type === 'TROPHY')
    .map((item) => {
      // Extract trophy ID from rawName (e.g., "Trophy1" -> 1)
      const trophyIdMatch = item.rawName?.match(/^Trophy(\d+)$/);
      const trophyId = trophyIdMatch ? parseInt(trophyIdMatch[1], 10) : null;
      const isAcquired = trophyId !== null && ownedTrophyIds.has(trophyId);

      const modifiedItem: any = { ...item };

      if (isAcquired) {
        // Determine if it's in inventory or on podium
        let trophyMultiplier = 0.3 * bonusMulti; // Default inventory multiplier
        let isOnPodium = false;
        let podiumLevel = null;

        // Check if it's on a podium
        for (let trophyIndex = 48; trophyIndex < maxTrophyIndex; trophyIndex++) {
          const isTrophyFilled = (trophyIndex - 48) < podiumsOwned && rawTrophies[trophyIndex] === trophyId;
          if (isTrophyFilled) {
            trophyMultiplier = getTrophyMultiplier(trophyIndex, rawSpelunk, account, character);
            podiumLevel = getPodiumLevel(trophyIndex, account);
            isOnPodium = true;
            break;
          }
        }

        // Apply bonus multiplier
        if (item.UQ1txt && item.UQ1txt as any != '0' && item.UQ1val && item.UQ1val != 0) {
          modifiedItem.UQ1val = notateNumber(Number(item.UQ1val) * trophyMultiplier, 'MultiplierInfo');
        }
        if (item.UQ2txt && item.UQ2txt as any != '0' && item.UQ2val && item.UQ2val != 0) {
          modifiedItem.UQ2val = notateNumber(item.UQ2val * trophyMultiplier, 'MultiplierInfo');
        }

        if (isOnPodium) {
          modifiedItem.podiumLevel = podiumLevel;
          modifiedItem.podiumMultiplier = trophyMultiplier;
        } else {
          modifiedItem.inventoryMultiplier = trophyMultiplier;
        }
      }

      return {
        ...modifiedItem,
        isAcquired
      };
    })
    .filter(isListed)
    .sort((a: any, b: any) => {
      // Sort by acquired status first (acquired first), then by ID
      if (a.isAcquired !== b.isAcquired) {
        return Number(b.isAcquired) - Number(a.isAcquired);
      }
      return (a.ID || 0) - (b.ID || 0);
    });

  return allTrophies;
}

export const getAllNametags = (rawSpelunk: any, account: any, character?: any) => {
  const rawNametags = rawSpelunk?.[17] || [];
  const nametagCount = rawNametags?.length || 0;
  const bonusMulti = getGalleryBonusMulti(rawSpelunk, account, character);

  // Create a map to track owned nametags and their levels
  const ownedNametagsMap = new Map();

  for (let nametagIndex = 0; nametagIndex < nametagCount; nametagIndex++) {
    const nametagOwned = rawNametags[nametagIndex];
    if (nametagOwned >= 1) {
      const nametagItemName = nametagIndex == 6
        ? 'EquipmentNametag6b'
        : 'EquipmentNametag' + nametagIndex;
      ownedNametagsMap.set(nametagItemName, nametagOwned);
    }
  }

  // Get all nametags from items
  const allNametags = itemsArray
    .filter((item) => item?.Type === 'NAMETAG')
    .map((item) => {
      const isAcquired = ownedNametagsMap.has(item.rawName);
      const nametagLevel = isAcquired ? ownedNametagsMap.get(item.rawName) : null;

      const modifiedItem: any = { ...item };

      if (isAcquired && nametagLevel) {
        const bonusMultiplier = getNametagMultiplier(nametagLevel, rawSpelunk, account, character);

        // Apply bonus multiplier
        if (item.UQ1txt && item.UQ1txt as any != '0' && item.UQ1val && item.UQ1val != 0) {
          modifiedItem.UQ1val = notateNumber(Number(item.UQ1val) * bonusMultiplier, 'MultiplierInfo');
        }
        if (item.UQ2txt && item.UQ2txt as any != '0' && item.UQ2val && item.UQ2val != 0) {
          modifiedItem.UQ2val = notateNumber(item.UQ2val * bonusMultiplier, 'MultiplierInfo');
        }
        modifiedItem.level = nametagLevel;
        modifiedItem.nametagMultiplier = bonusMultiplier;
      }

      return {
        ...modifiedItem,
        isAcquired
      };
    })
    .filter(isListed)
    .sort((a: any, b: any) => {
      // Sort by acquired status first (acquired first), then by ID
      if (a.isAcquired !== b.isAcquired) {
        return Number(b.isAcquired) - Number(a.isAcquired);
      }
      return (a.ID || 0) - (b.ID || 0);
    });

  return allNametags;
}
