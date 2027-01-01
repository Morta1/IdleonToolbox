import { getOreMuncherMulti } from '@parsers/world-1/oreMunchers';
import { cleanUnderscore, gameFill, growth, lavaLog, notateNumber } from '@utility/helpers';
import { generalSpelunky, items, spelunkingChapters, spelunkingRocks, spelunkingUpgrades } from '@website-data';
import { getWinnerBonus } from '@parsers/world-6/summoning';
import { getClamWorkBonus } from '@parsers/world-7/clamWork';
import { getPetArenaCrucBonus } from '@parsers/world-4/breeding';
import { getMenagerieBoost } from '@parsers/world-7/menagerie';
import { getSlabBonus, isArtifactAcquired } from '@parsers/world-5/sailing';
import { getMealsBonusByEffectOrStat } from '@parsers/world-4/cooking';
import { getPaletteBonus } from '@parsers/world-5/gaming';
import { getExoticMarketBonus, getStickerBonus } from '@parsers/world-6/farming';
import { getCardBonusByEffect, getCardLevel } from '@parsers/cards';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getGrimoireBonus } from '@parsers/class-specific/grimoire';
import { getArmorSetBonus } from '@parsers/world-3/armorSmithy';
import { companionLineName, getAdviceFishBonus, isCompanionBonusActive, isMasteryBonusUnlocked } from '@parsers/misc';
import { getLampBonus } from '@parsers/world-5/caverns/the-lamp';
import { getCglunkoBonus } from '@parsers/world-5/caverns/crystal-glunko-cove';
import { getStampNode, getStampsBonusByEffect, getStampsBonusByStat } from '@parsers/world-1/stamps';
import { bubbleLineName, getBubbleBonus, getVialsBonusByEffect, getVialsBonusByStat } from '@parsers/world-2/alchemy';
import { getMeritocracyBonus } from '@parsers/world-2/voteBallot';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getDancingCoralBonus } from '@parsers/world-7/coralReef';
import { getZenithBonus } from '@parsers/world-1/statues';
import { getSushiBonus } from '@parsers/world-7/sushiStation';
import { getJellyBonus } from '@parsers/world-7/jellyOperator';
import { getButtonBonus } from '@parsers/world-7/button';
import { getMineheadBonusQTY } from '@parsers/world-7/minehead';
import { sumSaveArray } from '@parsers/world-7/saveTotals';
import { getOutpostRogBonus } from '@parsers/class-specific/royalGuardian';
import { getBestActiveCharacter, getHighestTalentAcrossCharacters } from '@parsers/talents';
import { efficiencyGroupNames, getAllEff } from '@parsers/efficiency';
import { NUMBERED_GROUP, additiveGroup, createBreakdown, evaluateBreakdown, evaluateBreakdownNode, flat, multiplier, percent, productGroup, sourceName, sumGroup } from '@parsers/breakdown';
import { saveField } from '@parsers/saveField';
import { OPT } from '@parsers/accountOptions';

// The chapter title is the quoted part of its book item: Chapter_Seven_'Burning_Crusade'
export const getSpelunkingChapterName = (groupIndex: number): string => {
  const displayName = (items as any)?.[`Spelunking${groupIndex}`]?.displayName ?? '';
  const title = displayName.match(/'(.+)'/)?.[1] ?? displayName;
  return cleanUnderscore(title) || `Chapter ${groupIndex + 1}`;
};

const CHAPTERS_LINK = { link: { url: '/account/world-7/spelunking', tab: 'Lore', nestedTab: 'Chapters' } };
const UPGRADES_LINK = { link: { url: '/account/world-7/spelunking', tab: 'Upgrades' } };

// game: a cave stops giving Grand Discoveries after the 10th
export const MAX_GRAND_DISCOVERIES = 10;

export const getSpelunking = (idleonData: any, account: any, characters: any) => {
  const rawSpelunking = saveField(idleonData, 'Spelunk') || [];
  const rawTowerInfo = idleonData?.TowerInfo || saveField(idleonData, 'Tower');
  return parseSpelunking(account, characters, rawSpelunking, rawTowerInfo);
}

const parseSpelunking = (account: any, characters: any, rawSpelunking: any, rawTowerInfo: any) => {
  const cavesUnlocked = rawSpelunking?.[0]?.reduce((res: any, level: any) => res + (level > 0 ? 1 : 0), 0);
  const bestCaveLevels = rawSpelunking?.[1];
  const totalBestCaveLevels = bestCaveLevels?.reduce((res: any, level: any) => res + level, 0);
  const rawDiscoveries = rawSpelunking?.[6] ?? 0;
  const rawCurrentStamina = rawSpelunking?.[3];
  const discoveriesCount = rawDiscoveries?.length ?? 0;
  const maxDiscoveries = spelunkingRocks?.reduce((sum: number, chapter: any[]) => sum + Math.max(0, (chapter?.length ?? 0) - 1), 0) ?? 0;
  const discoveries = spelunkingRocks?.map((rockArr, caveIndex) => {
    return rockArr.map((rock, index) => {
      const powerReq = getDiscoveryPowerReq(account, rockArr, rock);
      const isScalingRock = rock?.x4 === 1;
      return {
        ...rock,
        index,
        hp: getDiscoveryHp(rock),
        powerReq,
        powerReqFormatted: formatDiscoveryPowerReq(powerReq, isScalingRock),
        acquired: !!(rawDiscoveries || [])?.find((discovery: any) => discovery === rock?.name),
        amount: rawSpelunking?.[19]?.[index] ?? 0,
      }
    })
  });

  const totalCharactersSpelunkingLevels = characters?.reduce((res: any, { skillsInfo }: any) => res + (skillsInfo?.spelunking?.level ?? 0), 0) ?? 0;
  const highestSpelunkingLevelCharacter = characters?.reduce((res: any, { skillsInfo }: any) => Math.max(res, skillsInfo?.spelunking?.level ?? 0), 0) ?? 0;
  const [
    currentAmber = 0,
    overstimLevel = 0,
    overstimCurrent = 0,
    exaltedFragmentFound = 0,
    prismaFragmentFound = 0
  ] = rawSpelunking?.[4] || [];
  // Spelunk[4][8] - Overstim stack count (scales upgrades 59-61). Spelunk[4][10] - Manic Mode flag.
  const overstimStack = rawSpelunking?.[4]?.[8] ?? 0;
  const manicModeFlag = rawSpelunking?.[4]?.[10] ?? 0;
  // game: sum47 loops Spelunk[1].length (bestCaveLevels, 10 entries), NOT Spelunk[47].length - a
  // real mismatch in the game's own code (see task D5 report), mirrored here deliberately.
  const rawUpgradeExtra47 = rawSpelunking?.[47] ?? [];
  const sum47 = rawUpgradeExtra47
    ?.slice(0, bestCaveLevels?.length ?? 0)
    ?.reduce((sum: number, value: any) => sum + (value || 0), 0) ?? 0;
  const biggestHauls = rawSpelunking?.[2] ?? [];
  const biggestHaul = biggestHauls?.reduce((sum: any, value: any) => {
    return sum + Math.ceil(lavaLog(value));
  }, 0) ?? 0;
  const rawUpgrades = rawSpelunking?.[5];
  const totalUpgradeLevels = rawUpgrades?.reduce((res: any, level: any) => res + Math.max(0, level), 0);
  const rawChapters = rawSpelunking?.[8];
  const rawElixir = rawSpelunking?.[17]
  const rawDancingCoral = rawTowerInfo?.slice(18);
  const coralReefLevels = rawSpelunking?.[13];
  const rawLoreThreshold = coralReefLevels?.[2];
  const totalGrandDiscoveries = rawSpelunking?.[44]?.reduce((res: any, level: any) => res + level, 0) ?? 0;

  let upgrades = spelunkingUpgrades.map((upgrade, index) => {
    const level = rawUpgrades?.[index] || 0;
    return {
      ...upgrade,
      level,
      originalIndex: index
    }
  });


  const chapters = spelunkingChapters?.map((chapterArr, chapterArrIndex) => {
    return chapterArr.map((chapter, index) => {
      // The game uses the formula: 4 * chapterArrIndex + index
      // This means each chapter array is allocated 4 slots in the flat array
      const flatIndex = 4 * chapterArrIndex + index;
      const level = rawChapters?.[flatIndex] || 0;
      const artifactBonus = isArtifactAcquired(account?.sailing?.artifacts, 'Pointagon')?.bonus ?? 0;

      // const baseMultiplier = chapter?.x4 ? 1 + artifactBonus / 100 : 1;
      // account.sailing is deliberately null when the feature is locked (real accounts too, not just
      // empty ones) - guard to 0, matching the artifactBonus fallback two lines up.
      const baseMultiplier = chapter?.x4 === 1 ? 1 + (account?.sailing?.artifacts?.[35]?.bonus ?? 0) / 100 : 1; // TODO: remove after this is fixed in-game
      const bonus = baseMultiplier * growth(chapter?.func, level, chapter?.x1, chapter?.x2, false) || 0;
      const isDecay = chapter?.func === 'decay' || chapter?.func === 'decayMulti';
      const maxBonus = chapter?.func === 'decay'
        ? baseMultiplier * chapter?.x1
        : chapter?.func === 'decayMulti'
          ? baseMultiplier * (1 + chapter?.x1)
          : null;
      // decayMulti starts at x1, so progress is measured on the part above 1, same as decay's L/(L+x2)
      const progression = isDecay ? 100 * getDecayFraction(level, chapter?.x2) : null;
      const milestones = isDecay ? getDecayMilestones(chapter, level, baseMultiplier) : null;
      // For linear (add with x2=0), bonus per level = baseMultiplier * x1
      const scalingValue = !isDecay ? baseMultiplier * chapter?.x1 : null;
      return {
        ...chapter,
        level,
        bonus,
        maxBonus,
        progression,
        milestones,
        scalingValue,
        requiredPages: chapter?.x5
      }
    })
  });
  const updatedAccount = { ...account, spelunking: { ...account?.spelunking, chapters } };
  const baseBonuses = upgrades.map((u: any) => (u?.x4 ?? 0) * Math.max(0, u?.level ?? 0));
  const loreBonuses = getLoreBonuses(account);
  const amberGain = getAmberGain(updatedAccount, loreBonuses);
  const power = getPower(account, upgrades);
  const maxDailyPageReads = 5 + 3 * isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.spelunking?.rank, 4);
  const staminaRegenRate = getStaminaRegenRate(updatedAccount);
  const activeCharacter = getBestActiveCharacter(characters);
  // game: "SpelunkingEfficiency" - a per-character value; the active/currently-played character is
  // the representative one shown on the account page, matching how the game itself only ever
  // reports one number for whoever is logged in.
  const { value: spelunkingEfficiency, tree: spelunkingEfficiencyTree } = getSpelunkingEfficiencyParts(activeCharacter, characters, updatedAccount);
  const taxRate = getSpelunkingBonus(account, 19);
  // game: Spelunk("BestToolUnlocked") - the highest of tools 1-4 whose shop upgrade (14-17) is bought, else tool 0
  const bestToolIndex = [4, 3, 2, 1].find((tool) => getSpelunkingBonus(account, 13 + tool) >= 1) ?? 0;
  const prismaDropChance = getPrismaDropChance(account, rawSpelunking);
  const exaltedDropChance = getExaltedDropChance(account, rawSpelunking);
  const { value: grandDiscoveriesChance, breakdown: grandDiscoveriesBreakdown } = getGrandDiscoveryChance(updatedAccount, characters, activeCharacter);
  const charactersGrandDiscovery = (characters ?? []).map((character: any) => getGrandDiscoveryChance(updatedAccount, characters, character));

  upgrades = upgrades.map((upgrade, index) => {
    const baseBonus = baseBonuses?.[index] ?? 0;
    const bonus = getSpelunkingUpgradeBonus(baseBonuses, upgrades, index, {
      totalCharactersSpelunkingLevels,
      totalBestCaveLevels,
      discoveriesCount,
      biggestHaul,
      totalGrandDiscoveries,
      sum47,
      overstimStack
    }, false);
    const description = replacePlaceholders(upgrade.description, index, {
      baseBonus,
      bonus,
      totalBestCaveLevels,
      discoveriesCount,
      biggestHaul,
      totalCharactersSpelunkingLevels,
      exaltedFragmentFound,
      prismaFragmentFound,
      prismaDropChance,
      exaltedDropChance,
      staminaRegenRate: staminaRegenRate.value,
      overstimRate: 30 + getSpelunkingBonus(account, 6),
      maxElixirDuplicates: baseBonuses?.[25],
      taxRate,
      toolName: generalSpelunky?.[13]?.[bestToolIndex],
      toolDamage: generalSpelunky?.[11]?.[bestToolIndex],
      sum47,
      amberGain: amberGain.value,
      totalGrandDiscoveries,
      grandDiscoveriesChance
    })
    const cost = getSpelunkingUpgradeCost(account, characters, upgrade);
    const costToMax = getSpelunkingUpgradeCostToMax(account, characters, upgrade);
    return {
      ...upgrade,
      description,
      baseBonus,
      bonus,
      cost,
      costToMax
    }
  });

  const loreBosses = generalSpelunky[14]?.map((description: any, index: any) => {
    const discoveriesData = discoveries?.[index]?.slice(0, -1);
    const discoveriesCount = discoveriesData?.reduce((res, discovery) => res + (discovery?.acquired ? 1 : 0), 0);

    const grandDiscoveriesFound = rawSpelunking?.[44]?.[index] ?? 0;
    const grandDiscoveryChance = grandDiscoveriesFound >= MAX_GRAND_DISCOVERIES
      ? 0
      : grandDiscoveriesChance / Math.pow(2, grandDiscoveriesFound);
    return {
      description,
      index: index,
      maxDiscoveries: discoveriesData?.length > 0 ? discoveriesData?.length : 0,
      discoveriesCount,
      discoveries: discoveriesData,
      defeated: (rawSpelunking?.[0]?.[index] ?? 0) > 0,
      biggestHaul: biggestHauls?.[index] ?? 0,
      bestCaveLevel: bestCaveLevels?.[index] ?? 0,
      bestManicCaveLevel: rawUpgradeExtra47?.[index] ?? 0,
      foundAt: (parseFloat(generalSpelunky?.[7]?.[index]) + 1) || 0,
      grandDiscoveriesFound,
      grandDiscoveryChance
    }
  }).filter((boss: any) => boss?.description && isNaN(Number(boss.description)));

  const ownedElixirs = (upgrades as any)?.[23]?.baseBonus;
  const ownedSlots = 1 + ((upgrades as any)?.[24]?.baseBonus ?? 0);
  const maxElixirDuplicates = (upgrades as any)?.[25]?.baseBonus;
  // The shop's caps, each upgrade's max level (x3). game: "ElixirSlotsOwned" is min(5, 1 + its bonus)
  const elixirSlotsCap = 1 + (Number((spelunkingUpgrades as any)?.[24]?.x3) || 0);
  const elixirDuplicatesCap = Number((spelunkingUpgrades as any)?.[25]?.x3) || 0;
  const equippedElixirs = rawSpelunking?.[7] || [];
  const elixirs = generalSpelunky[16]?.map((description: any, index: any) => {
    const timesUsed = equippedElixirs.filter((elixirIndex: any) => elixirIndex === index).length;
    return {
      description,
      quantity: rawElixir?.[index] || 0,
      bonus: generalSpelunky?.[17]?.[index] || 0,
      acquired: index <= ownedElixirs,
      isInUse: timesUsed > 0,
      timesUsed
    }
  });

  const talentSpelunkArrays = (rawSpelunking || [])?.slice(20, 44) || [];
  const charactersStamina = getCharacterStamina(account, characters, upgrades, rawCurrentStamina, staminaRegenRate.value);

  // Calculate overstim fill rate (from chapter 2, index 2)
  const overstimFillRate = getChapterBonus(account, 2, 2);
  const shopUpg6 = getSpelunkingBonus(account, 6);

  // Snapshot count, for display only - see why it can't gate the rate right below.
  const charactersAtMaxStamina = charactersStamina.filter(({ isFull }: any) => isFull).length;

  // Overstim rate = every character's stamina regen, once the meter is unlocked (shop upgrade 6).
  //
  // The game's away tick is: Spelunk[3][i] += StaminaRegenRate(i) * awaySeconds / 3600, and any
  // overflow past StaminaMax(i) becomes overstim - (1 + OverstimFillRate / 100) * the overflow -
  // before the stored stamina is clamped back to the max. That tick only runs while the
  // spelunking away-loop does, so Spelunk[3] in the save stays clamped to whatever the max was
  // back then. Raise max stamina (the 2.3.530 merit, Glowfish) and every idle character reads as
  // short of max forever, even though the game tops them up the moment spelunking is opened and
  // pays the overflow to overstim regardless. Gating on the snapshot therefore reported 0 for
  // whole accounts; a deficit only delays a character's contribution, it never removes it.
  // The meter only spends what it banked while the spelunking UI is drawing: that loop subtracts
  // OverstimQtyREQ from Spelunk[4][2] and adds a level, once per pass. Away time only ever adds to
  // [4][2], so anyone who has not walked into spelunking lately carries a backlog that levels the
  // meter the moment they do, and the stored level/progress read far behind. Replay that drain to
  // get what the meter will actually show, and keep the raw pair for anything comparing to the save.
  let overstimEffectiveLevel = overstimLevel;
  let overstimEffectiveCurrent = overstimCurrent;
  let overstimEffectiveReq = 100 * Math.pow(1.3, overstimEffectiveLevel);
  // Each level costs 1.3x the last, so a real backlog clears in a few dozen steps; the cap is only
  // there so a corrupt save cannot spin here.
  for (let i = 0; i < 1000 && overstimEffectiveCurrent >= overstimEffectiveReq; i++) {
    overstimEffectiveCurrent -= overstimEffectiveReq;
    overstimEffectiveLevel += 1;
    overstimEffectiveReq = 100 * Math.pow(1.3, overstimEffectiveLevel);
  }
  const overstimPendingLevels = overstimEffectiveLevel - overstimLevel;

  const overstimRate = shopUpg6 >= 1
    ? (charactersStamina?.length ?? 0) * staminaRegenRate.value * (1 + overstimFillRate / 100)
    : 0;

    return {
    sneakingSlots: rawSpelunking?.[14],
    totalGrandDiscoveries,
    grandDiscoveriesChance,
    grandDiscoveriesBreakdown,
    charactersGrandDiscovery,
    exaltedFragmentFound,
    prismaFragmentFound,
    highestSpelunkingLevelCharacter,
    totalUpgradeLevels,
    coralReefLevels,
    biggestHaul,
    biggestHauls,
    bestCaveLevels,
    cavesUnlocked,
    totalBestCaveLevels,
    totalCharactersSpelunkingLevels,
    discoveriesCount,
    maxDiscoveries,
    discoveries,
    upgrades,
    chapters,
    power,
    rawDancingCoral,
    rawLoreThreshold,
    elixirs,
    currentAmber,
    overstimLevel,
    overstimCurrent,
    overstimReq: 100 * Math.pow(1.3, overstimLevel),
    overstimEffectiveLevel,
    overstimEffectiveCurrent,
    overstimEffectiveReq,
    overstimPendingLevels,
    overstimFillRate,
    overstimRate,
    charactersAtMaxStamina,
    loreBonuses,
    amberGain,
    maxDailyPageReads,
    staminaRegenRate,
    loreBosses,
    ownedSlots,
    ownedElixirs,
    maxElixirDuplicates,
    elixirSlotsCap,
    elixirDuplicatesCap,
    talentSpelunkArrays,
    charactersStamina,
    // Patch 2.3.525: Overstim stack, Manic Mode, and the sum47 upgrade tail.
    overstimStack,
    manicModeFlag,
    manicModeActive: manicModeFlag >= 1,
    sum47,
    manicUnlocked: ((upgrades as any)?.[53]?.bonus ?? 0) >= 1,
    // the leaderboard totals: Spelunk[5] upgrades, [1]/[47] best depths, [11] advice fish, [45] zenith market
    saveTotals: {
      upgradeLevels: sumSaveArray(rawUpgrades),
      depths: sumSaveArray(bestCaveLevels),
      manicDepths: sumSaveArray(rawUpgradeExtra47),
      adviceFishUpgradeLevels: sumSaveArray(rawSpelunking?.[11]),
      zenithMarketUpgradeLevels: sumSaveArray(rawSpelunking?.[45])
    },
    elixirMemorizeSlots: Math.round((upgrades as any)?.[57]?.bonus ?? 0),
    trackometerUnlocked: ((upgrades as any)?.[59]?.baseBonus ?? 0) >= 1,
    overstimBonus2: [59, 60, 61].map((index) => ((upgrades as any)?.[index]?.baseBonus ?? 0) * overstimStack),
    overstimQtyREQ2: 1000 * Math.pow(1.5, overstimStack),
    // Spelunk[4][9] - Stamina Trackometer progress toward overstimQtyREQ2
    trackometerProgress: rawSpelunking?.[4]?.[9] ?? 0,
    amberDropChance: getAmberDropChance({ spelunking: { upgrades } }),
    amberDropChance2nd: getAmberDropChance2nd({ spelunking: { upgrades } }),
    staminaCostMulti: getStaminaCostMulti({ spelunking: { manicModeFlag } }),
    spelunkingEfficiency,
    spelunkingEfficiencyBreakdown: createBreakdown('Spelunking Efficiency', String(notateNumber(spelunkingEfficiency, 'Big')), spelunkingEfficiencyTree)
  }
}

const getCharacterStamina = (account: any, characters: any, upgrades: any, rawCurrentStamina: any, staminaRegenRate: any) => {
  const updatedAccount = { ...account, spelunking: { ...account?.spelunking, upgrades } };
  // game: getbonus2(1,236,-1) - Royal Guardian SPELUNKING_SPECIALTY, account-wide max.
  const shopUpg61 = getSpelunkingBonus(updatedAccount, 61);
  const rgTalent236 = Math.max(0, getHighestTalentAcrossCharacters(characters, 'SPELUNKING_SPECIALTY', getBestActiveCharacter(characters)));
  // game: W7 merit 2 ("+{ max Stamina for all characters in Spelunking!"), 20 per level.
  const meritBonus = 20 * (account?.tasks?.[2]?.[6]?.[2] ?? 0);
  // Glowfish (148) pays twice in the same formula: a flat 10x its bonus, and its own bonus as a
  // percent multiplier - "+200 and 1.20x" at base, "+350 and 1.35x" upgraded.
  const companion148 = isCompanionBonusActive(account, 148) ? (account?.companions?.list?.at(148)?.bonus ?? 0) : 0;
  return characters?.map(({ skillsInfo }: any, index: any) => {
    const currentStamina = rawCurrentStamina?.[index] ?? 0;
    const spelunkingLevel = Math.max(0, skillsInfo?.spelunking?.level ?? 0);
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.spelunking?.rank, 3);

    // Calculate character stamina
    const shopUpg4 = getSpelunkingBonus(updatedAccount, 4);
    const shopUpg5 = getSpelunkingBonus(updatedAccount, 5);
    const chapterBonus2 = getChapterBonus(updatedAccount, 2, 0);
    const chapterBonus3 = getChapterBonus(updatedAccount, 3, 0);
    const riftSkillBonus = 15 * masteryBonus;
    const bigFishBonus = getAdviceFishBonus(updatedAccount, 1);

    // game: "StaminaMax" - the BigFish and Glowfish multipliers bind only to the last group, so
    // Maxima-Track (61), the merit and the flat Glowfish term are added after them, unmultiplied.
    const breakdown = createBreakdown('Max Stamina', '', [
      productGroup('Boosted stamina', [
        sumGroup('Base stamina', [
          flat('Base', 14),
          flat('Spelunking level', spelunkingLevel),
          flat('Big Time Stamina', shopUpg4 * Math.floor(spelunkingLevel / 10), UPGRADES_LINK),
          flat('Stamina Resurgence', shopUpg5, UPGRADES_LINK),
          flat(getSpelunkingChapterName(2), chapterBonus2, CHAPTERS_LINK),
          flat(getSpelunkingChapterName(3), chapterBonus3, CHAPTERS_LINK),
          flat('Skill mastery', riftSkillBonus),
          flat(sourceName('Talent', 'SPELUNKING_SPECIALTY'), rgTalent236)
        ]),
        multiplier('Advice Fish', 1 + bigFishBonus / 100),
        multiplier(companionLineName(148), 1 + companion148 / 100)
      ], { unit: 'flat' }),
      flat('Maxima-Track', shopUpg61, UPGRADES_LINK),
      flat('Merit', meritBonus),
      flat(companionLineName(148), 10 * companion148)
    ], { combine: 'sum', round: 'floor' });
    const characterStamina = evaluateBreakdown(breakdown);

    // Effective current stamina (capped at max for time calculations)
    const effectiveCurrentStamina = currentStamina > characterStamina
      ? characterStamina // Already at max, time to full is 0
      : currentStamina;

    const missingStamina = Math.max(0, characterStamina - effectiveCurrentStamina);
    const timeToFull = staminaRegenRate > 0
      ? missingStamina / staminaRegenRate
      : 0;

    // The game clamps a full character to exactly StaminaMax (Spelunk[3][s] = StaminaMax).
    const isFull = currentStamina >= characterStamina;

    return {
      characterStamina,
      characterStaminaBreakdown: { ...breakdown, totalValue: notateNumber(characterStamina, 'Big') },
      currentStamina, // Show actual current stamina (may exceed max if overstim is active)
      timeToFull,
      isFull
    }
  })
}


const getPrismaDropChance = (account: any, rawSpelunking: any) => {
  return 1 / (1 / (100 * Math.pow(1.5, rawSpelunking?.[4]?.[4] ?? 0)) * (1 + getSpelunkingBonus(account, 28) / 100));
}

const getExaltedDropChance = (account: any, rawSpelunking: any) => {
  return 1 / (1 / (60 * Math.pow(8, rawSpelunking?.[4]?.[3] ?? 0)) * (1 + getSpelunkingBonus(account, 27) / 100));
}

// game: Spelunk("GrandDiscoveries_FindChance"), the chance of a tunnel's first Grand Discovery (each one found halves it).
// The game's 5x elixir only counts during a delve, so it is left out.
const GRAND_DISCOVERY_BASE_CHANCE = 4e-5;

// character is the one delving: its spelunking level and added talent levels count
const getGrandDiscoveryChance = (account: any, characters: any, character: any) => {
  // game: getbonus2(1, 238, -1), the highest across the account
  const grandVein = Math.max(1, getHighestTalentAcrossCharacters(characters, 'GRAND_VEIN', character));
  // game: GA.Lv0[19], the logged-in character's spelunking level
  const spelunkingLevel = character?.skillsInfo?.spelunking?.level ?? 0;
  const tree = [
    flat('Base chance', GRAND_DISCOVERY_BASE_CHANCE, { formatted: `${Number((GRAND_DISCOVERY_BASE_CHANCE * 100).toPrecision(3))}%` }),
    multiplier('Grand Discoveries', 1 + getSpelunkingBonus(account, 43) / 100, UPGRADES_LINK),
    multiplier('Manic Discoveries', 1 + getSpelunkingBonus(account, 55) / 100, UPGRADES_LINK),
    productGroup('Chapters', [
      multiplier(getSpelunkingChapterName(4), 1 + getChapterBonus(account, 4, 0) / 100, CHAPTERS_LINK),
      multiplier(getSpelunkingChapterName(6), Math.max(1, getChapterBonus(account, 6, 1)), CHAPTERS_LINK)
    ]),
    additiveGroup('Spelunking level', [
      percent('Minehead', spelunkingLevel * getMineheadBonusQTY(account, 14)),
      percent('Sushi Station', spelunkingLevel * getSushiBonus(account, 21))
    ]),
    multiplier('Zenith Market', 1 + getZenithBonus(account, 6) / 100),
    multiplier('Jelly Operator', 1 + getJellyBonus(account, 31) / 100),
    multiplier('Crystal Glunko Cove', 1 + getCglunkoBonus(account, 20) / 100),
    multiplier(sourceName('Talent', 'GRAND_VEIN'), grandVein)
  ];
  const value = tree.reduce((total, node) => total * evaluateBreakdownNode(node), 1);
  return { value, breakdown: createBreakdown('Grand Discovery Chance', value, tree) };
}

export const getDiscoveryPowerReq = (account: any, allRocks: any, discovery: any, currentDepth = 0) => {
  // t = rock
  // i = cave
  const option = account?.accountOptions?.[OPT.spelunkingTutorialStep] ?? 0;

  // Get base rock data (first rock in the array)
  const baseRockData = allRocks?.[0];
  const rockData = discovery;

  // Return max value if depth >= 3 and option < 10
  if (currentDepth >= 3 && option < 10) {
    return 1e8;
  }

  const basePowerMultiplier = baseRockData?.x7 ?? 0;
  const rockPowerMultiplier = rockData?.x1 ?? 0;
  const isScalingRock = rockData?.x4 === 1;

  if (isScalingRock) {
    const scalingExponent = rockData?.x5 ?? 0;
    const levelRequirement = rockData?.x6 ?? 0;
    const depthAboveRequirement = Math.max(0, currentDepth - levelRequirement);
    const scalingFactor = Math.pow(scalingExponent, Math.round(depthAboveRequirement));
    return 100 * basePowerMultiplier * rockPowerMultiplier * scalingFactor;
  }
  else {
    return 100 * basePowerMultiplier * rockPowerMultiplier;
  }
}

export const formatDiscoveryPowerReq = (powerReq: any, isScalingRock = false) => {
  // Format: if > 9999999, use "Big" notation, otherwise use comma notation
  // If scaling rock, append "+"
  let formatted = gameFill(powerReq, powerReq > 9999999 ? 'Big' : 'Comma', { whole: true });

  if (isScalingRock) {
    formatted += '+';
  }

  return formatted;
}

export const getDiscoveryHp = (discovery: any) => {
  const baseHp = discovery?.x2 ?? 0;
  const isScalingRock = discovery?.x4 === 1;
  if (isScalingRock) {
    const scalingFactor = discovery?.x5 ?? 0;
    const levelReq = discovery?.x6 ?? 0;
    const depthAboveRequirement = Math.max(0, 0 - levelReq);
    const hpIncrease = (scalingFactor - 1) * depthAboveRequirement;
    return Math.floor(baseHp + hpIncrease);
  }
  else {
    return Math.floor(baseHp);
  }
}

// game: "OverstimBonus"
export const getOverstimBonus = (account: any) => {
  const shopUpg6 = getSpelunkingBonus(account, 6);
  const overstimPerLevel = 30 + shopUpg6;
  return overstimPerLevel * (account?.spelunking?.overstimLevel ?? 0);
}

const DECAY_MILESTONE_PERCENTS = [50, 75, 90, 95, 99];

const getDecayFraction = (level: number, x2: number) => x2 > 0 ? level / (level + x2) : (level > 0 ? 1 : 0);

// Inverse of x1 * L / (L + x2): the smallest level reaching fraction p of the cap is ceil(p * x2 / (1 - p))
const getDecayMilestones = (chapter: any, level: number, baseMultiplier: number) => {
  return DECAY_MILESTONE_PERCENTS.map((percent) => {
    // integer percents: 0.9 * x2 / 0.1 lands a hair above x2 * 9 and ceil would add a level
    const requiredLevel = Math.ceil(percent * (chapter?.x2 ?? 0) / (100 - percent));
    return {
      percent,
      level: requiredLevel,
      bonus: baseMultiplier * growth(chapter?.func, requiredLevel, chapter?.x1, chapter?.x2, false),
      reached: level >= requiredLevel
    };
  });
}

export const getLoreBonus = (account: any, index: any) => {
  return account?.spelunking?.loreBonuses?.[index]?.bonus ?? 0;
}

// Recomputed from the current tome score rather than read off spelunking.loreBonuses: parsers that run
// before spelunking in a pass (hole, gaming) would otherwise get lore built from the previous pass's tome
export const getLoreBossBonus = (account: any, index: any) => getLoreBonusValue(account, index);

// game: Thingies("LoreEpiBon", index)
const getLoreBonusValue = (account: any, index: any) => {
  const threshold = account?.spelunking?.rawLoreThreshold;
  if (!(threshold > index)) return 0;
  const loreData = generalSpelunky[21]?.[index]?.split('|');
  if (!loreData) return 0;
  const baseValue = parseFloat(loreData[0]);
  const thresholdValue = parseFloat(loreData[1]);
  const grimoireBonus = getGrimoireBonus(account?.grimoire?.upgrades, 17);
  const armorSetBonus = getArmorSetBonus(account, 'TROLL_SET');
  const bonusMultiplier = 1 + (grimoireBonus + armorSetBonus) / 100;
  const tomeScore = account?.tome?.totalPoints ?? 0;
  const levelDiff = Math.max(0, tomeScore - thresholdValue);
  const levelDiffFloored = Math.floor(levelDiff / 100);
  const powerValue = Math.pow(levelDiffFloored, 0.7);
  const denominator = 25 + powerValue;
  return bonusMultiplier * baseValue * Math.max(0, powerValue / denominator);
}

export const getLoreBonuses = (account: any) => {
  const loreRawStats = generalSpelunky[20];

  const loreValues = loreRawStats?.map((name: any, index: any) => {
    const bonus = getLoreBonusValue(account, index);

    return {
      name: cleanUnderscore(name.replace('|', '_').replace(/^[^a-zA-Z0-9]+(?:x)?[|_]/, "")),
      description: name.replace('|', '_').replace('{', Math.floor(bonus)).replace('}', gameFill(1 + bonus / 100, 'MultiplierInfo')),
      isMulti: name.includes('}'),
      bonus,
      index: index
    }
  });

  return loreValues;
}

// game: "AmberGain"
export const getAmberGain = (account: any, loreBonuses: any) => {
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Spelunking_Amber')?.bonus;
  const cropBonus = account?.farming?.cropDepot?.spelunky?.value ?? 0;
  const lampBonus = getLampBonus({ holesObject: account?.hole?.holesObject, t: 3, i: 0, account });
  const stampBonus = getStampsBonusByEffect(account, 'Spelunking_Amber_gain');
  const vialBonus = getVialsBonusByEffect(account?.alchemy?.vials, null, '7amber');
  const mealBonus = getMealsBonusByEffectOrStat(account, null, 'SplkAmb');
  const dancingCoralBonus = getDancingCoralBonus(account, 2, 0);
  // Game: min(5 * CardLv("w7a7"), 40) + min(10 * CardLv("w7a7"), 100)
  // Litterfish is counted twice, at two coefficients with two caps, so an effect lookup
  // (which yields one bonus * level term) can only ever see the first half of it.
  const litterfishLv = getCardLevel(account?.cards, 'w7a7');
  const cardBonus = Math.min(5 * litterfishLv, 40) + Math.min(10 * litterfishLv, 100);
  const winnerBonus = getWinnerBonus(account, '<x Amber Gain');
  const shopUpg7 = getSpelunkingBonus(account, 7, 1);
  const shopUpg20 = getSpelunkingBonus(account, 20);
  const shopUpg41 = getSpelunkingBonus(account, 41);
  const shopUpg51 = getSpelunkingBonus(account, 51);
  const shopUpg6 = getSpelunkingBonus(account, 6);
  const overstimBonus = getOverstimBonus(account);
  const riftBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.spelunking?.rank, 6);
  const shopUpg44 = getSpelunkingBonus(account, 44);
  const shopUpg8 = getSpelunkingBonus(account, 8);
  const loreBonus = getLoreBonus({ ...account, spelunking: { ...account?.spelunking, loreBonuses } }, 4);
  const chapterBonus = getChapterBonus(account, 1, 3);
  // game: three separate Math.max(1, ChapterBonus(...)) factors, all "}x_Total|Amber_Found".
  const chapterBonus5_1 = getChapterBonus(account, 5, 1);
  const chapterBonus4_1 = getChapterBonus(account, 4, 1);
  const exoticBonus = getExoticMarketBonus(account, 43);
  const shopUpg9 = getSpelunkingBonus(account, 9);
  const shopUpg10 = getSpelunkingBonus(account, 10);
  const shopUpg21 = getSpelunkingBonus(account, 21);
  // Upgrade 67 (Amber Supply Swap): NOT divided by 100 - owning it alone is a flat 25x amber gain,
  // traded off against a 20x-smaller drop chance (see getAmberDropChance/getAmberDropChance2nd).
  const shopUpg67 = getSpelunkingBonus(account, 67);
  const shopUpg60 = getSpelunkingBonus(account, 60);

  const amberGain = (1 + arcadeBonus / 100)
    * (1 + (cropBonus
      + (lampBonus
        + stampBonus
        + vialBonus
        + mealBonus)) / 100)
    * (1 + dancingCoralBonus / 100)
    * (1 + cardBonus / 100)
    * (1 + winnerBonus / 100)
    * (1 + (shopUpg7
      + shopUpg20
      + shopUpg41
      + shopUpg51) / 100)
    * (1 + shopUpg6 * overstimBonus / 100)
    * (1 + 50 * riftBonus / 100)
    * (1 + shopUpg44 / 100)
    * (1 + shopUpg8 / 100)
    * (1 + loreBonus / 100)
    * Math.max(1, chapterBonus)
    * Math.max(1, chapterBonus5_1)
    * Math.max(1, chapterBonus4_1)
    * (1 + exoticBonus / 100)
    * (1 + shopUpg9 / 100)
    * (1 + shopUpg10 / 100)
    * (1 + shopUpg21 / 150)
    * (1 + getSushiBonus(account, 28) / 100)
    * (1 + 14 * shopUpg67)
    * (1 + shopUpg60 / 100);

  return {
    value: amberGain,
    breakdown: createBreakdown('Amber gain', notateNumber(amberGain, 'Big'), [
      multiplier('Arcade', 1 + (arcadeBonus ?? 0) / 100),
      additiveGroup(NUMBERED_GROUP, [
        percent('Crop Depot', cropBonus),
        percent('Lamp', lampBonus),
        getStampNode(account, { effect: 'Spelunking_Amber_gain' }, stampBonus),
        percent('Vial', vialBonus),
        percent('Meal', mealBonus)
      ]),
      multiplier('Dancing Coral', 1 + dancingCoralBonus / 100),
      multiplier('Card', 1 + cardBonus / 100),
      multiplier('Winner', 1 + winnerBonus / 100),
      additiveGroup('Amber contracts', [
        percent('Amber on the Rocks', shopUpg7),
        percent('Blue Amber Exclusivity Agreement', shopUpg20),
        percent('The Green Amber Clause of the Contract', shopUpg41),
        percent('The Red Amber Fine Print of the Contract', shopUpg51)
      ]),
      multiplier('Overstim Meter', 1 + shopUpg6 * overstimBonus / 100),
      multiplier('Rift Bonus', 1 + 50 * riftBonus / 100),
      multiplier('Grandiose Amber', 1 + shopUpg44 / 100),
      multiplier('Amber on the Brain', 1 + shopUpg8 / 100),
      multiplier('Tome', 1 + loreBonus / 100),
      multiplier('Chapter: Decay Surrounds', Math.max(1, chapterBonus)),
      multiplier('Chapter: Kelp Primeval', Math.max(1, chapterBonus5_1)),
      multiplier('Chapter: Sunken Plunder', Math.max(1, chapterBonus4_1)),
      multiplier('Exotic', 1 + exoticBonus / 100),
      multiplier('Amber from the Depths', 1 + shopUpg9 / 100),
      multiplier('Amber from \'Em All', 1 + shopUpg10 / 100),
      multiplier('Deep Pockets', 1 + shopUpg21 / 150),
      multiplier('Sushi Station', 1 + getSushiBonus(account, 28) / 100),
      multiplier('Amber Supply Swap', 1 + 14 * shopUpg67),
      multiplier('Amber-Track', 1 + shopUpg60 / 100)
    ])
  };
}

// game: "AmberDenominator"
export const getAmberDenominator = (account: any) => {
  const upgrade66 = getSpelunkingBonus(account, 66);
  const upgrade51 = getSpelunkingBonus(account, 51);
  const upgrade41 = getSpelunkingBonus(account, 41);
  const upgrade20 = getSpelunkingBonus(account, 20);
  if (upgrade66 >= 1) {
    return 1e36;
  }
  else if (upgrade51 >= 1) {
    return 1e21;
  }
  else if (upgrade41 >= 1) {
    return 1e9;
  }
  else if (upgrade20 >= 1) {
    return 1e3;
  }
  else {
    return 1;
  }
}

// game: "AmberIndex"
export const getAmberIndex = (account: any) => {
  const denominator = getAmberDenominator(account);
  return denominator === 1e36 ? 4 : denominator === 1e21 ? 3 : denominator === 1e9 ? 2 : denominator === 1e3 ? 1 : 0;
}

// game: "AmberDropChance" / "AmberDropChance2nd". AmberDropChance2nd omits ElixirEffectQTY(6,0) *
// GenINFO[107][6] - live per-character actor state absent from the save, the same limitation
// already accepted by getPrismaDropChance/getExaltedDropChance above.
//
// 2.3.530 rebalanced Amber Supply Swap (67) from 25x amber / 20x less often to 15x / 10x. The
// divisor moved 19 -> 9 in AmberDropChance ONLY: AmberDropChance2nd still divides by 19 in the
// game, so the two are deliberately out of step and the second one keeps the old constant.
export const getAmberDropChance = (account: any) => {
  const shopUpg67 = getSpelunkingBonus(account, 67);
  const shopUpg7 = getSpelunkingBonus(account, 7);
  const shopUpg52 = getSpelunkingBonus(account, 52);
  return Math.min(0.8, (1 / (1 + 9 * shopUpg67)) * ((shopUpg7 + shopUpg52) / 100));
}

// game: "AmberDropChance2nd"
export const getAmberDropChance2nd = (account: any) => {
  const shopUpg67 = getSpelunkingBonus(account, 67);
  const shopUpg42 = getSpelunkingBonus(account, 42);
  return (1 / (1 + 19 * shopUpg67)) * ((5 + shopUpg42) / 100);
}

export const getSpelunkingBonus = (account: any, index: any, isBaseBonus?: any) => {
  const upgrade = account?.spelunking?.upgrades?.[index];
  if (!upgrade) return 0;
  return isBaseBonus ? upgrade?.baseBonus : upgrade?.bonus;
}

export const getChapterBonus = (account: any, chapterArrIndex: any, innerIndex: any) => {
  const chapter = account?.spelunking?.chapters?.[chapterArrIndex]?.[innerIndex];
  if (!chapter) return 0;
  return chapter?.bonus;
}

// The game locks POW to a flat 2 until the spelunking tutorial is past step 8.
const SPELUNKING_TUTORIAL_STEP_INDEX = 478;
const SPELUNKING_TUTORIAL_POWER_STEP = 8;
const SPELUNKING_TUTORIAL_POWER = 2;

const getPower = (account: any, _unused1?: any) => {
  const tutorialStep = account?.accountOptions?.[SPELUNKING_TUTORIAL_STEP_INDEX] ?? 0;
  const inTutorial = tutorialStep < SPELUNKING_TUTORIAL_POWER_STEP;
  const basePower = 1 + getSpelunkingBonus(account, 0);
  // Power multiplier - combines many different bonuses
  const winnerBonus = getWinnerBonus(account, '<x Spelunk POW');
  const gemShopBonus = account?.gemShopPurchases?.find((value: any, index: any) => index === 43) ?? 0;
  const gemItemBonus = Math.max(1, Math.pow(2, gemShopBonus));
  const chapterBonus1_2 = Math.max(1, getChapterBonus(account, 1, 2));
  const chapterBonus4_2 = Math.max(1, getChapterBonus(account, 4, 2));
  const chapterBonus5_0 = Math.max(1, getChapterBonus(account, 5, 0));
  const chapterBonus6_2 = Math.max(1, getChapterBonus(account, 6, 2));
  // game: (1 + Thingies("ClamWorkBonus", 11, 0))
  const clamWork11Factor = 1 + getClamWorkBonus(account, 11);
  // game: 30 * Breeding("PetArenaCrucBonus", "0", 3, 0) + 50 * Breeding("PetArenaCrucBonus", "0", 8, 0) + 1
  const crucibleFactor = 30 * getPetArenaCrucBonus(account, 3) + 50 * getPetArenaCrucBonus(account, 8) + 1;
  const menagerieBoost22 = getMenagerieBoost(account, 22);
  const companion143 = isCompanionBonusActive(account, 143) ? (account?.companions?.list?.at(143)?.bonus ?? 0) : 0;
  const shopUpg1 = getSpelunkingBonus(account, 1);
  const dancingCoralBonus = getDancingCoralBonus(account, 1, 0);

  const cropDepot = account?.farming?.cropDepot?.spelunky?.value ?? 0;
  const slabBonus = getSlabBonus(account, 6);
  const gamingBonus = account?.msaTotalizer?.spelunkingPow?.value ?? 0;
  const mealBonus = getMealsBonusByEffectOrStat(account, null, 'SplkPOW');

  const shopUpg2 = getSpelunkingBonus(account, 2);
  const accountOption500 = account?.accountOptions?.[OPT.researchSpelunkingPow] ?? 0;
  const shopUpg3 = getSpelunkingBonus(account, 3);
  const stickerBonus6 = getStickerBonus(account, 6);
  const paletteBonus = getPaletteBonus(account, 13);
  const shopUpg46 = getSpelunkingBonus(account, 46);
  // game: "POW_multi" - Manic_POW, inserted right after upgrade 46. Sum47-scaled.
  const shopUpg54 = getSpelunkingBonus(account, 54);

  const exoticBonus = getExoticMarketBonus(account, 42);
  const cardBonus = Math.min(getCardBonusByEffect(account?.cards, 'Spelunk_POW_(Passive)'), 30);

  // game: "POW_multi" - W7 merit 0 ("+{% Spelunking POW, but like, it's a multiplier!"), 15 per level.
  const meritBonus = 15 * (account?.tasks?.[2]?.[6]?.[0] ?? 0);

  const toolUpg14 = getSpelunkingBonus(account, 14);
  const toolUpg15 = getSpelunkingBonus(account, 15);
  const toolUpg16 = getSpelunkingBonus(account, 16);
  const toolUpg17 = getSpelunkingBonus(account, 17);
  const jellyBonus38 = getJellyBonus(account, 38);
  const jellyBonus21 = getJellyBonus(account, 21);

  // game: "Spelunk:POW_multi"
  const powerMulti = (1 + winnerBonus / 100)
    * clamWork11Factor
    * crucibleFactor
    * (1 + menagerieBoost22 / 100)
    * getOreMuncherMulti(account, 1, 2)
    * (1 + meritBonus / 100)
    * gemItemBonus
    // The game also multiplies by max(1, 100 * delve[10]) and divides by 1 + min(99, 99 * delve[9]):
    // per-delve counters from rocks hit this run (reset to 0 on each delve), so 1 outside a delve.
    * chapterBonus1_2 * chapterBonus4_2 * chapterBonus5_0 * chapterBonus6_2 * Math.max(1, companion143)
    * (1 + shopUpg1 / 100)
    * (1 + dancingCoralBonus / 100)
    * (1 + (cropDepot + slabBonus + gamingBonus + mealBonus) / 100)
    * (1 + shopUpg2 / 100)
    * (1 + accountOption500 / 100)
    * (1 + shopUpg3 / 100)
    * (1 + stickerBonus6 / 100)
    * (1 + paletteBonus / 100)
    * (1 + shopUpg46 / 100)
    * (1 + shopUpg54 / 100)
    * (1 + (exoticBonus + cardBonus) / 100)
    * (1 + (toolUpg14 + toolUpg15 + toolUpg16 + toolUpg17) / 100)
    * (1 + getSushiBonus(account, 20) / 100)
    * (1 + jellyBonus38 / 100)
    * (1 + jellyBonus21 / 100)
    * (1 + getButtonBonus(account, 6) / 100);

  const value = inTutorial ? SPELUNKING_TUTORIAL_POWER : basePower * powerMulti;

  return {
    value,
    breakdown: createBreakdown('Power', notateNumber(value, 'Big'), inTutorial
      ? [flat('Tutorial', SPELUNKING_TUTORIAL_POWER, { note: 'Power is locked to 2 until the spelunking tutorial is done' })]
      : [
        flat('Learning the POW', basePower),
        productGroup(NUMBERED_GROUP, [
          multiplier('Winner', 1 + winnerBonus / 100),
          multiplier('Clam Work', clamWork11Factor),
          multiplier('Crucible', crucibleFactor),
          multiplier('Menagerie', 1 + menagerieBoost22 / 100),
          multiplier('Ore muncher', getOreMuncherMulti(account, 1, 2)),
          multiplier('Merit (Tasks)', 1 + meritBonus / 100),
          multiplier('Gem Item', gemItemBonus),
          productGroup('Chapters', [
            multiplier(getSpelunkingChapterName(1), chapterBonus1_2, CHAPTERS_LINK),
            multiplier(getSpelunkingChapterName(4), chapterBonus4_2, CHAPTERS_LINK),
            multiplier(getSpelunkingChapterName(5), chapterBonus5_0, CHAPTERS_LINK),
            multiplier(getSpelunkingChapterName(6), chapterBonus6_2, CHAPTERS_LINK)
          ]),
          multiplier('Boomy Mine', Math.max(1, companion143)),
          multiplier('Discovering the POW', 1 + shopUpg1 / 100),
          multiplier('Dancing Coral', 1 + dancingCoralBonus / 100),
          additiveGroup(NUMBERED_GROUP, [
            percent('Crop Depot', cropDepot),
            percent('Slab', slabBonus),
            percent('MSA Totalizer', gamingBonus),
            percent('Meal', mealBonus)
          ]),
          multiplier('Depthing the POW', 1 + shopUpg2 / 100),
          multiplier('Account Option 500', 1 + accountOption500 / 100),
          multiplier('Hauling the POW', 1 + shopUpg3 / 100),
          multiplier('Threepeat Champ Sticker', 1 + stickerBonus6 / 100),
          multiplier('Palette', 1 + paletteBonus / 100),
          multiplier('Grandiose POW', 1 + shopUpg46 / 100),
          multiplier('Manic POW', 1 + shopUpg54 / 100),
          additiveGroup(NUMBERED_GROUP, [
            percent('Exotic Market', exoticBonus),
            percent('Card', cardBonus)
          ]),
          additiveGroup('Tool bonuses', [
            percent('The Reliable Mace', toolUpg14),
            percent('The Sturdy Mallet', toolUpg15),
            percent('The Risque Flail', toolUpg16),
            percent('The Unaffiliated Warhammer', toolUpg17)
          ]),
          multiplier('Sushi Station', 1 + getSushiBonus(account, 20) / 100),
          multiplier('Jelly Operator', (1 + jellyBonus38 / 100) * (1 + jellyBonus21 / 100)),
          multiplier('Button', 1 + getButtonBonus(account, 6) / 100)
        ])
      ])
  }
}

// The meal and sushi discounts are account-wide, so per-level loops compute them once up front.
const getSpelunkingCostDiscount = (account: any, characters: any) => {
  const mealBonus = getMealsBonusByEffectOrStat(account, null, 'SplkUpg');
  const firstPlayerSpelunkingLevel = characters?.[0]?.skillsInfo?.spelunking?.level ?? 0;
  const levelMultiplier = Math.max(1, Math.min(2, 1 + Math.floor(firstPlayerSpelunkingLevel / 50)));
  const costReduction = 1 / (1 + (mealBonus * levelMultiplier) / 100);
  const sushiDiscount = Math.max(getSushiBonus(account, 6), getSushiBonus(account, 27)) + getJellyBonus(account, 22);
  // game: 1 / (1 + max(0, getbonus2(1,235,-1) * DNSM.CalcTalentMAP[235]) / 100) - Royal Guardian
  // AMBER_HOARD (talent 235) times CalcTalentMAP[235]. The game defines CalcTalentMAP[235]
  // as round(sum of RoyalG[0][0..7]) - the sum of the first eight Royal Statue LEVELS, not a talent
  // read at all (confirmed by the in-game tooltip: "GetTalentNumber(1,235) *
  // CalcTalentMAP[235]" then "% cheaper Shop"). 0 (accounts with no Royal Guardian statues) is the
  // correct identity for a sum, matching the game's max(0, ...) clamp.
  const activeCharacter = getBestActiveCharacter(characters);
  const rgTalentBest = getHighestTalentAcrossCharacters(characters, 'AMBER_HOARD', activeCharacter);
  const royalStatueLevelSum = Math.round(
    ((account as any)?.royalGuardian?.royalStatues ?? [])
      .slice(0, 8)
      .reduce((sum: number, statue: any) => sum + (statue?.level ?? 0), 0)
  );
  const rgCostReduction = 1 / (1 + Math.max(0, rgTalentBest * royalStatueLevelSum) / 100);
  return rgCostReduction * costReduction * Math.max(0.1, 1 - sushiDiscount / 100);
}

const getSpelunkingUpgradeCost = (account: any, characters: any, upgrade: any, discount?: number) => {
  var baseCost = (discount ?? getSpelunkingCostDiscount(account, characters))
    * (10 + (upgrade?.level ?? 0))
    * upgrade?.x1
    * Math.pow(9.5, upgrade?.x7)
    * Math.pow(6.3, upgrade?.x8);

  // game: two new base-cost tiers stacking in order (index >= 52 first, then >= 66).
  const shopUpgradeIndex = upgrade?.originalIndex ?? upgrade?.index ?? 0;
  if (shopUpgradeIndex >= 52) baseCost *= 1e7;
  if (shopUpgradeIndex >= 66) baseCost *= 1e9;

  if (upgrade?.level !== -1) {
    const levelScaling = 0.25 * baseCost * Math.pow(upgrade?.x2, upgrade?.level);
    const quadraticCost = Math.pow(upgrade?.level, 2) + 5 * upgrade?.level;
    return levelScaling + quadraticCost;
  }
}

// Upgrades without a real cap carry x3 = 99999, so a "cost to max" would be meaningless for them.
export const UNCAPPED_MAX_LEVEL = 99999;

const getSpelunkingUpgradeCostToMax = (account: any, characters: any, upgrade: any) => {
  const maxLevel = upgrade?.x3 ?? 0;
  if (maxLevel >= UNCAPPED_MAX_LEVEL) return null;
  const currentLevel = Math.max(0, upgrade?.level ?? 0);
  if (currentLevel >= maxLevel) return 0;

  let total = 0;
  const discount = getSpelunkingCostDiscount(account, characters);
  for (let level = currentLevel; level < maxLevel; level++) {
    total += getSpelunkingUpgradeCost(account, characters, { ...upgrade, level }, discount) ?? 0;
  }
  return isFinite(total) ? total : null;
}

const getSpelunkingUpgradeBonus = (
  baseBonuses: any,
  upgrades: any[] = [],
  upgradeIndex: any,
  {
    totalCharactersSpelunkingLevels = 0,
    totalBestCaveLevels = 0,
    discoveriesCount = 0,
    biggestHaul = 0,
    totalGrandDiscoveries = 0,
    sum47 = 0,
    overstimStack = 0
  } = {},
  directOnly = false
) => {
  if (directOnly) {
    const upgrade = upgrades[upgradeIndex];
    const base = upgrade?.x4 ?? 0;
    const level = Math.max(0, upgrade?.level ?? 0);
    return base * level;
  }

  const applyModifiers = (bonuses: any) => {
    const treasureMultiplier = 1 + (5 * discoveriesCount) / 100;
    const caveMultiplier = 1 + totalBestCaveLevels / 100;
    const biggestHaulMultiplier = 1 + (3 * biggestHaul) / 100;

    return bonuses.map((val: any, i: any) => {
      switch (i) {
        case 0:
          return val * totalCharactersSpelunkingLevels;
        case 8:
          return val * (1 + totalCharactersSpelunkingLevels / 100);
        case 1:
        case 10:
          return val * treasureMultiplier;
        case 2:
          return val * (2 + totalBestCaveLevels / 100);
        case 9:
          return val * caveMultiplier;
        case 3:
          return val * biggestHaulMultiplier;
        case 7: {
          const raw = val ?? 0;
          return 15 + (raw / (250 + raw)) * 45;
        }
        case 19: {
          const raw = val ?? 0;
          return Math.max(10, 50 - raw);
        }
        case 25: {
          const raw = val ?? 0;
          return 1 + raw;
        }
        case 38: {
          const raw = val ?? 0;
          return 20 + raw;
        }
        case 44:
        case 45:
        case 46: {
          return val * totalGrandDiscoveries;
        }
        case 54:
        case 55:
        case 56: {
          return val * (1 + (5 * sum47) / 100);
        }
        case 59:
        case 60:
        case 61: {
          return val * overstimStack;
        }
        default:
          return val;
      }
    });
  };

  const finalBonuses = applyModifiers(baseBonuses);

  return upgradeIndex !== undefined ? finalBonuses[upgradeIndex] : finalBonuses;
};

export const groupUpgradesByColumn = (upgrades: any) => {
  const columns: Record<string, any> = {};

  upgrades.forEach((upgrade: any) => {
    const col = upgrade.x7;
    if (!columns[col]) {
      columns[col] = [];
    }
    columns[col].push(upgrade);
  });

  Object.keys(columns).forEach(col => {
    columns[col].sort((a: any, b: any) => a.x8 - b.x8);
  });

  return columns;
}

// game: "StaminaRegenRate"
export const getStaminaRegenRate = (account: any) => {
  const baseRate = 5;
  const meritocracyBonus = getMeritocracyBonus(account, 17);
  const legendBonus = getLegendTalentBonus(account, 30);
  const shopUpg5 = getSpelunkingBonus(account, 5);
  const bubbleBonus = getBubbleBonus(account, 'FASTER_NRG', false);
  const chapterBonus = getChapterBonus(account, 2, 1);
  const chapterBonus5_2 = getChapterBonus(account, 5, 2);
  const cardBonus = getCardBonusByEffect(account?.cards, 'Stamina_Regen_(Passive)');
  const riftBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.spelunking?.rank, 5);
  const outpostRogBonus = Math.max(1, getOutpostRogBonus(account, 2));

  const value = baseRate * (1 + meritocracyBonus / 100)
    * (1 + legendBonus / 100)
    * outpostRogBonus
    * (1 + getSushiBonus(account, 11) / 100)
    * (1 + (shopUpg5 + bubbleBonus + (chapterBonus + chapterBonus5_2 + (10 * riftBonus + cardBonus))) / 100);

  return {
    value,
    breakdown: createBreakdown('Stamina Regen Rate', notateNumber(value, 'MultiplierInfo'), [
      flat('Base Rate', baseRate),
      productGroup(NUMBERED_GROUP, [
        multiplier('Meritocracy', 1 + meritocracyBonus / 100),
        multiplier('Legend', 1 + legendBonus / 100),
        multiplier('Royal Guardian Outpost', outpostRogBonus),
        multiplier('Sushi Station', 1 + getSushiBonus(account, 11) / 100),
        additiveGroup(NUMBERED_GROUP, [
          percent('Stamina Resurgence', shopUpg5),
          percent(bubbleLineName('FASTER_NRG'), bubbleBonus),
          percent('Chapter: This is gospel', chapterBonus),
          percent('Chapter: Kelp Primeval', chapterBonus5_2),
          percent('Rift', 10 * riftBonus),
          percent('Card', cardBonus)
        ])
      ])
    ])
  }
}

// game: "SpelunkingEfficiency" (customBlock_Spelunk). Brand new to the site this patch - no
// pre-existing formula to amend, so this is a fresh implementation of the game's full formula
// (per-character, like getMiningEff/getAllEff - AllEfficiencies and the RG talent both read off
// whichever character is passed in).
export const getSpelunkingEfficiencyParts = (character: any, characters: any, account: any) => {
  const chapterBonus00 = getChapterBonus(account, 0, 0);
  const chapterBonus10 = getChapterBonus(account, 1, 0);
  // getAllEff assumes a real character (it reaches into character.stats/questCompleted with no
  // guard, e.g. Math.min(0.1 * character?.questCompleted, ...) - NaN when character is null). Every
  // other call site only ever runs inside a per-character loop, so this never surfaced before. This
  // is the first account-level call site, called even with zero characters - 1 (identity) is the
  // correct empty-account value for a multiplier here, matching every other bonus in this formula.
  const allEff = character ? getAllEff(character, characters, account) : 1;
  // RiftSkillBonus(18, 1) - spelunking is skill index 18; bonusIndex 1 is this formula's own tier.
  const riftBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.spelunking?.rank, 1);
  const shopUpg56 = getSpelunkingBonus(account, 56);
  const chapterBonus01 = getChapterBonus(account, 0, 1);
  // getbonus2(1, 237, -1) - Royal Guardian PIT_O'_PAGES, the account's best with the active character's added levels.
  const talentBonus = getHighestTalentAcrossCharacters(characters, "PIT_O'_PAGES", getBestActiveCharacter(characters));
  const stampBonus = getStampsBonusByStat(account, 'spelunkeff', character);
  // CardBonusREAL(98) - traced in the game code: it resolves through CustomMaps.IDforCardBonus to an
  // effect string and aggregates by effect exactly like getCardBonusByEffect does. Exact, not an
  // approximation - the CardLv-indexed "one specific card" gotcha in project memory doesn't apply
  // to CardBonusREAL reads.
  const cardBonus = getCardBonusByEffect(account?.cards, 'Spelunking_Efficiency');
  const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, '7spelunkeff');
  const bubbleBonus = getBubbleBonus(account, 'SPAPUNKIE', false);

  const names = efficiencyGroupNames('spelunking');
  const tree = [
    sumGroup(names.base, [
      flat('Base', 10),
      sumGroup('Chapters', [
        flat(getSpelunkingChapterName(0), chapterBonus00, CHAPTERS_LINK),
        flat(getSpelunkingChapterName(1), chapterBonus10, CHAPTERS_LINK)
      ])
    ]),
    productGroup(names.bonuses, [
      // game: max(1, 1 + (AllEfficiencies - 1) / 20) - a twentieth of the usual all-efficiency bonus
      multiplier('All skill efficiency (1/20th)', Math.max(1, 1 + (allEff - 1) / 20)),
      multiplier('Skill mastery', 1 + (30 * riftBonus) / 100),
      multiplier('Shop upgrade', 1 + shopUpg56 / 100),
      multiplier(`Chapter: ${getSpelunkingChapterName(0)}`, 1 + chapterBonus01 / 100, CHAPTERS_LINK),
      multiplier("Pit O' Pages talent", Math.max(1, talentBonus)),
      additiveGroup(NUMBERED_GROUP, [
        getStampNode(account, { stat: 'spelunkeff' }, stampBonus, character),
        percent('Card', cardBonus),
        percent('Vial', vialBonus),
        percent('Spapunkie bubble', bubbleBonus)
      ])
    ])
  ];
  return { value: evaluateBreakdownNode(tree[0]) * evaluateBreakdownNode(tree[1]), tree };
}

export const getSpelunkingEfficiency = (character: any, characters: any, account: any) =>
  getSpelunkingEfficiencyParts(character, characters, account).value;

// game: "StaminaCostMulti". GenINFO[107][9]/[10] are live per-character combat-actor state, not
// present in the save (same limitation as getPrismaDropChance/getExaltedDropChance); only the
// save-derived Manic Mode term (Spelunk[4][10]) is representable here.
export const getStaminaCostMulti = (account: any) => {
  return 1 + 29 * (account?.spelunking?.manicModeFlag ?? 0);
}

const replacePlaceholders = (description: any, upgradeId: any, mockData: any = {}) => {
  let text = description;

  // Get bonus value for the upgrade
  const bonus = mockData.bonus;

  // Replace { with the bonus value (comma notation)
  text = text.replace(/\{/g, gameFill(mockData.baseBonus, 'Comma'));

  // Replace } with multiplier notation (e.g., "1.5x") and remove # characters
  const multiplier = 1 + bonus / 100;
  const multiplierFormatted = gameFill(multiplier, 'MultiplierInfo');
  text = text.replace(/\}/g, multiplierFormatted);

  // Handle special cases based on upgrade ID
  switch (upgradeId) {
    case 1: // Discovering the POW
    case 10: // Amber from 'Em All
      // ^ = number of discoveries
      const discoveries = mockData.discoveriesCount;
      text = text.replace(/\^/g, gameFill(discoveries || 0, 'Comma', { whole: true }));
      break;

    case 2: // Depthing the POW
    case 9: // Amber from the Depths
      // ^ = total depths reached
      const depths = mockData.totalBestCaveLevels;
      text = text.replace(/\^/g, gameFill(depths || 0, 'Comma', { whole: true }));
      break;

    case 3: // Hauling the POW
      // ^ = digits of biggest haul
      const digits = mockData.biggestHaul;
      text = text.replace(/\^/g, gameFill(digits || 0, 'Comma', { whole: true }));
      break;

    case 8: // Amber on the Brain
      // ^ = total spelunking levels
      const levels = mockData.totalCharactersSpelunkingLevels;
      text = text.replace(/\^/g, gameFill(levels || 0, 'Comma', { whole: true }));
      break;

    case 5: // Stamina Resurgence
      // $ = stamina regen rate (rounded to 1 decimal)
      const regenRate = mockData?.staminaRegenRate;
      if (regenRate != null) {
        text = text.replace(/\$/g, '' + (Math.round(10 * regenRate) / 10));
      }
      break;

    case 6: // Overstim Meter
      // $ = overstim bonus per level (rounded integer)
      const overstimBonus = mockData?.overstimRate;
      if (overstimBonus != null) {
        text = text.replace(/\$/g, '' + Math.round(overstimBonus));
      }
      break;

    case 7: // Amber on the Rocks
      // ~ = drop chance (1 decimal, the scaled bonus: ShopUpgBonus(7, 0)), $ = amber gain (formatted based on value)
      const dropChance = Math.floor(10 * bonus) / 10;
      text = text.replace(/~/g, '' + dropChance);

      const amberGain = mockData?.amberGain;
      if (amberGain != null) {
        if (amberGain > 1e9) {
          text = text.replace(/\$/g, gameFill(amberGain, 'Big'));
        }
        else if (amberGain > 100) {
          text = text.replace(/\$/g, gameFill(amberGain, 'Comma'));
        }
        else {
          text = text.replace(/\$/g, gameFill(amberGain, 'MultiplierInfo'));
        }
      }
      break;

    case 19: // Less Taxes
      // $ = tax percentage (rounded integer)
      const taxRate = mockData?.taxRate;
      if (taxRate != null) {
        text = text.replace(/\$/g, '' + Math.round(taxRate));
      }
      break;

    case 21: // Deep Pockets
      // $ = multiplier at depth 7
      const depthMultiplier = 1 + 7 * mockData.bonus / 100;
      text = text.replace(/\$/g, gameFill(depthMultiplier, 'MultiplierInfo'));
      break;

    case 25: // Duplicate Elixirs
      // $ = number of duplicates (rounded integer, 1 + bonus)
      const duplicates = mockData?.maxElixirDuplicates;
      if (duplicates != null) {
        text = text.replace(/\$/g, '' + Math.round(duplicates));
      }
      break;

    case 27: // Exalted Find
      // $ = drop chance (1 in X, comma notation), # = count found (rounded integer)
      text = text.replace(/\$/g, gameFill(mockData?.exaltedDropChance, 'Comma', { whole: true }));
      text = text.replace(/#/g, '' + Math.round(mockData?.exaltedFragmentFound));
      break;

    case 28: // Prismatic Find
      // $ = drop chance (1 in X, comma notation), # = count found (rounded integer)
      text = text.replace(/\$/g, gameFill(mockData?.prismaDropChance, 'Comma', { whole: true }));
      text = text.replace(/#/g, '' + Math.round(mockData?.prismaFragmentFound));
      break;

    case 40: // Min-Maxed Nova Blasts
      // $ = best tool name (string), # = damage multiplier (raw number)
      const toolName = mockData?.toolName;
      const toolDamage = mockData?.toolDamage;
      if (toolName != null) {
        text = text.replace(/\$/g, toolName);
      }
      if (toolDamage != null) {
        text = text.replace(/#/g, '' + toolDamage);
      }
      break;

    case 54: // Manic POW
    case 55: // Manic Discoveries
    case 56: // Manic Efficiency
      // ^ = Manic Depths reached across all tunnels
      text = text.replace(/\^/g, gameFill(mockData?.sum47 || 0, 'Comma', { whole: true }));
      break;

    case 43: // Grand Discoveries
      // $ = total grand discoveries
      text = text.replace(/\$/g, gameFill(1 / mockData?.grandDiscoveriesChance, 'Comma', { whole: true }));
      break;
    default:
      break;
  }

  // Replace remaining $ with bonus (comma notation)
  text = text.replace(/\$/g, gameFill(bonus || 0, 'Comma'));

  return text;
}

export const isEtherealBonusUnlocked = (account: any) => {
  return account?.spelunking?.loreBosses?.[6]?.defeated;
}

// Every shop upgrade getPower reads: 0 (basePower), then the powerMulti factors.
const POWER_UPGRADE_INDICES = [0, 1, 2, 3, 14, 15, 16, 17, 46, 54];
// Every shop upgrade getAmberGain reads, except two the optimizer deliberately leaves out.
// 67 (Amber Supply Swap) is a tradeoff: 15x amber gain against a 10x worse drop chance
// (getAmberDropChance). The metric here is amber gain alone, so including 67 would score it as
// a flat 15x win and pin it to the top of every recommendation. It stays out until the metric
// accounts for drop chance too.
// 35 (Jobs_All_Done) is "ShopUpgBonus(35) * GenINFO[90]" in the game, where GenINFO[90] counts
// the depths fully cleared in the CURRENT delve - live actor state the save doesn't carry. It
// is always 0 here, so 35 could only ever be recommended as a zero-gain purchase.
const AMBER_GAIN_UPGRADE_INDICES = [6, 7, 8, 9, 10, 20, 21, 41, 44, 51, 60];

// Generic optimization function that works for both power and amber gain
const getOptimizedSpelunkingUpgrades = (character: any, account: any, maxUpgrades: any, options: any, {
  upgradeIndices,
  getCurrentMetric,
  metricFieldName
}: any) => {
  const { onlyAffordable = false, characters = [] } = options;

  if (!account?.spelunking?.upgrades) {
    return [];
  }

  // Get amber denominator to normalize large costs
  const amberDenominator = getAmberDenominator(account);

  // Get account stats needed for bonus calculation (these don't change during simulation)
  const spelunkingData = account.spelunking;
  const totalCharactersSpelunkingLevels = characters?.reduce((res: any, { skillsInfo }: any) => res + (skillsInfo?.spelunking?.level ?? 0), 0) ?? 0;
  const totalBestCaveLevels = spelunkingData?.totalBestCaveLevels ?? 0;
  const discoveriesCount = spelunkingData?.discoveriesCount ?? 0;
  const biggestHaul = spelunkingData?.biggestHaul ?? 0;
  const totalGrandDiscoveries = spelunkingData?.totalGrandDiscoveries ?? 0;
  const sum47 = spelunkingData?.sum47 ?? 0;
  const overstimStack = spelunkingData?.overstimStack ?? 0;

  // Deep clone upgrades to avoid mutating original data
  let simulatedUpgrades = JSON.parse(JSON.stringify(account.spelunking.upgrades));
  let simulatedAmber = account.spelunking.currentAmber || 0;

  // Ensure all upgrades have originalIndex set (use array index as fallback)
  simulatedUpgrades = simulatedUpgrades.map((upgrade: any, index: any) => ({
    ...upgrade,
    originalIndex: upgrade.originalIndex !== undefined ? upgrade.originalIndex : index,
    index: upgrade.index !== undefined ? upgrade.index : index
  }));

  // Helper function to recalculate bonuses for upgrades after level changes
  const recalculateBonuses = (upgrades: any) => {
    // Recalculate baseBonuses based on current levels
    const baseBonuses = upgrades.map((u: any) => (u?.x4 ?? 0) * Math.max(0, u?.level ?? 0));

    // Recalculate bonuses for all upgrades
    return upgrades.map((upgrade: any, index: any) => {
      const baseBonus = baseBonuses[index] ?? 0;
      const bonus = getSpelunkingUpgradeBonus(baseBonuses, upgrades, index, {
        totalCharactersSpelunkingLevels,
        totalBestCaveLevels,
        discoveriesCount,
        biggestHaul,
        totalGrandDiscoveries,
        sum47,
        overstimStack
      }, false);
      return {
        ...upgrade,
        baseBonus,
        bonus
      };
    });
  };

  // Initialize bonuses for starting upgrades
  simulatedUpgrades = recalculateBonuses(simulatedUpgrades);
  let currentMetric = getCurrentMetric(simulatedUpgrades);
  const results = [];

  for (let step = 0; step < maxUpgrades; step++) {
    let bestUpgrade = null;
    let bestEfficiency = -Infinity;
    let bestMetricChange = 0;
    let bestPercentChange = 0;
    let bestCost = 0;

    // Find available upgrades for this metric
    const availableUpgrades = simulatedUpgrades.filter((upgrade: any) => {
      // Get the index - could be originalIndex or index, ensure it's a number
      const upgradeIndex = Number(upgrade.originalIndex !== undefined ? upgrade.originalIndex : upgrade.index);

      // Must be a metric-affecting upgrade
      if (isNaN(upgradeIndex) || !upgradeIndices.includes(upgradeIndex)) {
        return false;
      }

      // Must not be maxed - check both x3 and x4 as max level
      // Also check if level is -1 (not available)
      if (upgrade.level === -1) {
        return false;
      }

      // Check max level - x3 is the max level for spelunking upgrades
      const maxLevel = upgrade.x3;
      if (maxLevel !== undefined && maxLevel !== null && upgrade.level >= maxLevel) {
        return false;
      }

      // If onlyAffordable, check if we can afford it
      if (onlyAffordable) {
        try {
          const cost = getSpelunkingUpgradeCost(account, characters, upgrade) ?? 0;
          if (isNaN(cost) || simulatedAmber < cost) {
            return false;
          }
        } catch (e) {
          console.warn('Error calculating cost for upgrade:', upgrade.name, e);
          return false;
        }
      }

      // Check if upgrade has a valid cost (not undefined)
      if (upgrade.cost === undefined || upgrade.cost === null) {
        return false;
      }
      return true;
    });

    if (availableUpgrades.length === 0) break;

    // Evaluate each available upgrade
    for (const upgrade of availableUpgrades) {
      // Deep clone upgrades for simulation
      const tempUpgrades = JSON.parse(JSON.stringify(simulatedUpgrades));
      const upgradeOriginalIndex = upgrade.originalIndex !== undefined ? upgrade.originalIndex : upgrade.index;
      const upgradeIndex = tempUpgrades.findIndex((u: any) => {
        const uIndex = u.originalIndex !== undefined ? u.originalIndex : u.index;
        return uIndex === upgradeOriginalIndex;
      });

      if (upgradeIndex === -1) continue;

      // Apply upgrade
      tempUpgrades[upgradeIndex] = {
        ...tempUpgrades[upgradeIndex],
        level: tempUpgrades[upgradeIndex].level + 1
      };

      // Calculate new metric value
      const newMetric = getCurrentMetric(tempUpgrades);
      const metricChange = newMetric - currentMetric;
      const percentChange = currentMetric > 0 ? (metricChange / currentMetric) * 100 : 0;

      // Calculate cost
      const cost = getSpelunkingUpgradeCost(account, characters, upgrade);

      // Skip if cost is invalid or metric doesn't increase
      if (!cost || cost <= 0 || isNaN(cost) || !isFinite(cost) || percentChange <= 0) {
        continue;
      }

      // Normalize cost using amber denominator to handle large numbers
      const normalizedCost = cost / amberDenominator;

      // Calculate efficiency (percent change per normalized cost)
      const efficiency = normalizedCost > 0 ? percentChange / normalizedCost : 0;

      // Ensure efficiency is a valid number
      if (!isNaN(efficiency) && isFinite(efficiency)) {
        // Initialize bestEfficiency on first valid upgrade, or compare if we have one
        if (bestUpgrade === null || efficiency > bestEfficiency) {
          bestUpgrade = upgrade;
          bestEfficiency = efficiency;
          bestMetricChange = metricChange;
          bestPercentChange = percentChange;
          bestCost = cost;
        }
      }
    }

    // Check if we found a valid upgrade
    if (bestUpgrade && !isNaN(bestEfficiency) && isFinite(bestEfficiency) && bestEfficiency > -Infinity) {
      // Apply the best upgrade
      const bestUpgradeOriginalIndex = bestUpgrade.originalIndex !== undefined
        ? bestUpgrade.originalIndex
        : bestUpgrade.index;
      const upgradeIndex = simulatedUpgrades.findIndex((u: any) => {
        const uIndex = u.originalIndex !== undefined ? u.originalIndex : u.index;
        return uIndex === bestUpgradeOriginalIndex;
      });
      simulatedUpgrades[upgradeIndex] = {
        ...simulatedUpgrades[upgradeIndex],
        level: simulatedUpgrades[upgradeIndex].level + 1
      };

      // Update amber
      simulatedAmber -= bestCost;

      // Recalculate bonuses after the upgrade
      simulatedUpgrades = recalculateBonuses(simulatedUpgrades);

      // Update current metric
      currentMetric = getCurrentMetric(simulatedUpgrades);

      // Recalculate costs for all upgrades after this purchase
      simulatedUpgrades = simulatedUpgrades.map((upgrade: any) => {
        const cost = getSpelunkingUpgradeCost(account, characters, upgrade);
        return { ...upgrade, cost };
      });

      // Add to results
      const maxLevel = bestUpgrade.x3 !== undefined ? bestUpgrade.x3 : bestUpgrade.x4;
      const result = {
        ...bestUpgrade,
        level: bestUpgrade.level + 1,
        x3: maxLevel, // Ensure x3 is set for display
        cost: bestCost,
        percentChange: bestPercentChange,
        efficiency: bestEfficiency
      };
      result[metricFieldName] = bestMetricChange;
      results.push(result);
    }
    else {
      // No more efficient upgrades available
      break;
    }
  }

  return results;
};

export const getOptimizedSpelunkingPowerUpgrades = (character: any, account: any, maxUpgrades = 100, options: any = {}) => {
  // Calculate current power with properly calculated bonuses
  const getCurrentPower = (upgrades: any) => {
    const baseBonuses = upgrades.map((u: any) => (u?.x4 ?? 0) * Math.max(0, u?.level ?? 0));
    const spelunkingData = account.spelunking;
    const characters = options.characters || [];
    const totalCharactersSpelunkingLevels = characters?.reduce((res: any, { skillsInfo }: any) => res + (skillsInfo?.spelunking?.level ?? 0), 0) ?? 0;
    const totalBestCaveLevels = spelunkingData?.totalBestCaveLevels ?? 0;
    const discoveriesCount = spelunkingData?.discoveriesCount ?? 0;
    const biggestHaul = spelunkingData?.biggestHaul ?? 0;
    const totalGrandDiscoveries = spelunkingData?.totalGrandDiscoveries ?? 0;
    const sum47 = spelunkingData?.sum47 ?? 0;
    const overstimStack = spelunkingData?.overstimStack ?? 0;

    const upgradesWithBonuses = upgrades.map((upgrade: any, index: any) => {
      const baseBonus = baseBonuses[index] ?? 0;
      const bonus = getSpelunkingUpgradeBonus(baseBonuses, upgrades, index, {
        totalCharactersSpelunkingLevels,
        totalBestCaveLevels,
        discoveriesCount,
        biggestHaul,
        totalGrandDiscoveries,
        sum47,
        overstimStack
      }, false);
      return {
        ...upgrade,
        baseBonus,
        bonus
      };
    });

    const tempAccount = {
      ...account,
      spelunking: {
        ...account.spelunking,
        upgrades: upgradesWithBonuses
      }
    };
    return getPower(tempAccount).value;
  };

  return getOptimizedSpelunkingUpgrades(character, account, maxUpgrades, options, {
    upgradeIndices: POWER_UPGRADE_INDICES,
    getCurrentMetric: getCurrentPower,
    metricFieldName: 'powerChange'
  });
}

export const getOptimizedSpelunkingAmberGainUpgrades = (character: any, account: any, maxUpgrades = 100, options: any = {}) => {
  // Helper to recalculate bonuses (needed for amber gain calculation)
  const recalculateBonuses = (upgrades: any) => {
    const baseBonuses = upgrades.map((u: any) => (u?.x4 ?? 0) * Math.max(0, u?.level ?? 0));
    const spelunkingData = account.spelunking;
    const characters = options.characters || [];
    const totalCharactersSpelunkingLevels = characters?.reduce((res: any, { skillsInfo }: any) => res + (skillsInfo?.spelunking?.level ?? 0), 0) ?? 0;
    const totalBestCaveLevels = spelunkingData?.totalBestCaveLevels ?? 0;
    const discoveriesCount = spelunkingData?.discoveriesCount ?? 0;
    const biggestHaul = spelunkingData?.biggestHaul ?? 0;
    const totalGrandDiscoveries = spelunkingData?.totalGrandDiscoveries ?? 0;
    const sum47 = spelunkingData?.sum47 ?? 0;
    const overstimStack = spelunkingData?.overstimStack ?? 0;

    return upgrades.map((upgrade: any, index: any) => {
      const baseBonus = baseBonuses[index] ?? 0;
      const bonus = getSpelunkingUpgradeBonus(baseBonuses, upgrades, index, {
        totalCharactersSpelunkingLevels,
        totalBestCaveLevels,
        discoveriesCount,
        biggestHaul,
        totalGrandDiscoveries,
        sum47,
        overstimStack
      }, false);
      return {
        ...upgrade,
        baseBonus,
        bonus
      };
    });
  };

  // Helper to get updated account with proper upgrades (needed for amber gain calculation)
  const getUpdatedAccount = (upgrades: any) => {
    const upgradesWithBonuses = recalculateBonuses(upgrades);
    return {
      ...account,
      spelunking: {
        ...account.spelunking,
        upgrades: upgradesWithBonuses
      }
    };
  };

  // Calculate current amber gain with properly calculated bonuses
  const getCurrentAmberGain = (upgrades: any) => {
    const updatedAccount = getUpdatedAccount(upgrades);
    const loreBonuses = getLoreBonuses(updatedAccount);
    return getAmberGain(updatedAccount, loreBonuses).value;
  };

  return getOptimizedSpelunkingUpgrades(character, account, maxUpgrades, options, {
    upgradeIndices: AMBER_GAIN_UPGRADE_INDICES,
    getCurrentMetric: getCurrentAmberGain,
    metricFieldName: 'amberGainChange'
  });
}