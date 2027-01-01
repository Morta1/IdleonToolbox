import { bonuses, items, itemsArray, taskUnlocks, toolRecipes } from '@website-data';
import { cleanUnderscore, titleCaseName, tryToParse } from '@utility/helpers';
import { getGalleryBonus, isGalleryActive } from './world-7/gallery';
import { getHatRackBonus, isHatRackActive } from './world-3/hatRack';
import { CAPE_SLOT, getCapeVineBonus, isCapeVineActive } from './world-4/capeVine';
import { getResearchGridBonus } from './world-7/research';


const GALLERY_ITEM_TYPES = ['TROPHY', 'NAMETAG', 'REPLICA_TROPHY', 'REPLICA_NAMETAG'];

export const addStoneDataToEquip = (baseItem: any, stoneData: any) => {
  if (!baseItem || !stoneData) return {};

  // Initialize an array to track stat changes
  const changes: any[] = [];

  const result = Object.keys(stoneData)?.reduce((res, statName) => {
    if (statName === 'UQ1txt' || statName === 'UQ2txt') {
      const preferStoneTxt = baseItem?.Type === 'KEYCHAIN' && stoneData?.[statName];
      return {
        ...res,
        [statName]: preferStoneTxt ? stoneData[statName] : (baseItem?.[statName] || stoneData?.[statName])
      };
    }

    // A keychain's stone replaces its UQ entry rather than adding to it, and the base UQ value can be
    // a comma list ("2,4,6") that would string-concat onto the stone's number. Zero only those - the
    // keychain's own combat stats still count, the way the game reads them off the item definition.
    const rawBaseStat = baseItem?.[statName];
    const isUqValue = statName === 'UQ1val' || statName === 'UQ2val';
    const baseItemStat = ((baseItem?.Type === 'KEYCHAIN' && isUqValue) || isNaN(rawBaseStat))
      ? 0
      : rawBaseStat;
    const stoneStat = stoneData?.[statName];

    if (isNaN(stoneStat)) return { ...res, [statName]: stoneStat };

    if (stoneStat !== 0) {
      changes.push({ [statName]: stoneStat });
    }

    const sum = (baseItemStat || 0) + stoneStat;
    return { ...res, [statName]: parseFloat(sum) };
  }, {});

  // Add the changes array to the result
  return { ...result, changes };

}

export const calculateItemTotalAmount = (array: any[], itemName: string, exact: boolean, isRawName: boolean = false) => {
  return array?.reduce((result, item) => {
    if (exact) {
      if (itemName === (isRawName ? item?.rawName : item?.name)) {
        result += item?.amount;
      }
    }
    else {
      if ((isRawName ? item?.rawName?.includes(itemName) : item?.name?.includes(itemName))) {
        result += item?.amount;
      }
    }
    return result;
  }, 0);
}

export const getStatsFromGear = (character: any, bonusIndex: any, account: any, excludeTools = false) => {
  if (!character) return { value: 0, breakdown: [], newBreakdown: { name: '', sources: [] } };
  const { equipment, tools } = character || {};

  // Chip bonuses for equipment slots
  const silkroadMotherboard = account?.lab?.playersChips?.[character?.playerId]?.find((chip: any) => chip.index === 16) ?? 0;
  const silkroadSoftware = account?.lab?.playersChips?.[character?.playerId]?.find((chip: any) => chip.index === 17) ?? 0;
  const silkroadProcessor = account?.lab?.playersChips?.[character?.playerId]?.find((chip: any) => chip.index === 18) ?? 0;

  // Resolve bonus name from index if needed
  const isEtcBonus = !isNaN(bonusIndex);
  const bonusName = isNaN(bonusIndex) ? bonusIndex : bonuses?.etcBonuses?.[bonusIndex];

  // Items tracked in gallery (TROPHY, NAMETAG) or hatRack (PREMIUM_HELMET) should be skipped
  // Their bonuses come from getGalleryBonus/getHatRackBonus instead. Until the character turns the
  // gallery or hat rack on, TotalStats reads the worn items and gives no gallery or rack bonus.
  const galleryActive = isGalleryActive(character);
  const hatRackActive = isHatRackActive(character);
  const isGalleryOrHatRackItem = (item: any) => {
    const type = item?.Type;
    return (galleryActive && GALLERY_ITEM_TYPES.includes(type)) || (hatRackActive && type === 'PREMIUM_HELMET');
  };
  // Once the Cape Vine is on, the worn cape gives nothing: its bonus comes from getCapeVineBonus
  const capeVineActive = isCapeVineActive(character, account);

  // Well_Dressed research (grid 172): first MISC bonus on attire/clothing (slot 15) gives }x more bonus
  const wellDressedBonus = getResearchGridBonus(account, 172, 0);
  const wellDressedMulti = wellDressedBonus >= 1 ? (1 + wellDressedBonus / 100) : 1;

  // Calculate from equipment
  const equipmentTotal = equipment?.reduce((total: number, item: any, index: number) => {
    if (isGalleryOrHatRackItem(item) || (capeVineActive && index === CAPE_SLOT)) {
      return total; // Skip - bonus comes from gallery/hatRack/capeVine
    }
    const statValue = getStatFromEquipment(item, bonusName);
    // The Silkrode chips double the slot's UQ/etc bonus only - TotalStats applies them inside the
    // UQ branch, never to an item's base stats.
    const chipMultiplier = isEtcBonus && ((index === 3 && silkroadProcessor) || (index === 10 && silkroadMotherboard) || (index === 9 && silkroadSoftware)) ? 2 : 1;
    // Well Dressed scales the misc bonuses only, like the chips above
    const researchMultiplier = isEtcBonus && index === 15 ? wellDressedMulti : 1;
    return total + (statValue * chipMultiplier * researchMultiplier);
  }, 0) || 0;

  // Calculate from tools (no chip multipliers for tools)
  // excludeTools: tool Weapon_Power is skill power (Choppin/Mining/etc.), not combat WP
  const toolsTotal = excludeTools ? 0 : (tools?.reduce((total: number, item: any) => {
    if (isGalleryOrHatRackItem(item)) {
      return total; // Skip - bonus comes from gallery/hatRack
    }
    return total + getStatFromEquipment(item, bonusName);
  }, 0) || 0);

  // Get gallery and hatRack bonuses for tracked item types
  const galleryBonus = galleryActive ? getGalleryBonus(account, bonusName, character) || 0 : 0;
  const hatRackBonus = hatRackActive ? getHatRackBonus(account, bonusName) || 0 : 0;
  const capeVineBonus = capeVineActive ? getCapeVineBonus(account, bonusName) || 0 : 0;

  const gearTotal = equipmentTotal + toolsTotal;
  const value = gearTotal + galleryBonus + hatRackBonus + capeVineBonus;

  return {
    value,
    breakdown: [
      { name: '' },
      { title: titleCaseName(cleanUnderscore(bonusName)) },
      { name: '' },
      { name: 'Equipment', value: gearTotal },
      { name: 'Gallery', value: galleryBonus },
      { name: 'Hat Rack', value: hatRackBonus },
      { name: 'Cape Vine', value: capeVineBonus },
      { name: '' }
    ],
    newBreakdown: {
      name: titleCaseName(cleanUnderscore(bonusName)),
      sources: [
        { name: 'Equipment', value: gearTotal },
        { name: 'Gallery', value: galleryBonus },
        { name: 'Hat Rack', value: hatRackBonus },
        { name: 'Cape Vine', value: capeVineBonus },
      ]
    }
  };
}

export const getStatFromEquipment = (item: any, statName: string) => {
  const misc1 = item?.UQ1txt === statName ? item?.UQ1val : 0;
  const misc2 = item?.UQ2txt === statName ? item?.UQ2val : 0;
  if (item?.[statName]) {
    return item?.[statName]
  }
  return (misc1 ?? 0) + (misc2 ?? 0);
}

export const createItemsWithUpgrades = (charItems: any, stoneData: any, owner: string) => {

  return Array.from(Object.values(charItems ?? {})).reduce((res: any[], item: any, itemIndex) => {
    const stoneResult = addStoneDataToEquip(items?.[item], stoneData?.[itemIndex]);
    let misc = '';
    const maxUpgradeSlots = Math.max((stoneResult as any)?.Upgrade_Slots_Left ?? 0, items?.[item]?.Upgrade_Slots_Left ?? 0);
    const it = { ...items?.[item], ...stoneResult, maxUpgradeSlots };
    if (it?.UQ1txt) {
      misc += it?.UQ1txt;
    }
    if (it?.UQ2txt) {
      misc += ` ${it?.UQ2txt}`;
    }
    const resultItem: any = {
      name: items?.[item]?.displayName, rawName: item,
      owner,
      ...(item === 'Blank' ? {} : it),
      misc
    };
    if (resultItem?.Premiumified) {
      if (!resultItem.UQ1txt) {
        delete resultItem.UQ1val;
      }
      if (!resultItem.UQ2txt) {
        delete resultItem.UQ2val;
      }
      // delete resultItem.UQ1txt;
      // delete resultItem.UQ2txt;
      delete resultItem.Defence;
      delete resultItem.Weapon_Power;
      delete resultItem.Reach;
    }
    return item ? [...res, resultItem] : res
  }, []);
}


export const getTotalStatFromEquipment = (arr: any, statKey: any, statName: any) => {
  return arr?.reduce((sum: any, item: any) => {
    if (item?.[statKey] && item?.[statKey] === statName) {
      return sum + item?.Amount;
    }
    return sum;
  }, 0);
}

export const findItemInInventory = (arr: any, itemName: any) => {
  if (!itemName) return {};
  return (arr ?? []).reduce((res: any, item: any) => {
    const { name, owner, amount } = item;
    if (name === itemName) {
      // an owner can hold the same item in multiple stacks, sum them all
      const stackAmount = amount ?? 1;
      if (res?.[owner]) {
        return { ...res, [owner]: { amount: res?.[owner]?.amount + stackAmount } };
      }
      else {
        return { ...res, [owner]: { amount: stackAmount } };
      }
    }
    return res;
  }, {});
};

export const findItemByDescriptionInInventory = (arr: any, desc: any) => {
  if (!desc) return {};
  const relevantItems = (arr ?? []).filter(({
    misc,
    description
  }: any) => cleanUnderscore(description)?.toLowerCase()?.includes(desc?.toLowerCase()) || cleanUnderscore(misc)?.toLowerCase()?.includes(desc?.toLowerCase()), []);
  return relevantItems?.reduce((res: any, item: any) => {
    const itemExistsIndex = res?.findIndex((i: any) => i?.rawName === item?.rawName);
    const itemExists = res?.[itemExistsIndex];
    if (itemExists) {
      const ownerExist = itemExists?.owners?.includes(item?.owner);
      const owners = ownerExist ? itemExists?.owners : [...itemExists?.owners,
      item?.owner]
      if (itemExists?.misc === item?.misc) {
        res?.splice(itemExistsIndex, 1);
      }
      res = [...res, { ...item, owners: owners }]
    }
    else {
      res = [...res, { ...item, owners: [item?.owner] }]
    }
    return res;
  }, []);
};

export const flattenCraftObject = (craft: any) => {
  if (!craft) return [];
  const uniques: Record<string, any> = {};
  const tempCraft = structuredClone((craft));

  const flatten = (innerCraft: any, unique: any) => {
    return innerCraft?.reduce((result: any, nextCraft: any) => {
      result.push(nextCraft);
      if (nextCraft.materials) {
        result = result.concat(flatten(nextCraft?.materials, unique));
        nextCraft.materials = [];
      }
      if (uniques[nextCraft?.itemName]) {
        uniques[nextCraft?.itemName].itemQuantity += nextCraft?.itemQuantity;
      }
      else {
        uniques[nextCraft?.itemName] = nextCraft;
      }
      return result;
    }, []);
  }

  flatten(tempCraft?.materials, uniques);
  return Object.values(uniques);
};

export const findQuantityOwned = (items: any, itemName: any) => {
  const inventoryItem = findItemInInventory(items, itemName);
  return Object.entries(inventoryItem)?.reduce((res, [owner, { amount }]: any) => {
    return {
      amount: res?.amount + amount,
      owner: [...res?.owner, owner]
    };
  }, { amount: 0, owner: [] as any[] });
}

export const addEquippedItems = (characters: any, shouldInclude: any) => {
  return shouldInclude ? (characters ?? []).reduce((res: any, {
    tools,
    equipment,
    food
  }: any) => [...res, ...(tools || []), ...(equipment || []), ...(food || [])], [])
    .filter(({ rawName }: any) => rawName !== 'Blank')
    .map((item: any) => item?.amount ? item : { ...item, amount: 1 }) : [];
};

export const getAllItems = (characters: any, account: any) => {
  const charItems = characters?.reduce((res: any, { inventory = [] }) => [...res, ...inventory], []);
  const fromForge = account?.forge?.list?.reduce((acc: any, { bar, barrel, ore }: any) => ([...acc, bar, barrel, ore]), []);
  return [...(charItems || []), ...(account?.storage?.list || []), ...(fromForge || [])];
}

export const mergeItemsByOwner = (items: any) => {
  const mergedItems: Record<string, any> = {};

  (items ?? []).forEach((item: any) => {
    if (!item.displayName) return;
    const key = item.owner + item.displayName;
    if (mergedItems[key]) {
      mergedItems[key].amount += item.amount;
    }
    else {
      mergedItems[key] = { ...item };
    }
  });
  return Object.values(mergedItems);
}

export const getAllTools = () => {
  const pickaxes = itemsArray?.filter(({ rawName }) => rawName?.match(/EquipmentTools[0-9]+/))
    ?.filter(({ rawName }) => rawName !== 'EquipmentTools13' && rawName !== 'EquipmentTools10');
  const hatchets = itemsArray?.filter(({ rawName }) => rawName?.match(/EquipmentToolsHatchet[0-9]+/))
    ?.filter(({ rawName }) => rawName !== 'EquipmentToolsHatchet0' &&
      rawName !== 'EquipmentToolsHatchet3' && rawName !== 'EquipmentToolsHatchet11');
  const fishingRods = itemsArray?.filter(({ rawName }) => rawName?.match(/FishingRod[0-9]+/))
    ?.filter(({ rawName }) => rawName !== 'FishingRod1');
  const catchingNets = itemsArray?.filter(({ rawName }) => rawName?.match(/CatchingNet[0-9]+/))
    ?.filter(({ rawName }) => rawName !== 'CatchingNet1');
  const traps = itemsArray?.filter(({ rawName }) => rawName?.match(/TrapBoxSet[0-9]+/));
  const skulls = itemsArray?.filter(({ rawName }) => rawName?.match(/WorshipSkull[0-9]+/))
    ?.filter(({ rawName }) => rawName !== 'WorshipSkull8');
  const dnaGuns = itemsArray?.filter(({ rawName }) => rawName?.match(/DNAgun[0-9]+/));
  return [pickaxes, hatchets, fishingRods, catchingNets, traps, skulls, dnaGuns]
}

// Tool recipes only a monster drop opens: the game's drop tables give DNAgun3, its own drop code DNAgun1 and DNAgun2
const DROPPED_TOOL_RECIPES = ['DNAgun1', 'DNAgun2', 'DNAgun3'];

// What keeps the account from crafting each tool, by raw name; a tool it can craft, or one with no recipe, has no entry.
// `anvilTab` is the tab to craft first. `recipe` is where its locked recipe comes from, null when nothing in the game
// opens it yet: new tools ship with their recipe locked for everyone.
export const getToolRecipeLocks = (idleonData: IdleonData): Record<string, { anvilTab?: number, recipe?: 'tasks' | 'drop' | null }> => {
  // -1 (or a slot the save predates, which the game fills with -1 on load) is a locked recipe
  const recipeStatus = tryToParse(idleonData?.AnvilCraftStatus);
  const anvilTabsOwned = Number(idleonData?.CYAnvilTabsOwned ?? 1);
  const taskRecipes = new Set((taskUnlocks as any[])?.flat(2)?.map((unlock: any) => unlock?.rawName));
  return Object.entries(toolRecipes as Record<string, number[]>).reduce((locks: any, [rawName, [tab, slot]]) => {
    const locked = !((recipeStatus?.[tab]?.[slot] ?? -1) >= 0);
    const recipe = taskRecipes.has(rawName) ? 'tasks' : DROPPED_TOOL_RECIPES.includes(rawName) ? 'drop' : null;
    if (locked && !recipe) return { ...locks, [rawName]: { recipe } };
    if (tab >= anvilTabsOwned) return { ...locks, [rawName]: { anvilTab: tab + 1 } };
    return locked ? { ...locks, [rawName]: { recipe } } : locks;
  }, {});
};

export const calcTrophiesFound = (looty: any) => {
  return looty?.lootyRaw?.reduce((sum: any, itemName: any) => sum + ((String(itemName || '')?.includes('Trophy'))
    ? 1
    : 0), 0)
}
export const calcObolsFound = (looty: any) => {
  return looty?.lootyRaw?.reduce((sum: any, itemName: any) => sum + ((String(itemName || '')?.includes('Obol'))
    ? 1
    : 0), 0)
}

export const calcNametagsFound = (looty: any) => {
  return looty?.lootyRaw?.reduce((sum: any, itemName: any) => sum + ((String(itemName || '')?.includes('EquipmentNametag'))
    ? 1
    : 0), 0)
}