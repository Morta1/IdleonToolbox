import { getPrinterExclusions } from '@parsers/world-3/printer';
import { getCrystalCountdownSkills } from '@parsers/talents';
import { getRawShopItems } from '@parsers/shops';
import { getRawRefinerySalts } from '@parsers/misc';

export const migrateToVersion2 = (config = {}) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.['World 2']?.alchemy) {
    let alchemyOptions = dashboardConfig.account['World 2'].alchemy.options.map((option) => {
      const { name, category } = option;
      if (name === 'bargainTag' && !category) {
        return { ...option, category: 'liquidShop' };
      }
      if (name === 'sigils' && !category) {
        return { ...option, category: 'sigils' };
      }
      return option;
    });
    const alchemyGemsExist = alchemyOptions.find(({ name }) => name === 'gems');
    if (!alchemyGemsExist) {
      alchemyOptions = alchemyOptions.toSpliced(1, 0, { name: 'gems', checked: true });
    }
    dashboardConfig.account['World 2'].alchemy.options = alchemyOptions;
  }
  dashboardConfig.version = 2;
  return dashboardConfig;
}
export const migrateToVersion3 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }
  if (dashboardConfig?.account?.['World 5']?.hole?.options?.length === 7) {
    dashboardConfig.account['World 5'].hole.options = [
      ...dashboardConfig?.account?.['World 5']?.hole?.options,
      {
        name: 'justice',
        checked: true,
        type: 'input',
        props: { label: 'Reward multi threshold', value: 1, minValue: 1, helperText: '' }
      }
    ]
  }

  if (dashboardConfig?.timers?.['World 5'] && !dashboardConfig?.timers?.['World 5']?.justice) {
    dashboardConfig.timers['World 5'] = {
      ...dashboardConfig.timers['World 5'],
      justice: { checked: true, options: [] }
    }
  }
  dashboardConfig.version = 3;
  return dashboardConfig
}

export const migrateToVersion4 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }
  if (dashboardConfig?.account?.General?.etc?.options?.length === 6) {
    dashboardConfig.account.General.etc.options = [
      ...dashboardConfig.account.General.etc.options,
      { name: 'familyObols', checked: true }
    ]
  }

  dashboardConfig.version = 4;
  return dashboardConfig
}

export const migrateToVersion5 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }
  if (dashboardConfig?.timers?.['World 3'] && !dashboardConfig?.timers?.['World 3']?.equinox) {
    dashboardConfig.timers['World 3'] = {
      ...dashboardConfig?.timers?.['World 3'],
      equinox: { checked: true, options: [] }
    }
  }

  dashboardConfig.version = 5;
  return dashboardConfig
}

export const migrateToVersion6 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }
  if (dashboardConfig?.account?.['World 1'] && dashboardConfig?.account?.['World 1']?.stamps?.options?.length === 1) {
    dashboardConfig.account['World 1'].stamps.options = [
      ...dashboardConfig.account['World 1'].stamps.options,
      { name: 'showGildedWhenNoAtomDiscount', checked: false }
    ]
  }

  dashboardConfig.version = 6;
  return dashboardConfig
}

export const migrateToVersion7 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }
  if (dashboardConfig?.account?.['World 3'] && !dashboardConfig?.account?.['World 3']?.traps) {
    dashboardConfig.account['World 3'].traps = {
      checked: true,
      options: [{ name: 'trapsOverdue', checked: true }]
    }
  }

  dashboardConfig.version = 7;
  return dashboardConfig
}

export const migrateToVersion8 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.['World 1'] && !dashboardConfig?.account?.['World 1']?.forge) {
    dashboardConfig.account['World 1'].forge = {
      checked: true,
      options: [{ name: 'emptySlots', checked: true }]
    }
  }
  if (dashboardConfig?.account?.['World 4'] && dashboardConfig?.account?.['World 4']?.cooking?.options?.length === 1) {
    dashboardConfig.account['World 4'].cooking.options = [
      ...dashboardConfig.account['World 4'].cooking.options,
      {
        name: 'ribbons',
        type: 'input',
        props: { label: 'Ribbons threshold', value: 0, maxValue: 28, minValue: 0, helperText: 'Empty ribbon slots' },
        checked: true
      }
    ]
  }

  dashboardConfig.version = 8;
  return dashboardConfig
}
export const migrateToVersion9 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.['World 6'] && dashboardConfig?.account?.['World 6']?.summoning?.options?.length === 1) {
    dashboardConfig.account['World 6'].summoning.options = [
      ...dashboardConfig.account['World 6'].summoning.options,
      { name: 'battleAttempts', checked: true }
    ]
  }

  dashboardConfig.version = 9;
  return dashboardConfig
}
export const migrateToVersion10 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  const anvilOptions = dashboardConfig?.characters?.anvil?.options?.filter(({ name }) => name !== 'anvilOverdue' && name !== 'showAlertBeforeFull');
  if (dashboardConfig?.characters?.anvil) {
    dashboardConfig.characters.anvil.options = [
      ...anvilOptions,
      {
        name: 'anvilOverdue',
        type: 'input',
        props: { label: 'Minutes', value: 30, minValue: 1, helperText: 'alert X minutes before full' },
        checked: true
      }
    ]
  }

  const printerOptions = dashboardConfig?.account?.['World 3']?.printer?.options?.filter(({ name }) => name !== 'includeOakAndCopper');
  if (dashboardConfig?.account?.['World 3']?.printer?.options?.length === 2) {
    dashboardConfig.account['World 3'].printer.options = [
      { name: 'includeOakTree', category: 'atoms', checked: false },
      { name: 'includeCopper', checked: false },
      { name: 'includeSporeCap', checked: true },
      ...printerOptions
    ]
  }

  dashboardConfig.version = 10;
  return dashboardConfig
}

export const migrateToVersion11 = (config, baseTrackers) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.characters?.anvil) {
    dashboardConfig.characters.anvil.options = baseTrackers?.characters?.anvil?.options;
  }

  if (dashboardConfig?.account?.['World 3']?.printer) {
    dashboardConfig.account['World 3'].printer.options = baseTrackers?.account['World 3']?.printer?.options
  }

  dashboardConfig.version = 11;
  return dashboardConfig
}

export const migrateToVersion12 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.etc?.options?.length === 6) {
    dashboardConfig.account.etc.options = [
      ...dashboardConfig?.account?.etc?.options,
      { name: 'freeCompanion', checked: true }
    ];
  }

  if (dashboardConfig?.account?.['World 4']?.cooking?.options?.length === 2) {
    dashboardConfig.account['World 4'].cooking.options = [
      ...dashboardConfig.account['World 4'].cooking.options,
      { name: 'meals', checked: true }
    ];
  }

  const unspentPointsField = dashboardConfig?.characters?.anvil?.options?.find(({ name }) => name === 'unspentPoints');
  if (unspentPointsField?.type !== 'input') {
    dashboardConfig.characters.anvil.options = dashboardConfig.characters.anvil.options?.map((option) => {
      if (option?.name === 'unspentPoints') {
        return {
          name: 'unspentPoints',
          type: 'input',
          props: { label: 'Points Threshold', value: 1, minValue: 1, helperText: '' },
          checked: true
        }
      }
      return option;
    });
  }

  dashboardConfig.version = 12;
  return dashboardConfig
}

export const migrateToVersion13 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  const updatedPrinter = dashboardConfig?.account?.['World 3']?.printer?.options?.filter(({ name }) => name === 'showAlertWhenFull');
  if (dashboardConfig?.account?.['World 3']?.printer?.options?.length > 2) {
    dashboardConfig.account['World 3'].printer.options = [
      {
        name: 'includeResource',
        type: 'array',
        props: { value: getPrinterExclusions(), type: 'img' },
        checked: true,
        category: 'atoms'
      },
      ...updatedPrinter
    ]
  }

  dashboardConfig.version = 13;
  return dashboardConfig
}

export const migrateToVersion14 = (config, baseTrackers) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (!dashboardConfig.timers) {
    dashboardConfig.timers = {};
    if (!dashboardConfig?.timers?.['World 5']) {
      dashboardConfig.timers['World 5'] = baseTrackers?.timers?.['World 5'];
    }
  }

  const cookingOptions = dashboardConfig.account['World 4'].cooking.options.map((meal) => {
    if (meal?.name === 'meals') return { name: 'meals', checked: true, category: 'meals' };
    return meal;
  })
  if (dashboardConfig?.account?.['World 4'] && dashboardConfig?.account?.['World 4']?.cooking?.options) {
    dashboardConfig.account['World 4'].cooking.options = [
      ...cookingOptions,
      { name: 'alertOnlyCookedMeal', checked: false }
    ]
  }

  dashboardConfig.version = 14;
  return dashboardConfig
}

export const migrateToVersion15 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.['World 5']?.hole?.options?.length === 8) {
    dashboardConfig.account['World 5'].hole.options = [
      ...dashboardConfig?.account?.['World 5']?.hole?.options,
      { name: 'villagersLevelUp', checked: true }
    ]
  }

  if (!dashboardConfig?.timers?.['World 5']?.wisdom) {
    dashboardConfig.timers['World 5'] = {
      ...dashboardConfig.timers['World 5'],
      wisdom: { checked: true, options: [] }
    }
  }

  dashboardConfig.version = 15;
  return dashboardConfig
}

export const migrateToVersion16 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.['World 5']?.hole?.options?.length === 9) {
    dashboardConfig.account['World 5'].hole.options = [
      ...dashboardConfig?.account?.['World 5']?.hole?.options,
      {
        name: 'wisdom',
        checked: true,
        type: 'input',
        props: { label: 'Reward multi threshold', value: 1, minValue: 1, helperText: '' }
      }
    ]
  }

  dashboardConfig.version = 16;
  return dashboardConfig
}

export const migrateToVersion17 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.['World 6']?.farming?.options?.length === 3) {
    dashboardConfig.account['World 6'].farming.options = [
      ...dashboardConfig?.account?.['World 6']?.farming?.options,
      {
        name: 'beanTrade',
        type: 'input',
        props: { label: 'Bean trade value', value: 1, minValue: 1, helperText: '' },
        checked: false
      }
    ]
  }

  dashboardConfig.version = 17;
  return dashboardConfig
}

export const migrateToVersion18 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.['World 5']?.hole?.options?.length === 10) {
    dashboardConfig.account['World 5'].hole.options = [
      ...dashboardConfig.account['World 5'].hole.options,
      {
        name: 'jars',
        checked: true,
        type: 'input',
        props: { label: 'Jars threshold', value: 120, minValue: 1, maxValue: 120, helperText: 'Max of 120 jars' }
      }
    ]
  }

  if (dashboardConfig?.account?.['World 4']?.breeding?.options?.length === 3) {
    dashboardConfig.account['World 4'].breeding.options = [
      ...dashboardConfig.account['World 4'].breeding.options,
      { name: 'breedability', type: 'input', props: { label: 'Level threshold', value: 5 }, checked: true }
    ]
  }

  dashboardConfig.version = 18;
  return dashboardConfig
}
export const migrateToVersion19 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.['World 2']?.islands?.options?.length === 2) {
    dashboardConfig.account['World 2'].islands.options = [
      ...dashboardConfig.account['World 2'].islands.options,
      { name: 'garbageUpgrade', checked: true }
    ]
  }

  dashboardConfig.version = 19;
  return dashboardConfig
}

export const migrateToVersion20 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.['World 5']?.hole?.options?.length === 11) {
    dashboardConfig.account['World 5'].hole.options = [
      ...dashboardConfig?.account?.['World 5']?.hole?.options,
      { name: 'studyLevelUp', checked: true }
    ]
  }

  dashboardConfig.version = 20;
  return dashboardConfig
}

export const migrateToVersion21 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.characters?.crystalCountdown?.options?.length === 2) {
    dashboardConfig.characters.crystalCountdown.options = [
      ...dashboardConfig.characters.crystalCountdown.options,
      {
        category: 'skills',
        name: 'skills',
        type: 'array',
        props: { value: getCrystalCountdownSkills(), type: 'img' },
        checked: true
      }
    ]
  }

  dashboardConfig.version = 21;
  return dashboardConfig
}
export const migrateToVersion22 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.characters?.crystalCountdown?.options?.length === 3) {
    dashboardConfig.characters.crystalCountdown.options = dashboardConfig.characters.crystalCountdown.options.map((item, index) => {
      if (index === 1) {
        return { name: 'showNonMaxed', checked: true }
      }
      return item;
    })
  }

  dashboardConfig.version = 22;
  return dashboardConfig
}
export const migrateToVersion23 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (!dashboardConfig?.account?.['World 6']?.etc) {
    dashboardConfig.account['World 6'].etc = {
      checked: true,
      options: [
        {
          name: 'emperor',
          type: 'input',
          props: { label: 'Attempts', value: 20 },
          checked: true
        }
      ]
    }
  }

  dashboardConfig.version = 23;
  return dashboardConfig
}
export const migrateToVersion24 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (!dashboardConfig?.characters?.classSpecific) {
    dashboardConfig.characters.classSpecific = {
      checked: true, options: [
        { name: 'wrongItems', checked: true, helperText: 'Alert when using class-specific form items while outside form' },
        {
          name: 'betterWeapon',
          checked: true,
          helperText: 'Alert when there\'s a better form class-specific weapon in your inventory'
        }
      ]
    }
  }

  dashboardConfig.version = 24;
  return dashboardConfig
}

export const migrateToVersion25 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  const options = dashboardConfig?.account?.['World 2']?.killRoy?.options;
  if (Array.isArray(options)) {
    if (options.length === 0) {
      dashboardConfig.account['World 2'].killRoy.options = [
        { name: 'general', checked: true, helperText: 'Alert when Killroy is available' },
        { name: 'underHundredKills', checked: true, helperText: 'Alert when current Killroy has monsters below 100 kills (for equinox)' }
      ]
    }
  }

  dashboardConfig.version = 25;
  return dashboardConfig
}

export const migrateToVersion26 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (!dashboardConfig?.account) {
    dashboardConfig.account = {};
  }
  if (!dashboardConfig?.account?.['World 7']) {
    dashboardConfig.account['World 7'] = {};
  }

  dashboardConfig.version = 26;
  return dashboardConfig
}

export const migrateToVersion27 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (!dashboardConfig?.account?.['World 7']?.gallery) {
    if (!dashboardConfig?.account) {
      dashboardConfig.account = {};
    }
    if (!dashboardConfig?.account?.['World 7']) {
      dashboardConfig.account['World 7'] = {};
    }
    dashboardConfig.account['World 7'].gallery = {
      checked: true,
      options: [{ name: 'trophiesMissing', checked: true }, { name: 'nametagsMissing', checked: true }]
    };
  }

  dashboardConfig.version = 27;
  return dashboardConfig
}

export const migrateToVersion28 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (!dashboardConfig?.account) {
    dashboardConfig.account = {};
  }
  if (!dashboardConfig?.account?.['World 7']) {
    dashboardConfig.account['World 7'] = {};
  }

  if (!dashboardConfig?.account?.['World 7']?.spelunking) {
    dashboardConfig.account['World 7'].spelunking = {
      checked: true,
      options: [{ name: 'pageReads', checked: true }]
    };
  }

  if (!dashboardConfig?.account?.['World 7']?.legendTalents) {
    dashboardConfig.account['World 7'].legendTalents = {
      checked: true,
      options: [{ name: 'pointsLeftToSpend', checked: true }]
    };
  }

  const superTalentOptionExists = dashboardConfig?.characters?.talents?.options?.find(({ name }) => name === 'superTalentLeftToSpend');
  if (dashboardConfig?.characters?.talents && !superTalentOptionExists) {
    dashboardConfig.characters.talents.options = [
      ...(dashboardConfig.characters.talents.options || []),
      { name: 'superTalentLeftToSpend', checked: true }
    ];
  }

  dashboardConfig.version = 28;
  return dashboardConfig
}

export const migrateToVersion29 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (!dashboardConfig?.account) {
    dashboardConfig.account = {};
  }
  if (!dashboardConfig?.account?.['World 7']) {
    dashboardConfig.account['World 7'] = {};
  }

  if (!dashboardConfig?.account?.['World 7']?.zenithMarket) {
    dashboardConfig.account['World 7'].zenithMarket = {
      checked: true,
      options: [{ name: 'doubleCluster', checked: true }]
    };
  }

  if (!dashboardConfig?.account?.['World 7']?.spelunking) {
    dashboardConfig.account['World 7'].spelunking = {
      checked: true,
      options: [{ name: 'pageReads', checked: true }]
    };
  }

  if (dashboardConfig?.account?.['World 7']?.spelunking?.options?.length === 1) {
    dashboardConfig.account['World 7'].spelunking.options = [
      ...dashboardConfig.account['World 7'].spelunking.options,
      {
        name: 'fullStaminaCharacters',
        type: 'input',
        props: { label: 'Characters threshold', value: 1, minValue: 1 },
        checked: true
      },
      {
        name: 'overstimLevel',
        type: 'input',
        props: { label: 'Overstim level threshold', value: 1, minValue: 1 },
        checked: true
      }
    ];
  }

  if (!dashboardConfig?.account) {
    dashboardConfig.account = {};
  }
  if (!dashboardConfig?.account?.['World 7']) {
    dashboardConfig.account['World 7'] = {};
  }
  if (!dashboardConfig?.account?.['World 7']?.construction) {
    dashboardConfig.account['World 7'].construction = {
      checked: true,
      options: []
    };
  }

  const jeweledCogsOptionExists = dashboardConfig?.account?.['World 7']?.construction?.options?.find(({ name }) => name === 'jeweledCogs');
  if (!jeweledCogsOptionExists) {
    dashboardConfig.account['World 7'].construction.options = [
      ...(dashboardConfig.account['World 7'].construction.options || []),
      { name: 'jeweledCogs', checked: true }
    ];
  }

  dashboardConfig.version = 29;
  return dashboardConfig
}

export const migrateToVersion30 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.General?.shops?.options) {
    dashboardConfig.account.General.shops.options = dashboardConfig.account.General.shops.options.map((option) => {
      if (option?.name === 'shops' && option?.type === 'array') {
        return {
          ...option,
          props: { value: getRawShopItems(), type: 'img' }
        };
      }
      return option;
    });
  }

  dashboardConfig.version = 30;
  return dashboardConfig
}

export const migrateToVersion31 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.account?.['World 6']?.farming?.options?.length === 4) {
    dashboardConfig.account['World 6'].farming.options = [
      ...dashboardConfig.account['World 6'].farming.options,
      { name: 'exoticPurchases', checked: true }
    ];
  }

  if (dashboardConfig?.account?.['World 7']?.legendTalents?.options?.length === 1) {
    dashboardConfig.account['World 7'].legendTalents.options = [
      ...dashboardConfig.account['World 7'].legendTalents.options,
      { name: 'cheaperMasterclassUpgrades', checked: true }
    ];
  }

  dashboardConfig.version = 31;
  return dashboardConfig
}

export const migrateToVersion32 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  // Migrate individual villager timers to grouped "villagers" timer
  if (dashboardConfig?.timers?.['World 5']) {
    const world5Timers = dashboardConfig.timers['World 5'];
    const villagerTimerNames = ['villagerExplore', 'villagerEngineer', 'villagerBonuses', 'villagerMeasure', 'villagerStudies'];

    // Check if any individual villager timers exist
    const hasIndividualTimers = villagerTimerNames.some(name => world5Timers[name]);

    if (hasIndividualTimers) {
      // Determine if any were checked (preserve user preference)
      const anyChecked = villagerTimerNames.some(name => world5Timers[name]?.checked);

      // Remove individual villager timers
      const { villagerExplore, villagerEngineer, villagerBonuses, villagerMeasure, villagerStudies, ...restTimers } = world5Timers;

      // Add grouped villagers timer
      dashboardConfig.timers['World 5'] = {
        ...restTimers,
        villagers: { checked: anyChecked, options: [] }
      };
    } else if (!world5Timers?.villagers) {
      // If no individual timers exist and villagers doesn't exist, add it with default checked
      dashboardConfig.timers['World 5'] = {
        ...world5Timers,
        villagers: { checked: true, options: [] }
      };
    }
  }

  dashboardConfig.version = 32;
  return dashboardConfig
}

export const migrateToVersion33 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  // Add hatRack alert configuration to World 3
  if (dashboardConfig?.account?.['World 3'] && !dashboardConfig.account['World 3'].hatRack) {
    dashboardConfig.account['World 3'].hatRack = {
      checked: true,
      options: [{ name: 'hatsMissing', checked: true }]
    };
  }

  dashboardConfig.version = 33;
  return dashboardConfig;
}

export const migrateToVersion34 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  // Migrate construction options in all worlds
  Object.keys(dashboardConfig?.account || {}).forEach((worldKey) => {
    const world = dashboardConfig.account[worldKey];

    if (world?.construction?.options) {
      const options = world.construction.options;

      // Find and migrate 'materials' option
      const materialsIndex = options.findIndex(opt => opt.name === 'materials');
      if (materialsIndex !== -1 && options[materialsIndex].category === 'refinery') {
        options[materialsIndex] = {
          name: 'materials',
          type: 'array',
          props: { value: getRawRefinerySalts(), type: 'img' },
          checked: options[materialsIndex].checked,
          category: 'Materials'
        };
      }

      // Find and migrate 'rankUp' option
      const rankUpIndex = options.findIndex(opt => opt.name === 'rankUp');
      if (rankUpIndex !== -1) {
        options[rankUpIndex] = {
          name: 'rankUp',
          type: 'array',
          props: { value: getRawRefinerySalts(), type: 'img' },
          checked: options[rankUpIndex].checked,
          category: 'Refinery Rank up'
        };
      }
    }
  });

  dashboardConfig.version = 34;
  return dashboardConfig;
};

export const migrateToVersion35 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  const timers = dashboardConfig.timers || {};
  const clickersDefaults = {
    featherRestart: { checked: true, options: [], category: 'Orion' },
    megaFeatherRestart: { checked: true, options: [] },
    fisherooReset: { checked: true, options: [], category: 'Poppy' },
    greatestCatch: { checked: true, options: [] },
    megaFleshRestart: { checked: true, options: [], category: 'Bubba' }
  };

  const clickers = { ...(timers.Clickers || {}) };
  if (timers['World 1']) {
    if (timers['World 1'].featherRestart) {
      clickers.featherRestart = { ...timers['World 1'].featherRestart, options: [], category: 'Orion' };
    }
    if (timers['World 1'].megaFeatherRestart) {
      clickers.megaFeatherRestart = { ...timers['World 1'].megaFeatherRestart, options: [] };
    }
  }
  if (timers['World 2']) {
    if (timers['World 2'].fisherooReset) {
      clickers.fisherooReset = { ...timers['World 2'].fisherooReset, options: [], category: 'Poppy' };
    }
    if (timers['World 2'].greatestCatch) {
      clickers.greatestCatch = { ...timers['World 2'].greatestCatch, options: [] };
    }
  }
  Object.keys(clickersDefaults).forEach((key) => {
    if (!clickers[key]) clickers[key] = clickersDefaults[key];
  });

  const { 'World 1': _w1, 'World 2': _w2, ...restTimers } = timers;

  dashboardConfig.timers = {
    ...restTimers,
    Clickers: clickers
  };

  dashboardConfig.version = 35;
  return dashboardConfig;
};

export const migrateToVersion36 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  // Add skulls to World 2 killRoy options
  const killRoyOptions = dashboardConfig?.account?.['World 2']?.killRoy?.options;
  if (Array.isArray(killRoyOptions) && !killRoyOptions.some((opt) => opt?.name === 'skulls')) {
    dashboardConfig.account['World 2'].killRoy.options = [
      ...killRoyOptions,
      { name: 'skulls', checked: true, helperText: 'Alert when you have unspent killroy skulls' }
    ];
  }

  dashboardConfig.version = 36;
  return dashboardConfig;
};

export const migrateToVersion37 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (dashboardConfig?.timers?.Etc) {
    if (!dashboardConfig.timers.Etc.bonusTimeLeft) {
      dashboardConfig.timers.Etc = {
        ...dashboardConfig.timers.Etc,
        bonusTimeLeft: { checked: true, options: [] }
      };
    }
    if (!dashboardConfig.timers.Etc.meritocracyTimeLeft) {
      dashboardConfig.timers.Etc = {
        ...dashboardConfig.timers.Etc,
        meritocracyTimeLeft: { checked: true, options: [] }
      };
    }
  }

  dashboardConfig.version = 37;
  return dashboardConfig;
};

export const migrateToVersion38 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  // Re-apply salt list to construction trackers now that we have 9 salts instead of 6
  Object.keys(dashboardConfig?.account || {}).forEach((worldKey) => {
    const world = dashboardConfig.account[worldKey];

    if (world?.construction?.options) {
      const options = world.construction.options;
      const salts = getRawRefinerySalts();

      const materialsIndex = options.findIndex(opt => opt.name === 'materials');
      if (materialsIndex !== -1) {
        options[materialsIndex] = {
          ...options[materialsIndex],
          props: { value: salts, type: 'img' }
        };
      }

      const rankUpIndex = options.findIndex(opt => opt.name === 'rankUp');
      if (rankUpIndex !== -1) {
        options[rankUpIndex] = {
          ...options[rankUpIndex],
          props: { value: salts, type: 'img' }
        };
      }
    }
  });

  dashboardConfig.version = 38;
  return dashboardConfig;
};

export const migrateToVersion39 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (!dashboardConfig?.account?.['World 7']?.minehead) {
    if (!dashboardConfig?.account) dashboardConfig.account = {};
    if (!dashboardConfig?.account?.['World 7']) dashboardConfig.account['World 7'] = {};
    dashboardConfig.account['World 7'].minehead = {
      checked: true,
      options: [{ name: 'dailyTries', checked: true }]
    };
  }

  dashboardConfig.version = 39;
  return dashboardConfig;
};

export const migrateToVersion40 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  const etcOptions = dashboardConfig?.account?.General?.etc?.options;
  if (etcOptions && !etcOptions.some(opt => opt.name === 'petMartGems')) {
    etcOptions.push({ name: 'petMartGems', checked: true });
  }

  dashboardConfig.version = 40;
  return dashboardConfig;
};

export const migrateToVersion41 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (!dashboardConfig?.account?.['World 7']?.research) {
    if (!dashboardConfig.account) dashboardConfig.account = {};
    if (!dashboardConfig.account['World 7']) dashboardConfig.account['World 7'] = {};
    dashboardConfig.account['World 7'].research = {
      checked: true,
      options: [
        {
          name: 'insightLevel',
          type: 'input',
          props: { label: 'Insight level threshold', value: 3, minValue: 1 },
          checked: true
        }
      ]
    };
  }

  if (!dashboardConfig?.timers?.['World 7']) {
    if (!dashboardConfig.timers) dashboardConfig.timers = {};
    dashboardConfig.timers['World 7'] = {
      researchLevelUp: { checked: true, options: [] }
    };
  }

  dashboardConfig.version = 41;
  return dashboardConfig;
};

export const migrateToVersion42 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  const libraryOptions = dashboardConfig?.account?.['World 3']?.library?.options;
  if (libraryOptions) {
    dashboardConfig.account['World 3'].library.options = libraryOptions.map((option) => {
      if (option.name === 'books' && !option.type) {
        return {
          ...option,
          type: 'input',
          props: { label: 'Book threshold', value: 20, minValue: 1 }
        };
      }
      return option;
    });
  }

  dashboardConfig.version = 42;
  return dashboardConfig;
};

export const migrateToVersion43 = (config) => {
  let dashboardConfig = { ...config };
  if (!dashboardConfig) {
    dashboardConfig = {};
  }

  if (!dashboardConfig?.account?.['World 7']?.sushiStation) {
    if (!dashboardConfig.account) dashboardConfig.account = {};
    if (!dashboardConfig.account['World 7']) dashboardConfig.account['World 7'] = {};
    dashboardConfig.account['World 7'].sushiStation = {
      checked: true,
      options: [
        { name: 'fuelFull', checked: true },
        { name: 'shakerUses', checked: true },
        { name: 'knowledgeLevelUp', checked: true },
      ]
    };
  }

  dashboardConfig.version = 43;
  return dashboardConfig;
};

const migration44 = (dashboardConfig) => {
  const sushi = dashboardConfig?.account?.['World 7']?.sushiStation;
  if (sushi) {
    const oldOpts = sushi.options ?? [];
    const shakerIdx = oldOpts.findIndex(o => o.name === 'shakerUses');
    if (shakerIdx !== -1 && oldOpts[shakerIdx].type !== 'array') {
      const wasChecked = oldOpts[shakerIdx].checked;
      oldOpts[shakerIdx] = {
        name: 'shakerUses',
        type: 'array',
        props: { value: { SushiUpg17: wasChecked, SushiUpg18: wasChecked, SushiUpg19: wasChecked }, type: 'img' },
        checked: wasChecked
      };
    }
  }
  dashboardConfig.version = 44;
  return dashboardConfig;
};

const migration45 = (dashboardConfig) => {
  const research = dashboardConfig?.account?.['World 7']?.research;
  if (research) {
    const opts = research.options ?? [];
    if (!opts.find(o => o.name === 'observationRollsLeft')) {
      opts.push({ name: 'observationRollsLeft', checked: true });
    }
  }
  dashboardConfig.version = 45;
  return dashboardConfig;
};

const migration46 = (dashboardConfig) => {
  if (!dashboardConfig.account) dashboardConfig.account = {};
  if (!dashboardConfig.account['World 7']) dashboardConfig.account['World 7'] = {};
  const existing = dashboardConfig.account['World 7'].theButton;
  if (!existing) {
    dashboardConfig.account['World 7'].theButton = {
      checked: true,
      options: [
        { name: 'instaSkipAvailable', checked: true },
        { name: 'taskReady', checked: true }
      ]
    };
  } else {
    const opts = existing.options ?? [];
    if (!opts.find(o => o.name === 'taskReady')) {
      opts.push({ name: 'taskReady', checked: true });
    }
    existing.options = opts;
  }
  dashboardConfig.version = 46;
  return dashboardConfig;
};

const migration47 = (dashboardConfig) => {
  const sneaking = dashboardConfig?.account?.['World 6']?.sneaking;
  if (sneaking) {
    const opts = sneaking.options ?? [];
    if (!opts.find(o => o.name === 'remainingCharmRolls')) {
      opts.push({ name: 'remainingCharmRolls', checked: true });
    }
    sneaking.options = opts;
  }
  dashboardConfig.version = 47;
  return dashboardConfig;
};

const migration48 = (dashboardConfig) => {
  const sneaking = dashboardConfig?.account?.['World 6']?.sneaking;
  if (sneaking) {
    const opts = sneaking.options ?? [];
    const charmRollIndex = opts.findIndex(o => o.name === 'remainingCharmRolls');
    if (charmRollIndex !== -1) {
      opts.splice(charmRollIndex, 1);
    }
    if (!opts.find(o => o.name === 'remainingPristineRolls')) {
      opts.push({ name: 'remainingPristineRolls', checked: true });
    }
    if (!opts.find(o => o.name === 'remainingSymbolRolls')) {
      opts.push({ name: 'remainingSymbolRolls', checked: true });
    }
    sneaking.options = opts;
  }
  dashboardConfig.version = 48;
  return dashboardConfig;
};

const migration49 = (dashboardConfig) => {
  if (!dashboardConfig.timers) dashboardConfig.timers = {};
  if (!dashboardConfig.timers['World 7']) dashboardConfig.timers['World 7'] = {};
  if (!dashboardConfig.timers['World 7'].sushiFuelFull) {
    dashboardConfig.timers['World 7'].sushiFuelFull = { checked: true, options: [] };
  }
  dashboardConfig.version = 49;
  return dashboardConfig;
};

const migration50 = (dashboardConfig) => {
  const etcOptions = dashboardConfig?.account?.General?.etc?.options;
  if (etcOptions && !etcOptions.some((opt) => opt.name === 'dailyCrystals')) {
    etcOptions.push({
      name: 'dailyCrystals',
      checked: true,
      helperText: 'Alert when daily guaranteed crystal kills remain'
    });
  }
  dashboardConfig.version = 50;
  return dashboardConfig;
};

const migration51 = (dashboardConfig) => {
  if (!dashboardConfig.timers) dashboardConfig.timers = {};
  if (!dashboardConfig.timers['World 5']) dashboardConfig.timers['World 5'] = {};
  if (!dashboardConfig.timers['World 5'].coinFill) {
    dashboardConfig.timers['World 5'].coinFill = { checked: true, options: [] };
  }
  if (!dashboardConfig.timers['World 5'].marbleFill) {
    dashboardConfig.timers['World 5'].marbleFill = { checked: true, options: [] };
  }
  dashboardConfig.version = 51;
  return dashboardConfig;
};

const migration52 = (dashboardConfig) => {
  const holeOptions = dashboardConfig?.account?.['World 5']?.hole?.options;
  if (Array.isArray(holeOptions)) {
    const motherlodeIndex = holeOptions.findIndex(o => o?.name === 'motherlode');
    const insertAt = motherlodeIndex !== -1 ? motherlodeIndex + 1 : holeOptions.length;
    const toInsert = [];
    if (!holeOptions.some(o => o?.name === 'evertree')) {
      toInsert.push({ name: 'evertree', checked: true });
    }
    if (!holeOptions.some(o => o?.name === 'bottomlessTrench')) {
      toInsert.push({ name: 'bottomlessTrench', checked: true });
    }
    if (toInsert.length) {
      holeOptions.splice(insertAt, 0, ...toInsert);
    }
  }
  dashboardConfig.version = 52;
  return dashboardConfig;
};

const migration53 = (dashboardConfig) => {
  const world5 = dashboardConfig?.timers?.['World 5'];
  if (world5) {
    // Selective villagers: turn the plain villagers timer into one with a per-villager array option,
    // defaulting all 5 to the user's current checked state so behavior is unchanged until they narrow it.
    if (world5.villagers && !world5.villagers.options?.some((o) => o?.name === 'villagers')) {
      const wasChecked = world5.villagers.checked ?? true;
      world5.villagers.options = [{
        name: 'villagers',
        type: 'array',
        props: { value: { explore: wasChecked, engineer: wasChecked, bonuses: wasChecked, measure: wasChecked, studies: wasChecked } },
        checked: wasChecked
      }];
    }
    // Rename the "monument" timer to "bravery" (label fix), preserving its position in the list.
    if (world5.monument && !world5.bravery) {
      const rebuilt = {};
      Object.keys(world5).forEach((key) => {
        if (key === 'monument') rebuilt.bravery = world5.monument;
        else rebuilt[key] = world5[key];
      });
      dashboardConfig.timers['World 5'] = rebuilt;
    }
  }
  dashboardConfig.version = 53;
  return dashboardConfig;
};

const migration54 = (dashboardConfig) => {
  const holeOptions = dashboardConfig?.account?.['World 5']?.hole?.options;
  if (Array.isArray(holeOptions) && !holeOptions.some(o => o?.name === 'jarsFull')) {
    holeOptions.push({ name: 'jarsFull', checked: true });
  }
  dashboardConfig.version = 54;
  return dashboardConfig;
};

const migration55 = (dashboardConfig) => {
  const arcadeOptions = dashboardConfig?.account?.['World 2']?.arcade?.options;
  if (Array.isArray(arcadeOptions)) {
    if (!arcadeOptions.some((o) => o?.name === 'unmaxedRotation')) {
      arcadeOptions.push({ name: 'unmaxedRotation', checked: true });
    }
    if (!arcadeOptions.some((o) => o?.name === 'includeSuper')) {
      arcadeOptions.push({ name: 'includeSuper', checked: false });
    }
  }
  dashboardConfig.version = 55;
  return dashboardConfig;
};

const migration56 = (dashboardConfig) => {
  const etcOptions = dashboardConfig?.account?.General?.etc?.options;
  if (Array.isArray(etcOptions) && !etcOptions.some((o) => o?.name === 'tournamentRegister')) {
    etcOptions.push({ name: 'tournamentRegister', checked: true });
  }
  dashboardConfig.version = 56;
  return dashboardConfig;
};

const migration57 = (dashboardConfig) => {
  const classSpecificOptions = dashboardConfig?.characters?.classSpecific?.options;
  if (Array.isArray(classSpecificOptions) && !classSpecificOptions.some((o) => o?.name === 'betterRing')) {
    classSpecificOptions.push({ name: 'betterRing', checked: true });
  }
  dashboardConfig.version = 57;
  return dashboardConfig;
};

// Idempotent catch-up: re-ensures the options added in 55-57 exist, healing any config
// that landed on a partial/intermediate version. Safe to run repeatedly.
const ensureDashboardOptions = (dashboardConfig) => {
  const ensure = (options, name, extra = {}) => {
    if (Array.isArray(options) && !options.some((o) => o?.name === name)) {
      options.push({ name, checked: true, ...extra });
    }
  };
  ensure(dashboardConfig?.account?.General?.etc?.options, 'tournamentRegister');
  ensure(dashboardConfig?.account?.General?.etc?.options, 'raidRegister');
  ensure(dashboardConfig?.account?.['World 2']?.arcade?.options, 'unmaxedRotation');
  ensure(dashboardConfig?.account?.['World 2']?.arcade?.options, 'includeSuper', { checked: false });
  ensure(dashboardConfig?.characters?.classSpecific?.options, 'betterRing');
  ensure(dashboardConfig?.account?.['World 4']?.cooking?.options, 'cookingMastery');
};

const migration58 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  dashboardConfig.version = 58;
  return dashboardConfig;
};

const migration59 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  dashboardConfig.version = 59;
  return dashboardConfig;
};

const migration60 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  dashboardConfig.version = 60;
  return dashboardConfig;
};

const migration61 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  if (!dashboardConfig.account) dashboardConfig.account = {};
  if (!dashboardConfig.account['World 4']) dashboardConfig.account['World 4'] = {};
  if (!dashboardConfig.account['World 4'].tome) {
    dashboardConfig.account['World 4'].tome = {
      checked: true,
      options: [
        {
          name: 'nametagClaim',
          checked: true,
          helperText: 'Alert when Tome ranking nametags are available to claim'
        }
      ]
    };
  }
  dashboardConfig.version = 61;
  return dashboardConfig;
};

const migration62 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  if (dashboardConfig?.timers?.['World 7'] && !dashboardConfig?.timers?.['World 7']?.observationInsight) {
    dashboardConfig.timers['World 7'].observationInsight = { checked: true, options: [] };
  }
  dashboardConfig.version = 62;
  return dashboardConfig;
};

const migration63 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const world1 = dashboardConfig?.account?.['World 1'];
  if (world1) {
    if (!world1.stamps) {
      world1.stamps = { checked: true, options: [] };
    }
    if (!Array.isArray(world1.stamps.options)) {
      world1.stamps.options = [];
    }
  }
  const stampsOptions = world1?.stamps?.options;
  if (Array.isArray(stampsOptions) && !stampsOptions.some((option) => option?.name === 'affordableStampLevels')) {
    stampsOptions.push({
      name: 'affordableStampLevels',
      type: 'input',
      checked: true,
      helperText: 'Stamps you can level with your account coins',
      props: {
        label: 'Max coin spend',
        value: 25,
        minValue: 1,
        maxValue: 100,
        endAdornment: '%',
        helperText: ''
      }
    });
  }
  dashboardConfig.version = 63;
  return dashboardConfig;
};

const migration64 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const world6 = dashboardConfig?.account?.['World 6'];
  if (world6) {
    if (!world6.farming) {
      world6.farming = { checked: true, options: [] };
    }
    if (!Array.isArray(world6.farming.options)) {
      world6.farming.options = [];
    }
  }
  const farmingOptions = world6?.farming?.options;
  if (Array.isArray(farmingOptions) && !farmingOptions.some((option) => option?.name === 'finishedPlots')) {
    farmingOptions.push({
      name: 'finishedPlots',
      type: 'input',
      checked: false,
      helperText: 'How long you\'ll wait for a plot to double. Plots slower than this get flagged - collect them to start the doubling over',
      props: { label: 'Days', value: 7, minValue: 1, maxValue: 365, helperText: '' }
    });
  }
  dashboardConfig.version = 64;
  return dashboardConfig;
};

// Object key order drives the settings UI ordering, so a new tracker has to be rebuilt into place
// next to its baseTrackers neighbour: plain assignment would append it last. Appends when the
// anchor is missing so the tracker still lands somewhere.
const insertKeyNear = (obj, anchorKey, newKey, value, { before = false } = {}) => {
  const ordered = {};
  for (const [key, existing] of Object.entries(obj)) {
    if (before && key === anchorKey && !(newKey in ordered)) ordered[newKey] = value;
    ordered[key] = existing;
    if (!before && key === anchorKey) ordered[newKey] = value;
  }
  if (!(newKey in ordered)) ordered[newKey] = value;
  return ordered;
};

const migration65 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const timers = dashboardConfig.timers ?? {};
  if (!timers['World 6']?.cropsReady) {
    const ordered = insertKeyNear(timers, 'World 7', 'World 6', timers['World 6'] ?? {}, { before: true });
    ordered['World 6'].cropsReady = { checked: true, options: [] };
    dashboardConfig.timers = ordered;
  }

  const equipment = dashboardConfig?.characters?.equipment;
  if (equipment && !Array.isArray(equipment.options)) {
    equipment.options = [];
  }
  const equipmentOptions = equipment?.options;
  if (Array.isArray(equipmentOptions) && !equipmentOptions.some((option) => option?.name === 'emptyGearSlots')) {
    equipmentOptions.push({
      name: 'emptyGearSlots',
      type: 'array',
      category: 'emptyGearSlots',
      checked: true,
      helperText: 'Alert when a gear slot is empty. Only the first equipment page is checked - tools, food and the second page are ignored',
      props: { value: { weapon: true, armor: true, amulet: false, rings: false } }
    });
  }

  const world1 = dashboardConfig?.account?.['World 1'];
  if (world1) {
    if (!world1.stamps) {
      world1.stamps = { checked: true, options: [] };
    }
    if (!Array.isArray(world1.stamps.options)) {
      world1.stamps.options = [];
    }
  }
  const stampsOptions = world1?.stamps?.options;
  if (Array.isArray(stampsOptions) && !stampsOptions.some((option) => option?.name === 'exaltedStamps')) {
    stampsOptions.push({
      name: 'exaltedStamps',
      checked: true,
      helperText: 'Alert when you have compass exalted stamps you haven\'t applied yet'
    });
  }
  dashboardConfig.version = 65;
  return dashboardConfig;
};

const migration66 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const world3 = dashboardConfig?.timers?.['World 3'];
  // Selective salts: give the closest salt timer a per-salt array option, defaulting every salt to
  // the timer's current checked state so behavior is unchanged until the user narrows it.
  if (world3?.closestSalt && !world3.closestSalt.options?.some((option) => option?.name === 'salts')) {
    const wasChecked = world3.closestSalt.checked ?? true;
    const salts = Object.keys(getRawRefinerySalts()).reduce((res, key) => ({ ...res, [key]: wasChecked }), {});
    world3.closestSalt.options = [{
      name: 'salts',
      type: 'array',
      props: { value: salts, type: 'img' },
      checked: wasChecked,
      helperText: 'Only the selected salts are considered when picking the closest one'
    }];
  }
  const zenithMarket = dashboardConfig?.account?.['World 7']?.zenithMarket;
  // Cluster Farming state alert. Both states are legitimate, so it's an array option rather than a
  // plain checkbox - the user picks which state(s) they want to be told about.
  if (zenithMarket && !zenithMarket.options?.some((option) => option?.name === 'clusterFarming')) {
    zenithMarket.options = [
      ...(zenithMarket.options ?? []),
      {
        name: 'clusterFarming',
        type: 'array',
        category: 'Alert when Cluster Farming is',
        props: { value: { Off: true, On: false } },
        checked: true
      }
    ];
  }
  const etcOptions = dashboardConfig?.account?.General?.etc?.options;
  if (Array.isArray(etcOptions) && !etcOptions.some((option) => option?.name === 'glimmerwickCandle')) {
    etcOptions.push({
      name: 'glimmerwickCandle',
      checked: true,
      helperText: 'Alert when you own a Glimmerwick Candle and haven\'t wished on it today'
    });
  }
  const alchemyOptions = dashboardConfig?.account?.['World 2']?.alchemy?.options;
  if (Array.isArray(alchemyOptions) && !alchemyOptions.some((option) => option?.name === 'p2wUpgrades')) {
    alchemyOptions.push({
      name: 'p2wUpgrades',
      checked: true,
      helperText: 'Cauldron and liquid p2w upgrades you can level with your account coins'
    });
  }
  if (Array.isArray(etcOptions) && !etcOptions.some((option) => option?.name === 'arcanistDailyDrops')) {
    etcOptions.push({
      name: 'arcanistDailyDrops',
      checked: true,
      helperText: 'Alert when Arcanist weapon or ring drops remain for today'
    });
  }
  if (Array.isArray(etcOptions) && !etcOptions.some((option) => option?.name === 'topOfTheMornin')) {
    etcOptions.push({
      name: 'topOfTheMornin',
      checked: true,
      helperText: 'Alert when Top of the Mornin\' kills remain for today'
    });
  }
  // Salt chain balance alert: one salt picker plus which side of the limit to be told about.
  // "Below its limit" is off by default - it fires for nearly every salt on nearly every account,
  // where being at or past the limit is the rare, actionable case.
  let constructionOpts = dashboardConfig?.account?.['World 3']?.construction?.options;
  if (Array.isArray(constructionOpts)) {
    // An earlier build of this same (unreleased) migration shipped these as two salt pickers.
    constructionOpts = constructionOpts
      .filter((option) => option?.name !== 'saltDeficit' && option?.name !== 'saltRankUpRoom');
    dashboardConfig.account['World 3'].construction.options = constructionOpts;
  }
  if (Array.isArray(constructionOpts) && !constructionOpts.some((option) => option?.name === 'saltBalance')) {
    constructionOpts.push({
      name: 'saltBalance',
      type: 'array',
      props: { value: getRawRefinerySalts(), type: 'img' },
      checked: true,
      category: 'Refinery salt balance'
    }, {
      name: 'saltBalanceDirection',
      type: 'array',
      category: 'Alert when a salt is',
      props: { value: { 'At or past its limit': true, 'Below its limit': false } },
      checked: true,
      helperText: 'The limit is the highest rank the previous salt can keep fuelled'
    });
  }
  // Refinery salt costs joined the printer exclusion list - graft the new keys on top of whatever
  // the user already toggled rather than resetting their choices.
  const printerResources = dashboardConfig?.account?.['World 3']?.printer?.options
    ?.find((option) => option?.name === 'includeResource');
  if (printerResources?.props?.value) {
    printerResources.props.value = { ...getPrinterExclusions(), ...printerResources.props.value };
  }
  dashboardConfig.version = 66;
  return dashboardConfig;
};

const migration67 = (config) => {
  const dashboardConfig = { ...config };

  if (dashboardConfig?.timers?.General && !dashboardConfig.timers.General.serverWeekly) {
    dashboardConfig.timers.General = {
      ...dashboardConfig.timers.General,
      serverWeekly: { checked: true, options: [] }
    };
  }

  const holeOptions = dashboardConfig?.account?.['World 5']?.hole?.options;
  if (Array.isArray(holeOptions) && !holeOptions.some((o) => o?.name === 'lanterns')) {
    holeOptions.push({
      name: 'lanterns',
      checked: true,
      type: 'input',
      props: { label: 'Remaining lanterns threshold', value: 1, minValue: 1, maxValue: 12, helperText: 'Daily cap is 12' }
    });
  }

  // The emperor option predates its helper text (migration 23), so stored configs never pick it up.
  const emperorOption = dashboardConfig?.account?.['World 6']?.etc?.options?.find((o) => o?.name === 'emperor');
  if (emperorOption && !emperorOption.helperText) {
    emperorOption.helperText = 'Alerts at this number, or at your attempt cap if it\'s lower';
  }

  const world7 = dashboardConfig?.account?.['World 7'];
  // Clam Work lands before The Button, matching baseTrackers.
  if (world7 && !world7.clamWork) {
    dashboardConfig.account['World 7'] = insertKeyNear(world7, 'theButton', 'clamWork', {
      checked: true,
      options: [{
        name: 'promotionAffordable',
        checked: true,
        helperText: 'Pearls are spent even when the promotion fails, and a successful one resets your pearls and every clam upgrade'
      }]
    }, { before: true });
  }

  const mineheadOptions = dashboardConfig?.account?.['World 7']?.minehead?.options;
  // Mine currency gain upgrades (Miney Farmey I/II, Miney Damagey Synergy) - the ones worth saving
  // for, so the alert lists them as an image array instead of a single catch-all checkbox.
  if (Array.isArray(mineheadOptions) && !mineheadOptions.some((o) => o?.name === 'currencyUpgrades')) {
    mineheadOptions.push({
      name: 'currencyUpgrades',
      type: 'array',
      category: 'Alert when you can afford these mine currency upgrades',
      props: { value: { MineUpg5: true, MineUpg22: true, MineUpg28: true }, type: 'img' },
      checked: true
    });
  }

  const equinoxOptions = dashboardConfig?.account?.['World 3']?.equinox?.options;
  const foodLustOption = equinoxOptions?.find((o) => o?.name === 'foodLust');
  // Food Lust turned into a stacks threshold. Max value keeps the old "only when maxed" behaviour
  // because the alert clamps the threshold to the account's Food Lust level.
  if (foodLustOption && foodLustOption?.type !== 'input') {
    foodLustOption.type = 'input';
    foodLustOption.props = { label: 'Stacks threshold', value: 14, minValue: 1, maxValue: 14 };
    foodLustOption.helperText = 'Alerts once you hold this many stacks, capped at your Food Lust level, so the default only alerts when Food Lust is maxed';
  }

  const world3 = dashboardConfig?.timers?.['World 3'];
  // Closest flag timer, right after closestTrap, matching baseTrackers.
  if (world3 && !world3.closestFlag) {
    dashboardConfig.timers['World 3'] = insertKeyNear(world3, 'closestTrap', 'closestFlag', { checked: true, options: [] });
  }

  const talentsOptions = dashboardConfig?.characters?.talents?.options;
  if (Array.isArray(talentsOptions)) {
    if (!talentsOptions.some((o) => o?.name === 'unmaxedTalents')) {
      talentsOptions.push({
        name: 'unmaxedTalents',
        checked: true,
        helperText: 'Alert when a class talent still has talent points left to spend before its max level'
      });
    }
    if (!talentsOptions.some((o) => o?.name === 'libraryUpgradableTalents')) {
      talentsOptions.push({
        name: 'libraryUpgradableTalents',
        checked: false,
        helperText: 'Alert when a maxed class talent could still be raised by a Talent Book Library book'
      });
    }
  }

  const world6 = dashboardConfig?.account?.['World 6'];
  // Beanstalk lands right after Sneaking, matching baseTrackers.
  if (world6 && !world6.beanstalk) {
    dashboardConfig.account['World 6'] = insertKeyNear(world6, 'sneaking', 'beanstalk', {
      checked: true,
      options: [{
        name: 'readyToPlant',
        checked: true,
        helperText: 'Alert when you own enough of a golden food to rank it up on the beanstalk'
      }]
    });
  }

  const constructionOptions = dashboardConfig?.account?.['World 3']?.construction?.options;
  // Lead time for the refinery materials alert. Splice it in right after `materials` so the two
  // sit together in the settings UI (option order drives the rendering).
  if (Array.isArray(constructionOptions) && !constructionOptions.some((o) => o?.name === 'matsThreshold')) {
    const matsThreshold = {
      name: 'matsThreshold',
      type: 'input',
      props: { label: 'Materials lead time', value: 0, minValue: 0, endAdornment: 'h' },
      checked: true,
      helperText: 'Alert this many hours before a salt runs out of materials (0 alerts only once they are gone)'
    };
    const materialsIndex = constructionOptions.findIndex((o) => o?.name === 'materials');
    dashboardConfig.account['World 3'].construction.options = materialsIndex === -1
      ? [...constructionOptions, matsThreshold]
      : constructionOptions.toSpliced(materialsIndex + 1, 0, matsThreshold);
  }

  const islandsOptions = dashboardConfig?.account?.['World 2']?.islands?.options;
  // Uncollected trash island garbage. Splice it in right after `garbageUpgrade` so the two
  // garbage alerts sit together in the settings UI (option order drives the rendering).
  if (Array.isArray(islandsOptions) && !islandsOptions.some((o) => o?.name === 'collectibleGarbage')) {
    const collectibleGarbage = {
      name: 'collectibleGarbage',
      type: 'input',
      props: { label: 'Threshold', value: 80, minValue: 1, maxValue: 100 },
      checked: true,
      helperText: 'A single collection is capped at 100 garbage, anything above it is lost'
    };
    const garbageUpgradeIndex = islandsOptions.findIndex((o) => o?.name === 'garbageUpgrade');
    dashboardConfig.account['World 2'].islands.options = garbageUpgradeIndex === -1
      ? [...islandsOptions, collectibleGarbage]
      : islandsOptions.toSpliced(garbageUpgradeIndex + 1, 0, collectibleGarbage);
  }

  const charTrackers = dashboardConfig?.characters;
  // Quests lands right after Traps, matching baseTrackers.
  if (charTrackers && !charTrackers.quests) {
    dashboardConfig.characters = insertKeyNear(charTrackers, 'traps', 'quests', {
      checked: true,
      options: [{
        name: 'picnicDaily',
        checked: true,
        helperText: 'Alert when a character hasn\'t completed any of the Picnic Stowaway daily quests today'
      }]
    });
  }

  dashboardConfig.version = 67;
  return dashboardConfig;
};

const migration68 = (config) => {
  const dashboardConfig = { ...config };

  const charTrackers = dashboardConfig?.characters;
  // Bags lands right after Equipment, matching baseTrackers.
  if (charTrackers && !charTrackers.bags) {
    dashboardConfig.characters = insertKeyNear(charTrackers, 'equipment', 'bags', {
      checked: true,
      options: [{
        name: 'unmaxedBags',
        checked: true,
        helperText: 'Alert when a carry capacity bag isn\'t at its max tier'
      }]
    });
  }

  dashboardConfig.version = 68;
  return dashboardConfig;
};

const migration69 = (config) => {
  const dashboardConfig = { ...config };

  // The weekly boss alert used to be a single flag on a daily value, so stored configs have no options.
  const weeklyBosses = dashboardConfig?.account?.['World 2']?.weeklyBosses;
  if (weeklyBosses) {
    const weeklyBossesOptions = Array.isArray(weeklyBosses.options) ? weeklyBosses.options : [];
    if (!weeklyBossesOptions.some((o) => o?.name === 'daily')) {
      weeklyBossesOptions.push({
        name: 'daily',
        checked: true,
        helperText: 'Alert when you haven\'t reset the W2 boss raid today (bonus class exp and damage)'
      });
    }
    if (!weeklyBossesOptions.some((o) => o?.name === 'trophy')) {
      weeklyBossesOptions.push({
        name: 'trophy',
        checked: true,
        helperText: 'Alert until you\'ve beaten 5 skulls this week, the point where trophies stop dropping'
      });
    }
    weeklyBosses.options = weeklyBossesOptions;
  }

  dashboardConfig.version = 69;
  return dashboardConfig;
};

// Registry of migration functions indexed by target version.
// Each migration receives (config, baseTrackers) - baseTrackers is only used by some.
const migration70 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const world7 = dashboardConfig?.account?.['World 7'];
  // The Royal Guardian had no dashboard coverage at all, so this adds the whole group rather than
  // an option on an existing one.
  if (world7 && !world7.royalGuardian) {
    dashboardConfig.account['World 7'] = insertKeyNear(world7, 'gallery', 'royalGuardian', {
      checked: true,
      options: [
        {
          name: 'idleOutposts',
          checked: true,
          helperText: 'Alert when an outpost is connected to an empty resource and another in range still has some'
        },
        {
          name: 'unwiredOutposts',
          checked: true,
          helperText: 'Alert when an outpost has no resource connected at all'
        },
        {
          name: 'idleSupportCamps',
          checked: true,
          helperText: 'Alert when a support camp isn\'t boosting any outpost'
        },
        {
          name: 'unspentPts',
          type: 'input',
          props: { label: 'Unspent PTS threshold', value: 10, minValue: 1 },
          checked: true
        },
        {
          name: 'claimableMaps',
          checked: true,
          helperText: 'Alert when a map has met its kill requirement and an outpost can be claimed'
        },
        {
          name: 'idleUnits',
          checked: true,
          helperText: 'Alert when units are clearing a map you have already claimed, or aren\'t assigned anywhere'
        },
        {
          name: 'restockLocked',
          checked: true,
          helperText: 'Alert while Resource Replenish is unbought, which is what refills empty resources daily'
        }
      ]
    }, { before: true });
  }

  const timers = dashboardConfig.timers ?? {};
  if (timers['World 7'] && !timers['World 7'].royalNodeCap) {
    timers['World 7'].royalNodeCap = { checked: true, options: [] };
  }

  dashboardConfig.version = 70;
  return dashboardConfig;
};

const migration71 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const rgOptions = dashboardConfig?.account?.['World 7']?.royalGuardian?.options;
  if (Array.isArray(rgOptions)) {
    const unwired = rgOptions.find((option) => option?.name === 'unwiredOutposts');
    if (unwired) {
      unwired.helperText = 'Alert when an outpost has no resource connected, and one is in range';
    }

    // The threshold moved from the account total to a single outpost, so the old default carries a
    // meaning it no longer has: 12 is what buys any upgrade on one outpost.
    const unspentPts = rgOptions.find((option) => option?.name === 'unspentPts');
    if (unspentPts) {
      unspentPts.props = { ...unspentPts.props, label: 'Unspent PTS per outpost' };
      if (unspentPts.props.value === 10) {
        unspentPts.props.value = 12;
      }
      unspentPts.helperText = 'Alert when a single outpost holds this many unspent PTS or more';
    }

    const idleUnits = rgOptions.find((option) => option?.name === 'idleUnits');
    if (idleUnits) {
      idleUnits.helperText = 'Alert when units are clearing a map you have already claimed, or aren\'t assigned anywhere, while their world still has a map left to clear';
    }

    const restockLocked = rgOptions.find((option) => option?.name === 'restockLocked');
    if (restockLocked) {
      restockLocked.helperText = 'Alert until you buy Resource Replenish in the armory, the one-time upgrade that refills empty resources every day. It goes away once bought';
    }
  }

  dashboardConfig.version = 71;
  return dashboardConfig;
};

const migration72 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const classSpecificOptions = dashboardConfig?.characters?.classSpecific?.options;
  const betterRing = Array.isArray(classSpecificOptions)
    ? classSpecificOptions.find((option) => option?.name === 'betterRing')
    : null;
  if (betterRing) {
    // The alert used to score a ring on the sum of both its unique stats, which let an Arcane
    // Cultist ring win on accuracy alone. Each stat is now opt-in, and both start on so the
    // alert keeps behaving as it did until the user says otherwise.
    betterRing.type = 'array';
    betterRing.category = 'betterRing';
    betterRing.helperText = 'Alert when there\'s a better form class-specific ring (same type) in your inventory. Only the checked stats count towards "better" - Wind Walker rings roll a single stat and are always compared on it';
    betterRing.props = {
      ...betterRing.props,
      value: { arcanistAccuracy: true, extraTachyons: true, ...(betterRing.props?.value || {}) }
    };
  }

  dashboardConfig.version = 72;
  return dashboardConfig;
};

const migration73 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const royalGuardian = dashboardConfig?.account?.['World 7']?.royalGuardian;
  const rgOptions = royalGuardian?.options;
  if (Array.isArray(rgOptions)) {
    // Three alerts on the same fact: a Worker only adds collection rate, so past the point its
    // resource caps it earns nothing, while a Trader in that slot feeds the Trade rank bar the
    // outpost's PTS come from. Inserted before restockLocked, which is the group's closing entry.
    const added = [
      {
        name: 'overkillWorkers',
        type: 'input',
        props: { label: 'Hours to empty within', value: 24, minValue: 1 },
        checked: true,
        helperText: 'Alert when an outpost has more Workers than it needs to empty its resource within this many hours. Workers only add collection rate, so the spare ones could be Traders and earn Trade rank EXP instead'
      },
      {
        name: 'strandedWorkers',
        checked: true,
        helperText: 'Alert when an outpost\'s resources are all empty and nothing better is in range, while Workers are still assigned to it. They add collection rate to a resource that has none left, so Traders would earn Trade rank EXP instead'
      },
      {
        name: 'sharedNodes',
        type: 'input',
        props: { label: 'Hours to empty within', value: 24, minValue: 1 },
        checked: true,
        helperText: 'Alert when two outposts are wired to the same resource and one of them empties it within this many hours on its own, so the other is spending a connection slot for nothing. Only when that outpost has another resource with something left in range to move the slot to'
      }
    ].filter(({ name }) => !rgOptions.some((option) => option?.name === name));

    if (added.length > 0) {
      const restockIndex = rgOptions.findIndex((option) => option?.name === 'restockLocked');
      rgOptions.splice(restockIndex >= 0 ? restockIndex : rgOptions.length, 0, ...added);
    }
  }

  dashboardConfig.version = 73;
  return dashboardConfig;
};

const migration74 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const rgOptions = dashboardConfig?.account?.['World 7']?.royalGuardian?.options;
  if (Array.isArray(rgOptions) && !rgOptions.some((option) => option?.name === 'overkillBeforeReset')) {
    // Sits directly under the alert it modifies. On by default because it is the deadline the game
    // actually enforces - a node only restocks and levels up if it is already empty at the reset.
    const overkillIndex = rgOptions.findIndex((option) => option?.name === 'overkillWorkers');
    rgOptions.splice(overkillIndex >= 0 ? overkillIndex + 1 : rgOptions.length, 0, {
      name: 'overkillBeforeReset',
      checked: true,
      helperText: 'Measure that alert against the time left until the daily reset instead of the hours above. A resource only restocks and gains a level if it is already empty when the reset lands, so this is the deadline that actually matters. Falls back to the hours above if your save is older than the reset'
    });
  }

  dashboardConfig.version = 74;
  return dashboardConfig;
};

// Finished Plots counted in days, which can't express the waits players actually act on - the
// first stall worth collecting is often well under a day, and 1 was the smallest whole day the
// input would offer. Same threshold, finer unit: every stored value carries over as its own
// number of hours.
const migration75 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const farmingOptions = dashboardConfig?.account?.['World 6']?.farming?.options;
  const finishedPlots = Array.isArray(farmingOptions)
    ? farmingOptions.find((option) => option?.name === 'finishedPlots')
    : null;
  if (finishedPlots?.props?.label === 'Days') {
    // The input stores whatever was typed, so a string here is normal and a blank one falls back
    // to the old seven day default rather than migrating to zero hours.
    const days = parseFloat(finishedPlots.props.value);
    finishedPlots.props = {
      ...finishedPlots.props,
      label: 'Hours',
      value: Math.round((Number.isFinite(days) ? days : 7) * 24),
      minValue: 1,
      maxValue: 8760
    };
  }

  dashboardConfig.version = 75;
  return dashboardConfig;
};

// Overstim level-up countdown joins the World 7 timers. Same data the spelunking page already
// shows, now as a timer next to the research and armory ones.
const migration76 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const timers = dashboardConfig.timers ?? {};
  if (timers['World 7'] && !timers['World 7'].overstim) {
    timers['World 7'].overstim = { checked: true, options: [] };
  }

  dashboardConfig.version = 76;
  return dashboardConfig;
};

const migration77 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const world7 = dashboardConfig?.account?.['World 7'];
  const jellyOptions = [
    { name: 'operationsLeft', checked: true, helperText: 'Alert when you have Jelly operations left for today' },
    { name: 'slotsToBuy', checked: true, helperText: 'Alert when you can unlock more Jelly slots' },
    { name: 'emptySlots', checked: true, helperText: 'Alert when open Jelly slots have no cell on them' },
    { name: 'virusesUnplaced', checked: true, helperText: 'Alert when you can place more Viruses' }
  ];
  if (world7 && !world7.jellyOperator) {
    dashboardConfig.account['World 7'] = insertKeyNear(world7, 'sushiStation', 'jellyOperator', {
      checked: true,
      options: jellyOptions
    });
  }
  else if (Array.isArray(world7?.jellyOperator?.options)) {
    // A config saved while this group only had operationsLeft picks up the rest.
    jellyOptions.forEach((option) => {
      if (!world7.jellyOperator.options.some(({ name }) => name === option.name)) world7.jellyOperator.options.push(option);
    });
  }

  const islandsOptions = dashboardConfig?.account?.['World 2']?.islands?.options;
  if (Array.isArray(islandsOptions) && !islandsOptions.some((o) => o?.name === 'crystalIsland')) {
    islandsOptions.push({
      name: 'crystalIsland',
      type: 'input',
      props: { label: 'Days', value: 13, minValue: 1, maxValue: 14 },
      checked: true,
      helperText: 'Alert when Crystal Island has this many unclaimed days. It caps at 14 days, and a capped island spawns fewer giant crystal mobs (15) than 13 days does (27)'
    });
  }

  dashboardConfig.version = 77;
  return dashboardConfig;
};

const migration78 = (dashboardConfig) => {
  ensureDashboardOptions(dashboardConfig);
  const etcOptions = dashboardConfig?.account?.General?.etc?.options;
  const arcanistDrops = Array.isArray(etcOptions)
    ? etcOptions.find((option) => option?.name === 'arcanistDailyDrops')
    : null;
  if (arcanistDrops && arcanistDrops.type !== 'array') {
    // Weapon and ring drops shared one checkbox; each now has its own. Both inherit the old
    // checkbox so a user who had the alert off doesn't get it back.
    const wasOn = arcanistDrops.checked !== false;
    arcanistDrops.type = 'array';
    arcanistDrops.category = 'arcanistDailyDrops';
    arcanistDrops.checked = true;
    arcanistDrops.helperText = 'Alert when Arcanist weapon or ring drops remain for today. Each drop type can be turned off on its own';
    arcanistDrops.props = { ...arcanistDrops.props, value: { weapon: wasOn, ring: wasOn } };
  }

  const rgOptions = dashboardConfig?.account?.['World 7']?.royalGuardian?.options;
  if (Array.isArray(rgOptions)) {
    // Surveyors feed the Intel bar the way Traders feed Trade, so the Worker alerts now offer both.
    const surveyorText = {
      overkillWorkers: 'Alert when an outpost has more Workers than it needs to empty its resource within this many hours. Workers only add collection rate, so the spare ones could be Traders or Surveyors and earn rank EXP instead',
      strandedWorkers: 'Alert when an outpost\'s resources are all empty and nothing better is in range, while Workers are still assigned to it. They add collection rate to a resource that has none left, so Traders or Surveyors would earn rank EXP instead'
    };
    rgOptions.forEach((option) => {
      if (surveyorText[option?.name]) option.helperText = surveyorText[option.name];
    });

    if (!rgOptions.some((option) => option?.name === 'idleGuards')) {
      const strandedIndex = rgOptions.findIndex((option) => option?.name === 'strandedWorkers');
      rgOptions.splice(strandedIndex >= 0 ? strandedIndex + 1 : rgOptions.length, 0, {
        name: 'idleGuards',
        checked: true,
        helperText: 'Alert when an outpost has Guards whose range it does not need. Guards only add range, so they could be Traders or Surveyors and earn rank EXP instead. Also lists Guards that only reach an empty resource: swapping them drops that connection, so rewire it after the daily reset'
      });
    }

    // Off by default: which rank is worth moving units away at is the player's call.
    const rankOptions = [
      ['tradeRank', 'Trade', 10, 'Traders are still assigned to it'],
      ['intelRank', 'Intel', 10, 'Surveyors are still assigned to it'],
      ['commandRank', 'Command', 6, 'units are still sent to it'],
      ['militaryRank', 'Military', 10, 'units are still sent to it']
    ].filter(([name]) => !rgOptions.some((option) => option?.name === name))
      .map(([name, label, value, holders]) => ({
        name,
        type: 'input',
        props: { label: `${label} rank`, value, minValue: 1 },
        checked: false,
        helperText: `Alert when an outpost reaches this ${label} rank while ${holders}, so you can move them elsewhere`
      }));
    if (rankOptions.length > 0) {
      const restockIndex = rgOptions.findIndex((option) => option?.name === 'restockLocked');
      rgOptions.splice(restockIndex >= 0 ? restockIndex : rgOptions.length, 0, ...rankOptions);
    }
  }

  dashboardConfig.version = 78;
  return dashboardConfig;
};

const migration79 = (dashboardConfig) => {
  const sailingOptions = dashboardConfig?.account?.['World 5']?.sailing?.options;
  if (Array.isArray(sailingOptions) && !sailingOptions.some((option) => option?.name === 'alwaysAlertEnderCaptains')) {
    sailingOptions.push({
      name: 'alwaysAlertEnderCaptains',
      checked: false,
      helperText: 'Alert on every Ender captain in the shop, even when all your captains are already Ender and its stats are not higher'
    });
  }

  dashboardConfig.version = 79;
  return dashboardConfig;
};

const migration80 = (dashboardConfig) => {
  const rgOptions = dashboardConfig?.account?.['World 7']?.royalGuardian?.options;
  if (Array.isArray(rgOptions)) {
    // Command/Military units are Commanders/Knights, so the helper text names them like Trade/Intel do.
    const holderText = {
      commandRank: 'Alert when an outpost reaches this Command rank while Commanders are still sent to it, so you can move them elsewhere',
      militaryRank: 'Alert when an outpost reaches this Military rank while Knights are still sent to it, so you can move them elsewhere'
    };
    rgOptions.forEach((option) => {
      if (holderText[option?.name]) option.helperText = holderText[option.name];
    });

    if (!rgOptions.some((option) => option?.name === 'purityRank')) {
      const militaryIndex = rgOptions.findIndex((option) => option?.name === 'militaryRank');
      const restockIndex = rgOptions.findIndex((option) => option?.name === 'restockLocked');
      const insertAt = militaryIndex >= 0 ? militaryIndex + 1 : restockIndex >= 0 ? restockIndex : rgOptions.length;
      rgOptions.splice(insertAt, 0, {
        name: 'purityRank',
        type: 'input',
        props: { label: 'Purity rank', value: 10, minValue: 1, perWorld: {} },
        checked: false,
        helperText: 'Alert when an outpost reaches this Purity rank while Priests are still sent to it, so you can move them elsewhere'
      });
    }

    // Empty map = every world falls back to the single value, so existing setups are unchanged.
    const rankOptionNames = ['tradeRank', 'intelRank', 'commandRank', 'militaryRank', 'purityRank'];
    rgOptions.forEach((option) => {
      if (rankOptionNames.includes(option?.name) && option?.props && !option.props.perWorld) {
        option.props.perWorld = {};
      }
    });
  }

  dashboardConfig.version = 80;
  return dashboardConfig;
};

const migration81 = (dashboardConfig) => {
  // The Bell alert reads a `theBell` option, but the Hole tracker shipped it as `theWell`, so the
  // alert never fired. Renaming keeps whatever the user had it set to.
  const holeOptions = dashboardConfig?.account?.['World 5']?.hole?.options;
  if (Array.isArray(holeOptions) && !holeOptions.some((option) => option?.name === 'theBell')) {
    const wellOption = holeOptions.find((option) => option?.name === 'theWell');
    if (wellOption) wellOption.name = 'theBell';
    else holeOptions.push({ name: 'theBell', checked: true });
  }

  dashboardConfig.version = 81;
  return dashboardConfig;
};

export const bellOptions = ['Ring', 'Ping', 'Clean', 'Renew'].map((bell) => ({
  name: `bell${bell}`,
  checked: true,
  type: 'input',
  props: { label: 'Ready uses threshold', value: 1, minValue: 1, helperText: '' }
}));

const migration82 = (dashboardConfig) => {
  // One alert per bell type: banked Renews kept the single Bell alert on forever.
  // Each bell inherits the old toggle, with a threshold of 1 so nothing changes until raised.
  const holeOptions = dashboardConfig?.account?.['World 5']?.hole?.options;
  if (Array.isArray(holeOptions) && !holeOptions.some((option) => option?.name === 'bellRing')) {
    const bellIndex = holeOptions.findIndex((option) => option?.name === 'theBell');
    const checked = bellIndex >= 0 ? holeOptions[bellIndex]?.checked !== false : true;
    const newOptions = bellOptions.map((option) => ({ ...option, props: { ...option.props }, checked }));
    if (bellIndex >= 0) holeOptions.splice(bellIndex, 1, ...newOptions);
    else holeOptions.push(...newOptions);
  }
  // Bubba Smoker countdown joins the Clickers timers, under Mega Flesh.
  const clickers = dashboardConfig?.timers?.Clickers;
  if (clickers && !clickers.smokerMax) {
    clickers.smokerMax = { checked: true, options: [] };
  }

  dashboardConfig.version = 82;
  return dashboardConfig;
};

const migration83 = (dashboardConfig) => {
  // Bubba Frozen Dice price reset joins the Clickers timers, off by default (it resets every hour).
  const clickers = dashboardConfig?.timers?.Clickers;
  if (clickers && !clickers.dicePriceReset) {
    clickers.dicePriceReset = { checked: false, options: [] };
  }

  dashboardConfig.version = 83;
  return dashboardConfig;
};

const migrations = {
  2: migrateToVersion2,
  3: migrateToVersion3,
  4: migrateToVersion4,
  5: migrateToVersion5,
  6: migrateToVersion6,
  7: migrateToVersion7,
  8: migrateToVersion8,
  9: migrateToVersion9,
  10: migrateToVersion10,
  11: migrateToVersion11,
  12: migrateToVersion12,
  13: migrateToVersion13,
  14: migrateToVersion14,
  15: migrateToVersion15,
  16: migrateToVersion16,
  17: migrateToVersion17,
  18: migrateToVersion18,
  19: migrateToVersion19,
  20: migrateToVersion20,
  21: migrateToVersion21,
  22: migrateToVersion22,
  23: migrateToVersion23,
  24: migrateToVersion24,
  25: migrateToVersion25,
  26: migrateToVersion26,
  27: migrateToVersion27,
  28: migrateToVersion28,
  29: migrateToVersion29,
  30: migrateToVersion30,
  31: migrateToVersion31,
  32: migrateToVersion32,
  33: migrateToVersion33,
  34: migrateToVersion34,
  35: migrateToVersion35,
  36: migrateToVersion36,
  37: migrateToVersion37,
  38: migrateToVersion38,
  39: migrateToVersion39,
  40: migrateToVersion40,
  41: migrateToVersion41,
  42: migrateToVersion42,
  43: migrateToVersion43,
  44: migration44,
  45: migration45,
  46: migration46,
  47: migration47,
  48: migration48,
  49: migration49,
  50: migration50,
  51: migration51,
  52: migration52,
  53: migration53,
  54: migration54,
  55: migration55,
  56: migration56,
  57: migration57,
  58: migration58,
  59: migration59,
  60: migration60,
  61: migration61,
  62: migration62,
  63: migration63,
  64: migration64,
  65: migration65,
  66: migration66,
  67: migration67,
  68: migration68,
  69: migration69,
  70: migration70,
  71: migration71,
  72: migration72,
  73: migration73,
  74: migration74,
  75: migration75,
  76: migration76,
  77: migration77,
  78: migration78,
  79: migration79,
  80: migration80,
  81: migration81,
  82: migration82,
  83: migration83,
};

export const migrateConfig = (baseTrackers, userConfig) => {
  if (baseTrackers?.version === userConfig?.version) return userConfig;
  if (!Object.keys(userConfig || {}).length) return baseTrackers;

  let migratedConfig = userConfig;
  const startVersion = migratedConfig?.version || 1;
  for (let v = startVersion + 1; v <= baseTrackers.version; v++) {
    const migrate = migrations[v];
    if (migrate) {
      migratedConfig = migrate(migratedConfig, baseTrackers);
    }
  }
  return migratedConfig;
}