import { getArcadeBallsToClaim, getWeeklyDungeonBoost } from '@parsers/dungeons';
import { ARCADE_MAX_LEVEL, ARCADE_OMEGA_LEVEL, ARCADE_SUPER_LEVEL, isArcadePlaceholder } from '@parsers/world-2/arcade';
import { getBuildCost } from '@parsers/world-3/construction';
import { getIdleShrines } from '@parsers/world-3/shrines';
import { CAULDRON_INFO, CAULDRONS_MAX_LEVELS, getDecantLevels, LIQUID_INFO, MAX_VIAL_LEVEL, vialCostsArray } from '@parsers/world-2/alchemy';
import {
  calcTimeToNextLevel,
  getChipsAndJewels,
  getHighestOverflowingLadle,
  getTotalMealSpeed,
  maxNumberOfSpiceClicks,
  RIBBON_MAX_RANK,
  RIBBON_SHELF_SLOTS
} from '@parsers/world-4/cooking';
import { cleanUnderscore, getNextCompanionClaim, hoursFromSaveToDailyReset, hoursUntilDailyReset, notateNumber, notateProgress, totalHoursBetweenDates } from '../helpers';
import { isRiftBonusUnlocked } from '@parsers/world-4/rift';
import { isGiftUnclaimed } from '@parsers/dailyGifts';
import { LAYER_BREAKS_PER_DAY } from '@parsers/world-5/caverns/motherlode';
import { getChestsFromSailingTime, getUnspentSailingSeconds } from '@parsers/world-5/sailing';
import { FAMILIAR_EXP_MIN_CLAIM_SECONDS, getFamiliarLevelGains, getPendingFamiliarExp } from '@parsers/world-6/summoning';
import { gameTables, items, liquidsShop, ninjaExtraInfo } from '@website-data';
import {
  getPowerPerCycle,
  getPrinterCoveredMats,
  getRefineryCycleTimes,
  getSaltMatsTimeLeft,
  getSaltsBalance,
  hasMissingMats
} from '@parsers/world-3/refinery';
import { calcTotals } from '@parsers/world-3/printer';
import { atomKey } from '@parsers/world-3/atomCollider';
import {
  addEquippedItems,
  findItemInInventory,
  findQuantityOwned,
  mergeItemsByOwner
} from '@parsers/items';
import { getCachedAllItems } from '@utility/goals/registry/ownedItems';
import { isJadeBonusUnlocked } from '@parsers/world-6/sneaking';
import { BEANSTALK_BREAKPOINTS, getEventShopBonus, getGuaranteedCrystalMobs, getKillroySchedule, getMiniBossesData } from '@parsers/misc';
import { getRequirementAmount } from '@parsers/world-4/lab';
import { getLandRank, getProductDoubler, getRanksTotalBonus } from '@parsers/world-6/farming';
import { isPast } from 'date-fns';
import { getIsland } from '@parsers/world-2/islands';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getResearchGridBonus } from '@parsers/world-7/research';
import { isSuperbitUnlocked } from '@parsers/world-5/gaming';
import { getPetMartGems, getRegistrationNeeds } from '@parsers/world-7/tournament';
import { MINE_CURRENCY_UPGRADE_INDICES } from '@parsers/world-7/minehead';
import { REEF_ICONS } from '@parsers/world-7/coralReef';
import { isHatRackEligible } from '@parsers/world-3/hatRack';
import { isCapeVineEligible } from '@parsers/world-4/capeVine';
import { getGoldCostToMaxLevel, getStampsPerDay } from '@parsers/world-1/stamps';
import { getInventoryClusters, getStatuesReadyToUpgrade } from '@parsers/world-1/statues';
import { getTomeWishPity } from '@parsers/world-4/tome';
import { BOSS_RESPAWN_ALERTS, isMinibossReady } from './bossRespawns';
import { getTesseractBonus } from '@parsers/class-specific/tesseract';
import {
  getArmoryUpgradeBonus,
  getIdleGuards,
  getMissingWorkers,
  getNodeRemaining,
  getRetrainedNodeDrain,
  getSpareWorkers,
  orbletUpgradeKey,
  ROG_BONUS_NAMES
} from '@parsers/class-specific/royalGuardian';
import { getCompassBonus } from '@parsers/class-specific/compass';
import { calcTotalItemOwned } from '@parsers/storage';
import { OPT } from '@parsers/accountOptions';

// The game hard caps Arcanist weapon and ring drops at 100 each per day.
const ARCANIST_DAILY_DROP_CAP = 100;

// Weekly boss difficulty stops at 5 skulls, and trophies only drop on a new weekly best.
const MAX_WEEKLY_BOSS_SKULLS = 5;
// game: claim button gate 0.1 <= getServerVarLoad("GemPM_x")

// useAlerts calls each world's alert function once per checked tracker subgroup with the same
// parsed objects, so the merged lists are cached per (account, characters) pair.
const ownedItemsCache = new WeakMap();
const getCachedOwnedItems = (characters, account) => {
  const cached = ownedItemsCache.get(account);
  if (cached?.characters === characters) return cached.items;
  const equippedItems = addEquippedItems(characters, true);
  const items = mergeItemsByOwner([...(getCachedAllItems(characters, account) || []), ...(equippedItems || [])]);
  ownedItemsCache.set(account, { characters, items });
  return items;
};

export const getOptions = (data) => {
  return Object.entries(data)?.reduce((res, [fieldName, fieldData]) => {
    const fieldOptions = fieldData?.options?.reduce((result, option) => ({
      ...result,
      [option?.name]: option
    }), {})
    return {
      ...res,
      [fieldName]: fieldOptions
    }
  }, {});
}

export const GREENSTACK_ALERT_SHOWN = 5;

// Item goals are stored one per bound, so the >= and <= goals of one item merge back into the tracker's single range check
const getItemGoalAlerts = (itemGoals, ownedItems) => {
  const byItem = new Map();
  for (const goal of itemGoals ?? []) {
    if (!byItem.has(goal.key)) byItem.set(goal.key, { lower: '', upper: '', includeNearly: false, note: '', watch: false });
    const entry = byItem.get(goal.key);
    if (goal.watch) entry.watch = true;
    else if (goal.op === '<=') entry.upper = goal.target;
    else entry.lower = goal.target;
    entry.includeNearly ||= !!goal.nearAlert;
    entry.note ||= goal.note ?? '';
  }
  return [...byItem.entries()].reduce((res, [rawName, { lower, upper, includeNearly, note }]) => {
    const displayName = items?.[rawName]?.displayName;
    if (!displayName) return res;
    const name = cleanUnderscore(displayName);
    const { amount: quantityOwned } = findQuantityOwned(ownedItems, displayName);
    const text = !lower && !upper
      ? `You have ${notateNumber(quantityOwned)} ${name}`
      : checkBound(name, quantityOwned, lower, upper, includeNearly, 5);
    if (!text) return res;
    return [...res, { key: rawName, iconPath: `data/${rawName}`, text, note }];
  }, []);
};

const getGreenstackAlert = (view) => {
  if (!view || view.status !== 'ok' || !view.shortCount) return [];
  const more = view.shortCount - GREENSTACK_ALERT_SHOWN;
  const lines = view.short.slice(0, GREENSTACK_ALERT_SHOWN)
    .map(({ name, value, targetValue }) => `${name} ${notateProgress(value)} / ${notateNumber(targetValue)}`);
  return [{
    key: 'greenstack',
    iconPath: view.short[0]?.icon,
    text: `${view.shortCount} greenstack${view.shortCount === 1 ? '' : 's'} to go`,
    lines: more > 0 ? [...lines, `and ${more} more`] : lines
  }];
};

// game: eventStatus is "On" while EventActive holds this build's event code, until its end time plus EventTimerBypass
// days. The event panel sells plays for gems once a day (OptLacc[326]), only with no plays left (OptLacc[325]).
const canBuyEventPlays = (account) => {
  const { code, endTime, packs } = gameTables?.eventStatus ?? {};
  const serverVars = account?.serverVars;
  if (!code || serverVars?.EventActive !== code) return false;
  if (Date.now() >= endTime + 864e5 * Math.max(0, Number(serverVars?.EventTimerBypass) || 0)) return false;
  const cheapest = Math.min(...(packs ?? []).map(({ gems }) => gems));
  return account?.accountOptions?.[OPT.eventPlays] === 0 && account?.accountOptions?.[OPT.eventPlaysBoughtToday] === 0
    && (account?.currencies?.gems ?? 0) >= cheapest;
};

export const getGeneralAlerts = (account, fields, options, characters, lastUpdated, context = {}) => {
  const { bossesUp } = context ?? {};
  const alerts = {};
  if (fields?.tasks?.checked) {
    const { tasks: tasksOptions } = options?.tasks
    const allTasks = account?.tasksDescriptions?.reduce((acc, tasks, worldIndex) => {
      const ninthTask = tasks?.[8];
      const ninthTaskNotCompleted = ninthTask?.level === 0;
      if (ninthTaskNotCompleted && tasksOptions?.checked && tasksOptions?.props?.value?.[worldIndex + 1]) {
        return [...acc, worldIndex];
      }
      else {
        return acc;
      }
    }, []);
    if (allTasks?.length > 0) {
      alerts.tasks = allTasks;
    }
  }
  if (fields?.materialTracker?.checked) {
    const allMaterials = [
      ...getGreenstackAlert(context?.greenstackView),
      ...getItemGoalAlerts(context?.itemGoals, getCachedAllItems(characters, account))
    ];
    if (allMaterials.length > 0) {
      alerts.materialTracker = allMaterials;
    }
  }
  if (fields?.guild?.checked && account?.accountOptions?.[OPT.guildName]) {
    const { daily, weekly } = options?.guild || {};
    if (daily?.checked) {
      const dailyTasks = account?.guild?.guildTasks?.daily?.filter(({
        requirement,
        progress
      }) => progress < requirement)?.length;
      if (dailyTasks) {
        alerts.guild = { daily: dailyTasks };
      }
    }
    if (weekly?.checked) {
      const weeklyTasks = account?.guild?.guildTasks?.weekly?.filter(({
        requirement,
        progress
      }) => progress < requirement)?.length;
      if (weeklyTasks) {
        alerts.guild = { ...(alerts.guild || {}), weekly: weeklyTasks }
      }
    }
  }
  if (fields?.shops?.checked) {
    const allShops = account?.shopStock?.reduce((res, shop, index) => {
      if ((index === 2 || index === 3) && !account?.finishedWorlds?.World1) {
        return [...res, []];
      }
      else if (index === 4 && !account?.finishedWorlds?.World2) {
        return [...res, []];
      }
      else if (index === 5 && !account?.finishedWorlds?.World3) {
        return [...res, []];
      }
      else if (index === 6 && !account?.finishedWorlds?.World4) {
        return [...res, []];
      }
      else if (index === 7 && !account?.finishedWorlds?.World5) {
        return [...res, []];
      }
      const filtered = options?.shops?.shops?.checked
        ? shop?.filter(({ rawName }) => options?.shops?.shops?.props?.value?.[rawName])
        : [];
      return [...res, filtered];
    }, []);
    const boughtEverything = allShops?.flat()?.length;
    if (boughtEverything > 0) {
      alerts.shops = { items: allShops };
    }
  }
  if (fields?.etc?.checked) {
    const etc = {};
    if (options?.etc?.dungeonTraits?.checked) {
      const dungeonRank = account?.dungeons?.rank;
      const traits = account?.dungeons?.statBoosts?.reduce((res, { section, levelReq, bonuses }) => {
        const noneActive = bonuses?.every(({ isActive }) => !isActive);
        if (dungeonRank > levelReq && noneActive) {
          return [...res, section];
        }
        return res;
      }, []);
      if (traits?.length > 0) {
        etc.dungeonTraits = traits;
      }
    }
    if (options?.etc?.weeklyDungeonBoost?.checked && account?.dungeons?.progress > 0) {
      const boost = getWeeklyDungeonBoost(account);
      // 1x is a normal run: too few passes for the weekly run to be worth anything
      if (boost > 1) {
        etc.weeklyDungeonBoost = boost;
      }
    }
    if (options?.etc?.randomEvents?.checked) {
      const remainingEvents = account?.accountOptions?.[137] === 0;
      if (remainingEvents) {
        etc.randomEvents = remainingEvents;
      }
    }
    if (options?.etc?.dailyGift?.checked && isGiftUnclaimed(account?.dailyGifts, Date.now())) {
      etc.dailyGift = true;
    }
    if (options?.etc?.unopenedGifts?.checked && account?.dailyGifts?.unopened > 0) {
      etc.unopenedGifts = account.dailyGifts.unopened;
    }
    // game: the played flag clears once the cooldown (seconds, counted down offline too) drops below 1
    const sinceSave = lastUpdated ? Math.max(0, (Date.now() - lastUpdated) / 1000) : 0;
    const isMinigameReady = (highscore, played, cooldown) => account?.accountOptions?.[highscore] > 0
      && (account?.accountOptions?.[played] !== 1 || (Number(account?.accountOptions?.[cooldown]) || 0) - sinceSave < 1);
    if (options?.etc?.hoops?.checked && isMinigameReady(OPT.hoopsHighscore, OPT.hoopsPlayed, OPT.hoopsCooldown)) {
      etc.hoops = true;
    }
    if (options?.etc?.darts?.checked && isMinigameReady(OPT.dartsHighscore, OPT.dartsPlayed, OPT.dartsCooldown)) {
      etc.darts = true;
    }
    if (options?.etc?.eventPlays?.checked && canBuyEventPlays(account)) {
      etc.eventPlays = true;
    }
    if (options?.etc?.keys?.checked) {
      const overdue = areKeysOverdue(account);
      if (overdue.length > 0) {
        etc.keys = overdue;
      }
    }
    if (options?.etc?.miniBosses?.checked) {
      const minibosses = getMiniBossesData(account).filter((miniboss) => isMinibossReady(miniboss, options?.etc?.miniBosses?.props?.value));
      if (minibosses.length > 0) {
        etc.miniBosses = minibosses;
      }
    }
    if (options?.etc?.bossRespawns?.checked) {
      // Up/killed state comes from the timers' tracker (useBossRespawns), not the save.
      const enabledBosses = options?.etc?.bossRespawns?.props?.value || {};
      const upBosses = Object.keys(BOSS_RESPAWN_ALERTS).filter((boss) => bossesUp?.[boss] && enabledBosses?.[boss] !== false);
      if (upBosses.length > 0) {
        etc.bossRespawns = upBosses;
      }
    }
    if (options?.etc?.newCharacters?.checked) {
      const numOfCharacters = characters?.length;
      const totalLevels = characters?.reduce((sum, { level }) => sum + level, 0);
      let newCharactersCounter = 0;
      if (numOfCharacters === 5 && totalLevels >= 300) {
        newCharactersCounter++;
      }
      if (numOfCharacters === 6 && totalLevels >= 500) {
        newCharactersCounter++;
      }
      if (numOfCharacters === 7 && totalLevels >= 750) {
        newCharactersCounter++;
      }
      if (numOfCharacters === 8 && totalLevels >= 1100) {
        newCharactersCounter++;
      }
      if (numOfCharacters === 9 && totalLevels >= 1500) {
        newCharactersCounter++;
      }
      if (numOfCharacters === 10 && totalLevels >= 5000) {
        newCharactersCounter++;
      }
      if (newCharactersCounter > 0) {
        etc.newCharacters = newCharactersCounter;
      }
    }
    // Bosses only drop gems once the World 2 merit "World bosses can now drop gems" (Tasks[2][1][4]) is bought.
    if (options?.etc?.gemsFromBosses?.checked && account?.tasks?.[2]?.[1]?.[4] > 0) {
      const availableKills = Math.max(0, (600 - account?.accountOptions?.[195]) / 4);
      if (availableKills) {
        alerts.gemsFromBosses = availableKills;
      }
    }
    if (options?.etc?.familyObols?.checked) {
      const missingObols = account?.obols?.list?.filter(({
        displayName,
        levelReq
      }) => !displayName && account?.accountLevel >= levelReq);
      if (missingObols?.length > 0) {
        etc.familyObols = missingObols?.length;
      }
    }
    if (options?.etc?.freeCompanion?.checked) {
      const nextCompanionClaim = getNextCompanionClaim(account);
      if (isPast(nextCompanionClaim)) {
        etc.freeCompanion = true;
      }
    }
    if (options?.etc?.petMartGems?.checked) {
      const { claimable } = getPetMartGems(account?.tournament?.global?.S ?? 0,
        Number(account?.accountOptions?.[OPT.petMartGemsClaimedDay]) || 0, Number(account?.serverVars?.GemPM_x) || 0);
      if (claimable) {
        etc.petMartGems = true;
      }
    }
    // The Tournament page's notice reads the same check
    const registration = getRegistrationNeeds(account);
    if (options?.etc?.tournamentRegister?.checked && registration.tournament) {
      etc.tournamentRegister = true;
    }
    // game: with Event Shop 46, registering banks 12 hrs into Research[7][3], paid out at the next Research
    // menu open. Compounding Outposting (armory 79) boosts Research EXP (1) or Minehead currency (3), which
    // that payout uses; Construction (0) and Spelunking Stamina (2) get nothing from it.
    const selectedRogIndex = account?.royalGuardian?.outpostStats?.selectedRogIndex;
    if (options?.etc?.tournamentRogBonus?.checked && registration.tournament && getEventShopBonus(account, 46)
      && getArmoryUpgradeBonus(account, 79) > 0 && (selectedRogIndex === 0 || selectedRogIndex === 2)) {
      etc.tournamentRogBonus = ROG_BONUS_NAMES[selectedRogIndex];
    }
    if (options?.etc?.raidRegister?.checked && registration.raid) {
      etc.raidRegister = true;
    }
    if (options?.etc?.glimmerwickCandle?.checked && account?.accountOptions?.[OPT.tomeWishGranted] !== 1) {
      // accountOptions[492] = candle already wished on today; the game clears it on daily reset.
      // 491 = the wish already came true, so the candle is spent for good. Gate on actually owning
      // Quest114 (inventory or storage) so the alert disappears once the event item is gone.
      const ownsCandle = findQuantityOwned(getCachedAllItems(characters, account), 'Glimmerwick_Candle')?.amount > 0;
      if (ownsCandle && account?.accountOptions?.[OPT.tomeWishedToday] !== 1) {
        etc.glimmerwickCandle = getTomeWishPity(account);
      }
    }
    if (options?.etc?.dailyCrystals?.checked) {
      const guaranteedCrystalMobs = getGuaranteedCrystalMobs(account);
      const remainingDailyCrystals = Math.max(0, guaranteedCrystalMobs - (account?.accountOptions?.[OPT.dailyCrystalKills] ?? 0));
      if (remainingDailyCrystals > 0) {
        etc.dailyCrystals = remainingDailyCrystals;
      }
    }
    if (options?.etc?.arcanistDailyDrops?.checked) {
      // Mobs drop at most 100 Arcanist weapons and 100 Arcanist rings a day. accountOptions[396]
      // / [397] count what already dropped today and reset to 0 on daily reset. Each drop type
      // needs its quality upgrade bought (tesseract 5 / 23) before it can drop at all. Each type
      // has its own toggle; a config without one counts as on.
      const enabledDropTypes = options?.etc?.arcanistDailyDrops?.props?.value || {};
      const arcanistDailyDrops = [
        { type: 'weapon', dropped: account?.accountOptions?.[OPT.arcanistWeaponDropsToday] ?? 0, unlocked: getTesseractBonus(account, 5) > 0 },
        { type: 'ring', dropped: account?.accountOptions?.[OPT.arcanistRingDropsToday] ?? 0, unlocked: getTesseractBonus(account, 23) > 0 }
      ].reduce((res, { type, dropped, unlocked }) => {
        const remaining = Math.max(0, ARCANIST_DAILY_DROP_CAP - dropped);
        return unlocked && remaining > 0 && enabledDropTypes?.[type] !== false ? [...res, { type, remaining }] : res;
      }, []);
      if (arcanistDailyDrops.length > 0) {
        etc.arcanistDailyDrops = arcanistDailyDrops;
      }
    }
    if (options?.etc?.topOfTheMornin?.checked && getCompassBonus(account, 9) > 0.1) {
      // accountOptions[365] is the kills left on today's Top of the Mornin' allowance - the daily
      // reset sets it to compass 9 + 71, and every Tempest kill takes one off, past zero.
      const remainingKills = Math.max(0, account?.accountOptions?.[OPT.topOfTheMorninKillsLeft] ?? 0);
      if (remainingKills > 0) {
        etc.topOfTheMornin = remainingKills;
      }
    }
    if (Object.keys(etc).length > 0) {
      alerts.etc = etc;
    }
  }
  return alerts;
};

// Stamps whose remaining levels can be bought with coins right now, without spending
// more than `threshold` percent of the account's total coins. Cheapest first, so the
// returned set is one you can actually buy in a single sitting.
const getAffordableStampLevels = (account, threshold) => {
  const totalMoney = account?.currencies?.rawMoney ?? 0;
  // The config stores the raw input value, so it can arrive as a string, empty or out of range.
  const percent = Math.min(100, Math.max(1, Number(threshold) || 25));
  const budget = totalMoney * (percent / 100);
  if (budget <= 0) return null;

  const candidates = Object.values(account?.stamps || {})
    .flat()
    .filter(({ level, maxLevel }) => level > 0 && level < maxLevel)
    .map((stamp) => ({ ...stamp, goldCostToMax: getGoldCostToMaxLevel(stamp, account) }))
    .filter(({ goldCostToMax }) => goldCostToMax > 0 && goldCostToMax <= budget)
    .sort((a, b) => a.goldCostToMax - b.goldCostToMax);

  let totalCost = 0;
  const affordable = [];
  for (const stamp of candidates) {
    if (totalCost + stamp.goldCostToMax > budget) break;
    totalCost += stamp.goldCostToMax;
    affordable.push(stamp);
  }
  if (affordable.length === 0) return null;

  return {
    count: affordable.length,
    names: affordable.map(({ displayName, name, rawName }) => displayName || name || rawName),
    totalCost,
    percentOfMoney: Math.ceil((totalCost / totalMoney) * 100),
    stampsPerDay: getStampsPerDay(account)?.value ?? 0
  };
}

export const getWorld1Alerts = (account, fields, options, characters) => {
  const alerts = {};
  if (fields?.statues?.checked && options?.statues?.readyToUpgrade?.checked) {
    const ready = getStatuesReadyToUpgrade(account, getCachedAllItems(characters, account));
    if (ready.length > 0) {
      alerts.statues = { readyToUpgrade: ready };
    }
  }
  if (fields?.stamps?.checked) {
    const stamps = {};
    if (options?.stamps?.gildedStamps?.checked && isRiftBonusUnlocked(account?.rift, 'Stamp_Mastery')) {
      if (account?.accountOptions?.[OPT.gildedStamps] > 0 && (options?.stamps?.showGildedWhenNoAtomDiscount?.checked
        ? account?.atoms?.stampReducer <= 0
        : true)) {
        stamps.gildedStamps = account?.accountOptions?.[OPT.gildedStamps];
      }
    }
    if (options?.stamps?.affordableStampLevels?.checked) {
      const affordable = getAffordableStampLevels(account, options?.stamps?.affordableStampLevels?.props?.value);
      if (affordable) {
        stamps.affordableStampLevels = affordable;
      }
    }
    if (options?.stamps?.exaltedStamps?.checked && account?.compass?.remainingExaltedStamps > 0) {
      stamps.exaltedStamps = account?.compass?.remainingExaltedStamps;
    }
    if (Object.keys(stamps).length > 0) {
      alerts.stamps = stamps;
    }
  }
  if (fields?.owl?.checked && account?.accountOptions?.[OPT.owlFeathers] > 0) {
    const owl = {};
    const { feathers, upgrades } = account?.owl;
    const featherRestart = upgrades?.[4];
    const megaFeatherRestart = upgrades?.[8];
    const featherRestartAvailable = featherRestart?.unlocked && feathers >= featherRestart?.cost;
    const megaFeatherRestartAvailable = megaFeatherRestart?.unlocked && feathers >= megaFeatherRestart?.cost;
    if (options?.owl?.featherRestart?.checked && featherRestartAvailable) {
      owl.featherRestart = true;
    }
    if (options?.owl?.megaFeatherRestart?.checked && megaFeatherRestartAvailable) {
      owl.megaFeatherRestart = true;
    }
    if (Object.keys(owl).length > 0) {
      alerts.owl = owl;
    }
  }
  const emptyOres = account?.forge?.list?.filter(({ ore }) => !ore?.name);
  if (fields?.forge?.checked) {
    const forge = {};
    if (options?.forge?.emptySlots?.checked && emptyOres?.length) {
      forge.emptySlots = emptyOres?.length;
    }
    if (Object.keys(forge).length > 0) {
      alerts.forge = forge;
    }
  }
  if (fields?.oreMunchers?.checked && options?.oreMunchers?.affordableUpgrades?.checked) {
    const affordableUpgrades = (account?.oreMunchers?.munchers ?? []).flatMap(({ name: muncher, upgrades }) => upgrades
      .filter(({ affordable, hasBonus, name }) => affordable && hasBonus && options?.oreMunchers?.upgrades?.props?.value?.[name] !== false)
      .map(({ name, ore, level }) => ({ muncher, name, ore, level })));
    if (affordableUpgrades.length > 0) alerts.oreMunchers = { affordableUpgrades };
  }
  if (fields?.resourceFund?.checked && options?.resourceFund?.affordableUpgrades?.checked) {
    const affordableUpgrades = (account?.resourceFund?.tabs ?? []).flatMap(({ name: tab, upgrades }) => upgrades
      .filter(({ affordable }) => affordable).map(({ name, rawName }) => ({ tab, name, rawName })));
    if (affordableUpgrades.length > 0) alerts.resourceFund = { affordableUpgrades };
  }
  return alerts;
};
export const getCrystalIslandAlertTitle = ({ unclaimedDays, maxDays, mobsWaiting } = {}) => {
  if (unclaimedDays >= maxDays) {
    return `Crystal Island is capped: visit it, extra days are lost (only ${mobsWaiting} mobs spawn at the cap)`;
  }
  const capNote = unclaimedDays === maxDays - 1 ? 'it caps tomorrow' : `${unclaimedDays}/${maxDays} days`;
  return `Visit Crystal Island: ${mobsWaiting} giant crystal mobs waiting, ${capNote}`;
}

export const getWorld2Alerts = (account, fields, options, characters) => {
  const alerts = {};
  if (!account?.finishedWorlds?.World1) return alerts;
  if (fields?.alchemy?.checked) {
    const alchemy = {};
    if (options?.alchemy?.bargainTag?.checked) {
      const { x1, x2, index } = liquidsShop?.find(({ name }) => name === 'BARGAIN_TAG') || {};
      const math = Math.round(x1 * Math.pow(x2, account?.alchemy?.multiplierArray?.[index]));
      if (math === 1) {
        alchemy.bargainTag = math === 1;
      }
    }
    if (options?.alchemy?.gems?.checked) {
      const { x1, x2, index } = liquidsShop?.find(({ name }) => name === 'A_PAIR_OF_GEMS') || {};
      const math = Math.round(x1 * Math.pow(x2, account?.alchemy?.multiplierArray?.[index]));
      if (math === 5) {
        alchemy.gems = math === 5;
      }
    }
    if (options?.alchemy?.liquids?.checked) {
      const liquidsProgress = account?.alchemy?.liquids;
      const percentage = options?.alchemy?.liquids?.props?.value / 100;
      const liquids = account?.alchemy?.liquidCauldrons?.map((maxLiquid, index) => ({
        current: liquidsProgress?.[index],
        max: maxLiquid,
        index
      })).filter(({ current, max }) => max && current >= max * percentage - 5);
      if (liquids.length > 0) {
        alchemy.liquids = liquids
      }
    }
    if (options?.alchemy?.liquidUpgrades?.checked) {
      const threshold = Math.max(1, Number(options?.alchemy?.liquidUpgrades?.props?.value) || 1);
      const liquidUpgrades = account?.alchemy?.liquidCauldrons?.map(({ decantCap, decantRate }, index) => {
        const liquid = Number(account?.alchemy?.liquids?.[index]) || 0;
        return {
          index,
          name: LIQUID_INFO[index]?.displayName,
          cap: getDecantLevels(decantCap, liquid),
          rate: getDecantLevels(decantRate, liquid)
        };
      })?.filter(({ cap, rate }) => Math.max(cap, rate) >= threshold);
      if (liquidUpgrades?.length > 0) {
        alchemy.liquidUpgrades = liquidUpgrades;
      }
    }
    if (options?.alchemy?.sigils?.checked) {
      const sigils = account?.alchemy?.p2w?.sigils?.filter(({ characters, progress, nextCost }) =>
        characters?.length > 0 && nextCost != null && progress >= nextCost);
      if (sigils.length > 0) {
        alchemy.sigils = sigils;
      }
    }
    if (options?.alchemy?.vials?.checked) {
      const { subtractGreenStacks } = options?.alchemy || {};
      const vials = account?.alchemy?.vials?.filter(({ level, itemReq }) => {
        if (level <= 0 || level >= MAX_VIAL_LEVEL) return false;
        const cost = vialCostsArray?.[level];
        let storageQuantity = account?.storage?.list?.find(({ name }) => name === itemReq?.[0]?.name)?.amount || 0;
        if (subtractGreenStacks?.checked) {
          storageQuantity -= 1e7;
        }
        const liquidIndex = parseInt(itemReq?.[1]?.name.split('\d')?.[1] || 0);
        const liquidQuantity = account?.alchemy?.liquids?.[liquidIndex - 1];
        const liquidCost = 3 * level;
        return storageQuantity > cost && liquidQuantity > liquidCost;
      });
      if (vials.length > 0) {
        alchemy.vials = vials;
      }
    }
    if (options?.alchemy?.vialsAttempts?.checked) {
      const { current } = account?.alchemy?.p2w?.vialsAttempts;
      const totalItems = getCachedAllItems(characters, account);
      const lockedVials = account?.alchemy?.vials?.filter(({ level }) => level === 0);
      const hasItems = lockedVials.filter(({ itemReq }) => {
        const item = itemReq?.[0]?.name;
        const hasItems = findItemInInventory(totalItems, item);
        return Object.keys(hasItems).length > 0;
      });
      if (current > 0 && hasItems.length > 0) {
        alchemy.vialsAttempts = current > 0;
      }
    }
    if (options?.alchemy?.p2wUpgrades?.checked) {
      // Same measure the stamps alert uses - coins move freely between characters through the bank,
      // so affordability is an account-wide question, not a per-character one.
      const totalMoney = account?.currencies?.rawMoney ?? 0;
      const getAffordableUpgrades = (list, upgrades, type, names) => list?.map((entry, index) => ({
        type,
        index,
        name: names?.[index]?.displayName,
        upgrades: upgrades?.filter(({ key, maxLevel }) => entry?.[key]?.level < maxLevel
          && entry?.[key]?.cost <= totalMoney)
          ?.map(({ key, label, maxLevel }) => ({
            label,
            level: entry?.[key]?.level,
            maxLevel,
            cost: entry?.[key]?.cost
          }))
      }))?.filter(({ upgrades }) => upgrades?.length > 0) ?? [];
      const p2wUpgrades = [
        ...getAffordableUpgrades(account?.alchemy?.p2w?.cauldrons, [
          { key: 'speed', label: 'Speed', maxLevel: CAULDRONS_MAX_LEVELS.cauldronsSpeed },
          { key: 'newBubble', label: 'New Bubble', maxLevel: CAULDRONS_MAX_LEVELS.cauldronsNewBubble },
          { key: 'boostReq', label: 'Boost Req', maxLevel: CAULDRONS_MAX_LEVELS.cauldronsBoostReq }
        ], 'cauldron', CAULDRON_INFO),
        ...getAffordableUpgrades(account?.alchemy?.p2w?.liquids, [
          { key: 'regen', label: 'Regen', maxLevel: CAULDRONS_MAX_LEVELS.liquidsRegen },
          { key: 'capacity', label: 'Capacity', maxLevel: CAULDRONS_MAX_LEVELS.liquidsCapacity }
        ], 'liquid', LIQUID_INFO)
      ];
      if (p2wUpgrades.length > 0) {
        alchemy.p2wUpgrades = p2wUpgrades;
      }
    }
    if (options?.alchemy?.alternateParticles?.checked) {
      if (account?.accountOptions?.[OPT.alternateParticles] > 0) {
        alchemy.alternateParticles = account?.accountOptions?.[OPT.alternateParticles];
      }
    }
    if (Object.keys(alchemy).length > 0) {
      alerts.alchemy = alchemy;
    }
  }
  if (fields?.islands?.checked) {
    const islands = {};
    if (options?.islands?.unclaimedDays?.checked && account?.islands?.numberOfDaysAfk >= options?.islands?.unclaimedDays?.props?.value) {
      islands.unclaimedDays = account?.islands?.numberOfDaysAfk;
    }
    if (options?.islands?.shimmerIsland?.checked && account?.accountOptions?.[OPT.shimmerTrialClaimedToday] === 0) {
      islands.shimmerIsland = getIsland(account, 'Shimmer')?.currentTrial ?? true;
    }
    const trashIsland = getIsland(account, 'Trash');
    if (options?.islands?.garbageUpgrade?.checked && trashIsland?.trash >= trashIsland?.shop?.[4]?.cost) {
      islands.garbageUpgrade = true;
    }
    if (options?.islands?.collectibleGarbage?.checked && account?.islands?.trashPerDaysAfk >= options?.islands?.collectibleGarbage?.props?.value) {
      islands.collectibleGarbage = account?.islands?.trashPerDaysAfk;
    }
    const crystalIsland = getIsland(account, 'Crystal');
    if (options?.islands?.crystalIsland?.checked && crystalIsland?.unlocked
      && crystalIsland?.unclaimedDays >= options?.islands?.crystalIsland?.props?.value) {
      islands.crystalIsland = crystalIsland;
    }
    if (Object.keys(islands).length > 0) {
      alerts.islands = islands;
    }
  }
  if (fields?.postOffice?.checked) {
    const { showAlertOnlyWhen0Shields, postOffice: postOfficeOption, dailyShipments } = options?.postOffice;
    const postOffice = {};
    if (postOfficeOption?.checked) {
      const shipments = account?.postOfficeShipments?.filter(({ streak }, index) => {
        return postOfficeOption?.props?.value?.[index + 1] && streak <= 0
      });
      if (shipments.length > 0) {
        postOffice.shipments = shipments;
      }
    }
    if (dailyShipments?.checked) {
      const uncompletedDailyShipments = account?.postOfficeShipments?.filter(({ shield, completedAnOrder }, index) => {
        return (showAlertOnlyWhen0Shields?.checked
          ? shield === 0
          : true) && dailyShipments?.props?.value?.[index + 1] && !completedAnOrder
      });
      if (uncompletedDailyShipments?.length > 0) {
        postOffice.dailyShipments = uncompletedDailyShipments;
      }
    }
    if (Object.keys(postOffice).length > 0) {
      alerts.postOffice = postOffice;
    }
  }
  if (fields?.arcade?.checked) {
    const arcade = {};
    if (options?.arcade?.balls?.checked) {
      const ballsToClaim = getArcadeBallsToClaim(account, account?.timeAway?.GlobalTime - account?.timeAway?.Arcade);
      // Read from the finished account: the arcade parser runs before the stamp multipliers land
      const maxBalls = getArcadeBallsToClaim(account);
      const percent = 5 * maxBalls / 100;
      const balls = ballsToClaim >= maxBalls - percent;
      if (balls) {
        arcade.balls = balls;
      }
    }
    if (options?.arcade?.unmaxedRotation?.checked) {
      // Arcade upgrades cap at level 100 (gold balls); 101 = Super (Cosmic balls), 102 = Omega (Omega balls, 2.3.540).
      const cap = options?.arcade?.includeOmega?.checked ? ARCADE_OMEGA_LEVEL
        : options?.arcade?.includeSuper?.checked ? ARCADE_SUPER_LEVEL : ARCADE_MAX_LEVEL;
      const unmaxed = account?.arcade?.shop?.filter((upgrade) => upgrade?.active && !isArcadePlaceholder(upgrade)
        && (upgrade?.level ?? 0) < cap);
      if (unmaxed?.length > 0) {
        arcade.unmaxedRotation = unmaxed;
      }
    }
    if (Object.keys(arcade).length > 0) {
      alerts.arcade = arcade;
    }
  }
  if (fields?.weeklyBosses?.checked) {
    const weeklyBosses = {};
    // 190 is the daily "reset the raid" flag, it goes back to 0 every daily reset.
    if (options?.weeklyBosses?.daily?.checked && account?.accountOptions?.[OPT.weeklyBossDailyResetUsed] === 0) {
      weeklyBosses.daily = true;
    }
    // 189 is the highest skull tier beaten this week and it caps at 5, no more trophies once it's there.
    if (options?.weeklyBosses?.trophy?.checked) {
      const bestSkulls = account?.accountOptions?.[OPT.weeklyBossBestSkulls] ?? 0;
      if (bestSkulls < MAX_WEEKLY_BOSS_SKULLS) {
        weeklyBosses.trophy = { bestSkulls, maxSkulls: MAX_WEEKLY_BOSS_SKULLS };
      }
    }
    if (Object.keys(weeklyBosses).length > 0) {
      alerts.weeklyBosses = weeklyBosses;
    }
  }
  if (fields?.killRoy?.checked) {
    const killroy = {};
    if (options?.killRoy?.general?.checked && (account?.accountOptions?.[OPT.killroyDone] === 0 || (account?.accountOptions?.[OPT.killroyDone] < (account?.killroy?.rooms === 3
      ? 321
      : 21) && account?.finishedWorlds?.World3))) {
      killroy.general = true;
    }
    if (options?.killRoy?.underHundredKills?.checked) {
      const schedule = getKillroySchedule(account, characters, account?.serverVars)?.[0];
      const under100 = schedule?.monsters?.filter((m) => {
        const info = account?.killroy?.list?.find((x) => x?.name === m?.Name);
        const kills = info?.killRoyKills ?? 0;
        return kills < 100;
      });
      if (under100?.length > 0) {
        killroy.underHundredKills = under100;
      }
    }
    if (options?.killRoy?.skulls?.checked) {
      const skulls = account?.accountOptions?.[OPT.killroySkulls];
      if (skulls > 0) {
        killroy.skulls = skulls;
      }
    }

    if (Object.keys(killroy).length > 0) {
      alerts.killRoy = killroy;
    }
  }

  if (fields?.kangaroo?.checked && account?.kangaroo?.totalFish > 0) {
    const kangaroo = {};
    if (options?.kangaroo?.shinyThreshold?.checked && account?.kangaroo?.shinyProgress > options?.kangaroo?.shinyThreshold?.props?.value) {
      kangaroo.shinyThreshold = options?.kangaroo?.shinyThreshold?.props?.value;
    }
    const fisherooReset = account?.kangaroo?.upgrades?.find(({
      unlocked,
      name
    }) => name === 'Fisheroo_Reset' && unlocked);
    // `totalFish` counts the fish banked since the last Poppy visit; the raw counter only moves
    // when the player opens the Poppy menu in game, so it under-reports for days at a time.
    // With the respec option, the cost after Poppy's free respec into the discount spirals (null when it saves nothing)
    const affordable = (upgrade) => {
      if (account?.kangaroo?.totalFish >= upgrade?.cost) return 'now';
      const respecCost = options?.kangaroo?.respecCost?.checked ? upgrade?.respecCost : null;
      return respecCost != null && account?.kangaroo?.totalFish >= respecCost ? 'respec' : null;
    };
    if (options?.kangaroo?.fisherooReset?.checked && fisherooReset && affordable(fisherooReset)) {
      kangaroo.fisherooReset = affordable(fisherooReset);
    }
    const greatestCatch = account?.kangaroo?.upgrades?.find(({
      unlocked,
      name
    }) => name === 'Greatest_Catch' && unlocked);
    if (options?.kangaroo?.greatestCatch?.checked && greatestCatch && affordable(greatestCatch)) {
      kangaroo.greatestCatch = affordable(greatestCatch);
    }
    if (Object.keys(kangaroo).length > 0) {
      alerts.kangaroo = kangaroo;
    }
  }
  return alerts;
};
export const getWorld3Alerts = (account, fields, options, characters) => {
  const alerts = {};
  if (!account?.finishedWorlds?.World2) return alerts;
  if (fields?.deathNote?.checked && options?.deathNote?.celestialSkull?.checked && account?.celestialSkulls?.ready) {
    alerts.deathNote = { celestialSkull: account.celestialSkulls.target };
  }
  if (fields?.printer?.checked) {
    const printer = {};
    const {
      includeResource,
      showAlertWhenFull
    } = options?.printer || {};
    const totals = calcTotals(account, showAlertWhenFull);
    const exclusions = [
      'atom',
      ...Object.keys(includeResource?.props?.value).filter(key => !includeResource?.props?.value[key])
    ].toSimpleObject();
    const atoms = Object.entries(totals || {}).filter(([itemName, { atoms }]) => !exclusions?.[itemName] && atoms).map(([name, data]) => ({
      name: items?.[name]?.displayName,
      rawName: name,
      ...data
    }));
    if (includeResource?.checked && atoms.length > 0) {
      printer.atoms = atoms;
    }
    if (Object.keys(printer).length > 0) {
      alerts.printer = printer;
    }
  }
  if (fields?.construction?.checked) {
    const construction = {};
    const {
      materials,
      matsThreshold,
      rankUp,
      flags,
      buildings,
      saltBalance,
      saltBalanceDirection,
      idleShrines
    } = options?.construction || {};
    if (idleShrines?.checked) {
      const shrines = getIdleShrines(account, characters);
      if (shrines.length > 0) {
        construction.idleShrines = shrines;
      }
    }
    if (flags?.checked) {
      const flags = account?.construction?.board?.filter(({
        flagPlaced,
        currentAmount,
        requiredAmount
      }) => flagPlaced && currentAmount === requiredAmount);
      if (flags.length > 0) {
        construction.flags = flags
      }
    }
    if (buildings?.checked) {
      const buildings = account?.towers?.data?.filter((tower) => {
        const cost = getBuildCost(account?.towers, tower?.level, tower?.bonusInc, tower?.index);
        return tower?.progress >= cost;
      });
      if (buildings.length > 0) {
        construction.buildings = buildings
      }
    }
    // The cycle-bonus stack (stamps, shiny pets, vials, highest-talent walk) is the expensive part,
    // so one evaluation computes it once for both the materials and salt balance alerts.
    const refineryCycleTimes = materials?.checked || saltBalance?.checked
      ? getRefineryCycleTimes(account, characters)
      : null;
    if (materials?.checked) {
      const enabled = materials?.props?.value || {};
      // Warn before a salt stalls as well as after: `matsThreshold` is how many hours of lead time
      // to alert on, and 0 keeps the original behaviour of alerting only once materials are gone.
      const thresholdHours = matsThreshold?.checked ? matsThreshold?.props?.value ?? 0 : 0;
      const timeLeftBySalt = getSaltMatsTimeLeft(account, characters, refineryCycleTimes)
        .reduce((res, entry) => ({ ...res, [entry?.rawName]: entry }), {});
      const printerCovered = getPrinterCoveredMats(account, characters, refineryCycleTimes);
      const mats = account?.refinery?.salts?.reduce((res, { rank, cost, rawName }, saltIndex) => {
        if (!enabled[rawName]) return res;
        const previousSaltIndex = saltIndex > 0 ? saltIndex - 1 : null;
        const previousSalt = account?.refinery?.salts?.[previousSaltIndex];
        // A material the printer out-prints only runs dry between printer collects, so it never alerts.
        const missingMats = hasMissingMats(saltIndex, rank, cost, account)
          .filter(({ rawName: matName }) => !printerCovered?.[rawName]?.includes(matName));
        const previousSaltMissingMats = hasMissingMats(previousSaltIndex, previousSalt?.rank, previousSalt?.cost, account);
        const timeLeft = timeLeftBySalt?.[rawName];
        // Materials that aren't gone yet but will be within the lead time. Both lists feed the same
        // alert, so a salt running dry in an hour reads the same as one already stalled.
        const runningOut = (timeLeft?.mats || []).filter(({ hoursLeft }) => hoursLeft <= thresholdHours);
        const depletingMats = [
          ...missingMats,
          // Merge the salt's own cost row in so both lists ship the same shape (name, quantity, ...).
          ...runningOut
            .filter(({ rawName: matName }) => !missingMats?.some((mat) => mat?.rawName === matName))
            .map((mat) => ({ ...cost?.find(({ rawName: matName }) => matName === mat?.rawName), ...mat }))
        ];
        if (depletingMats?.length === 1 && depletingMats?.[0]?.rawName?.includes('Refinery')
          && previousSalt?.autoRefinePercentage > 0
          || previousSalt?.active && previousSaltMissingMats?.length > 0) {
          return res;
        }
        if (depletingMats?.length > 0) {
          res = [...res, {
            rawName,
            missingMats: depletingMats,
            hoursLeft: missingMats?.length > 0 ? 0 : timeLeft?.hoursLeft
          }]
        }
        return res;
      }, []);
      if (mats.length > 0) {
        construction.materials = mats;
      }
    }
    if (rankUp?.checked) {
      const enabled = rankUp?.props?.value || {};
      const rUp = account?.refinery?.salts?.filter(({ refined, powerCap, rank, rawName }) => {
        if (!enabled[rawName]) return false;
        const powerPerCycle = getPowerPerCycle(rank, account) - 1;
        return refined >= powerCap - powerPerCycle;
      });
      if (rUp.length > 0) {
        construction.rankUp = rUp;
      }
    }
    if (saltBalance?.checked) {
      const overRanked = [];
      const roomToRank = [];
      // Both sides of one comparison - a salt is either at/past the rank its predecessor can fuel
      // or below it, never both - so the salt picker is shared and only the side is chosen here.
      const directions = saltBalanceDirection?.checked ? saltBalanceDirection?.props?.value : null;
      getSaltsBalance(account, characters, refineryCycleTimes).forEach(({
        index,
        rawName,
        saltName,
        rank,
        maxSafeRank,
        unlocked,
        active,
        autoRefinePercentage,
        outputMaxed,
        limitedBy
      }) => {
        // Without a salt or printer feeding it there is no limit to hit, and a salt on auto refine
        // never banks power to rank up with.
        if (!limitedBy || !unlocked || !active || autoRefinePercentage > 0) return;
        // A feeder turned off already drains this salt's stock, so neither "room to rank" nor
        // "would cause a deficit" holds until it is back on.
        if (!limitedBy.isPrinter && !limitedBy.active) return;
        if (!saltBalance?.props?.value?.[rawName]) return;
        const previousSaltName = limitedBy?.name;
        if (rank < maxSafeRank) {
          if (directions?.['Below its limit']) {
            roomToRank.push({ rawName, saltName, maxSafeRank });
          }
        } else if (!outputMaxed && directions?.['At or past its limit']) {
          overRanked.push({ rawName, saltName, previousSaltName, maxSafeRank, isDeficit: rank > maxSafeRank });
        }
      });
      if (overRanked.length > 0) {
        construction.saltDeficit = overRanked;
      }
      if (roomToRank.length > 0) {
        construction.saltRankUpRoom = roomToRank;
      }
    }
    if (Object.keys(construction).length > 0) {
      alerts.construction = construction;
    }
  }
  if (fields?.equinox?.checked) {
    const equinox = account?.equinox;
    const foodLustUpgrade = equinox?.upgrades[9];
    const { bar, challenges, foodLust } = options?.equinox;
    const equinoxAlerts = {};

    if (bar?.checked) {
      const isFull = equinox?.currentCharge >= equinox?.chargeRequired && equinox?.upgrades.filter(upgrade => upgrade.unlocked).some(upgrade => upgrade.lvl < upgrade.maxLvl);
      if (isFull) {
        equinoxAlerts.bar = isFull;
      }
    }
    if (challenges?.checked) {
      const hasChallenges = equinox?.challenges.filter(challenge => challenge.active && !challenge.locked && challenge.current >= challenge.goal)?.length;
      if (hasChallenges > 0) {
        equinoxAlerts.challenges = hasChallenges;
      }
    }
    ``
    if (foodLust?.checked) {
      // The threshold is clamped to the upgrade's level, so the max value means "only when maxed"
      // no matter how many stacks that account can actually hold.
      const threshold = Math.min(foodLust?.props?.value ?? foodLustUpgrade?.lvl, foodLustUpgrade?.lvl);
      const hasFoodLust = foodLustUpgrade?.lvl > 0 && foodLustUpgrade?.bonus >= threshold;
      if (hasFoodLust) {
        equinoxAlerts.foodLust = hasFoodLust;
        equinoxAlerts.foodLustStacks = foodLustUpgrade?.bonus;
        equinoxAlerts.foodLustMaxed = foodLustUpgrade?.bonus >= foodLustUpgrade?.lvl;
      }
    }
    if (Object.keys(equinoxAlerts).length > 0) {
      alerts.equinox = equinoxAlerts;
    }
  }
  if (fields?.atomCollider?.checked) {
    const atomCollider = {};
    const { stampReducer: stampReducerOption, upgradeable: upgradeableOption } = options?.atomCollider || {};
    const stampReducerValue = stampReducerOption?.props?.value;
    if (stampReducerOption?.checked && account?.atoms?.stampReducer >= stampReducerValue) {
      atomCollider.stampReducer = true;
      atomCollider.stampReducerValue = stampReducerValue;
    }
    if (upgradeableOption?.checked) {
      const selected = upgradeableOption?.props?.value;
      const particles = account?.atoms?.particles ?? 0;
      // game: the panel's upgrade arrow, Divinity[39] >= AtomCost && level < AtomMaxLevel
      const upgradeable = (account?.atoms?.atoms ?? [])
        .filter(({ name, locked, level, maxLevel, cost }) => selected?.[atomKey(name)] && !locked && level < maxLevel && particles >= cost);
      if (upgradeable.length > 0) {
        atomCollider.upgradeable = {
          particles,
          atoms: upgradeable.map(({ name, rawName, level, cost }) => ({ name, rawName, level, cost }))
        };
      }
    }
    if (Object.keys(atomCollider).length > 0) {
      alerts.atomCollider = atomCollider;
    }
  }
  if (fields?.library?.checked) {
    const library = {};
    const { books } = options?.library || {};
    if (books?.checked && account?.libraryTimes?.bookCount >= books?.props?.value) {
      library.books = account?.libraryTimes?.bookCount;
    }
    if (Object.keys(library).length > 0) {
      alerts.library = library;
    }
  }
  if (fields?.traps?.checked) {
    const traps = {};
    const { trapsOverdue } = options?.traps || {};
    const isTrapOverdue = account?.traps?.flat().filter((slot) => isPast(slot?.timeLeft)).length;
    if (trapsOverdue?.checked && isTrapOverdue) {
      traps.overdue = isTrapOverdue;
    }
    if (Object.keys(traps).length > 0) {
      alerts.traps = traps;
    }
  }
  if (fields?.hatRack?.checked) {
    const hatRack = {};
    if (options?.hatRack?.hatsMissing?.checked) {
      const totalOwnedItems = getCachedOwnedItems(characters, account);
      const hatsUsed = account?.hatRack?.hatsUsed || [];
      const hatsUsedRawNames = new Set(
        hatsUsed
          .filter(hat => hat?.rawName)
          .map(hat => hat.rawName)
      );
      const ownedHats = totalOwnedItems?.filter(isHatRackEligible);
      const missingHats = ownedHats?.filter(({ rawName }) =>
        rawName && !hatsUsedRawNames.has(rawName)
      );
      if (missingHats?.length > 0) {
        hatRack.missingHats = missingHats.map(({ displayName, name, owner, rawName }) => ({
          itemName: displayName || name,
          owner: owner,
          rawName: rawName
        }));
      }
    }
    if (Object.keys(hatRack).length > 0) {
      alerts.hatRack = hatRack;
    }
  }
  if (fields?.worship?.checked && options?.worship?.dailyAllQuick?.checked) {
    // game: "ResearchStuff:MSA_BonusRewards" (research square K4, All Quick All Done)
    const bonus = getResearchGridBonus(account, 170, 0);
    if (bonus >= 1 && account?.accountOptions?.[OPT.msaAllQuickUsedToday] !== 1) {
      alerts.worship = { dailyAllQuick: 1 + bonus / 100 };
    }
  }
  return alerts;
};
export const getWorld4Alerts = (account, fields, options, characters) => {
  const alerts = {};
  if (!account?.finishedWorlds?.World3) return alerts;
  if (fields?.breeding?.checked) {
    const breeding = {};
    const { shinies, eggs, eggsRarity, breedability } = options?.breeding || {};
    if (shinies?.checked) {
      const list = account?.breeding?.pets?.reduce((res, world) => {
        const pets = world?.filter(({
          monsterRawName,
          shinyLevel
        }) => account?.breeding?.fencePetsObject?.[monsterRawName]?.shiny > 0 && shinyLevel >= shinies?.props?.value);
        return [...res, ...pets];
      }, [])
      const shiniesObj = { pets: list, threshold: shinies?.props?.value }
      if (list.length > 0) {
        breeding.shinies = shiniesObj;
      }
    }
    if (breedability?.checked) {
      const list = account?.breeding?.pets?.reduce((res, world) => {
        const pets = world?.filter(({
          monsterRawName,
          breedingLevel
        }) => account?.breeding?.fencePetsObject?.[monsterRawName]?.breedability > 0 && breedingLevel >= breedability?.props?.value);
        return [...res, ...pets];
      }, [])
      const shiniesObj = { pets: list, threshold: breedability?.props?.value }
      if (list.length > 0) {
        breeding.breedability = shiniesObj;
      }
    }
    if (eggs?.checked) {
      // Full means every unlocked slot holds an egg; the nest grows from 3 to 15 slots with upgrades.
      const eggCapacity = account?.breeding?.eggCapacity ?? 0;
      const eggsAvailable = eggCapacity > 0 && account?.breeding?.eggs?.slice(0, eggCapacity).every((eggLv) => eggLv > 0);
      if (eggsAvailable) {
        breeding.eggs = eggsAvailable
      }
    }
    if (eggsRarity?.checked) {
      const highestEgg = Math.max(0, ...(account?.breeding?.eggs ?? []));
      if (highestEgg > 0 && highestEgg >= parseInt(eggsRarity?.props?.value)) {
        // Godshard (11) is the top egg tier
        breeding.eggsRarity = Math.min(highestEgg, 11);
      }
    }
    if (Object.keys(breeding).length > 0) {
      alerts.breeding = breeding;
    }
  }
  if (fields?.cooking?.checked) {
    const cooking = {};
    if (options?.cooking?.meals?.checked) {
      const cookedMeals = account?.cooking?.kitchens.reduce((cookedMeals, { meal }) => ({
        ...cookedMeals,
        [meal.name]: true
      }), {});
      const readyMeals = account?.cooking?.meals?.filter(({
        name,
        levelCost,
        amount,
        level
      }) => {
        if (options?.cooking?.alertOnlyCookedMeal?.checked && !cookedMeals?.[name]) return false;
        return amount >= levelCost && level < account?.cooking?.mealMaxLevel;
      });
      if (readyMeals?.length > 0) {
        cooking.meals = readyMeals;
      }
    }
    if (options?.cooking?.mealLadleCost?.checked) {
      const threshold = Number(options?.cooking?.mealLadleCost?.props?.value);
      const kitchens = account?.cooking?.kitchens;
      const overflowMulti = options?.cooking?.includeOverflowingLadle?.checked
        ? 1 + getHighestOverflowingLadle(characters).value / 100
        : 1;
      // Meals already affordable have their own alert, so only the ones still costing ladles count.
      // Every meal is measured at all the kitchens' speed, as on the Meals tab.
      const totalMealSpeed = getTotalMealSpeed(kitchens);
      const cheapMeals = totalMealSpeed > 0 && threshold > 0 ? account?.cooking?.meals?.filter((meal) => {
        if (!meal || meal.level >= account?.cooking?.mealMaxLevel || meal.amount >= meal.levelCost) return false;
        return calcTimeToNextLevel(meal.levelCost - meal.amount, meal.cookReq, totalMealSpeed) / overflowMulti < threshold;
      }) : [];
      if (cheapMeals?.length > 0) {
        cooking.mealLadleCost = { count: cheapMeals.length, threshold };
      }
    }
    if (options?.cooking?.spices?.checked) {
      const spices = maxNumberOfSpiceClicks - account?.cooking?.spices?.numberOfClaims;
      if (spices > 0) {
        cooking.spices = spices;
      }
    }
    if (options?.cooking?.ribbons?.checked) {
      const threshold = options?.cooking?.ribbons?.props?.value;
      const emptySlots = account?.grimoire?.ribbons?.slice(0, 28)?.filter((ribbon) => !ribbon);
      // 0 empty slots is a full shelf and must alert too, so the render checks for a number, not truthiness.
      if (account?.grimoire?.ribbons?.length > 0 && emptySlots?.length <= threshold) {
        cooking.ribbons = emptySlots?.length;
      }
    }
    if (options?.cooking?.ribbonPairs?.checked) {
      // The game combines two shelf ribbons of the same rank, below the max rank.
      const rankCounts = (account?.grimoire?.ribbons ?? []).slice(0, RIBBON_SHELF_SLOTS)
        .filter((rank) => rank > 0 && rank < RIBBON_MAX_RANK)
        .reduce((counts, rank) => ({ ...counts, [rank]: (counts[rank] ?? 0) + 1 }), {});
      const pairs = Object.values(rankCounts).reduce((sum, count) => sum + Math.floor(count / 2), 0);
      if (pairs > 0) {
        cooking.ribbonPairs = pairs;
      }
    }
    if (options?.cooking?.cookingMastery?.checked) {
      const points = account?.cooking?.cookingMastery?.points;
      const yellow = points?.nodeLeft ?? 0;
      const purple = points?.categoryLeft ?? 0;
      if (yellow > 0 || purple > 0) {
        cooking.cookingMastery = { yellow, purple };
      }
    }
    if (Object.keys(cooking).length > 0) {
      alerts.cooking = cooking;
    }
  }
  if (fields?.tome?.checked) {
    const tome = {};
    if (options?.tome?.nametagClaim?.checked) {
      const { tomeUnlocked, available } = account?.tome?.nametagClaim || {};
      if (tomeUnlocked && available > 0) {
        tome.nametagClaim = available;
      }
    }
    if (Object.keys(tome).length > 0) {
      alerts.tome = tome;
    }
  }
  if (fields?.laboratory?.checked) {
    const laboratory = {};
    let labRotation = getChipsAndJewels(account, 1)?.at(0)?.items || [];
    labRotation = labRotation?.map((rotationItem, ind) => ({
      ...rotationItem,
      claimed: rotationItem?.index === account?.lab?.currentRotation?.[ind],
      requirementsMet: rotationItem?.requirements?.reduce((res, item) => {
        return res && (getRequirementAmount(item?.name, item?.rawName, account) > item?.amount)
      }, true)
    }));
    const chips = labRotation.slice(0, 2);
    const jewels = labRotation.slice(2);
    const unclaimedChips = chips.filter(({
      claimed,
      requirementsMet
    }) => !claimed && requirementsMet)
    if (options?.laboratory?.chipsRotation?.checked && unclaimedChips?.length) {
      laboratory.chipsRotation = unclaimedChips;
    }
    const unclaimedJewels = jewels.filter(({
      claimed,
      requirementsMet,
      acquired
    }) => !claimed && !acquired && requirementsMet);
    if (options?.laboratory?.jewelsRotation?.checked && unclaimedJewels?.length) {
      laboratory.jewelsRotation = unclaimedJewels;
    }
    if (Object.keys(laboratory).length > 0) {
      alerts.laboratory = laboratory;
    }
  }
  if (fields?.capeVine?.checked && account?.capeVine?.inSave) {
    const capeVine = {};
    if (options?.capeVine?.capesMissing?.checked) {
      const capesOnVine = new Set((account?.capeVine?.capesUsed || []).map(({ rawName }) => rawName));
      const missingCapes = getCachedOwnedItems(characters, account)
        ?.filter((item) => isCapeVineEligible(item) && item?.rawName && !capesOnVine.has(item.rawName));
      if (missingCapes?.length > 0) {
        capeVine.missingCapes = missingCapes.map(({ displayName, name, owner, rawName }) => ({
          itemName: displayName || name,
          owner,
          rawName
        }));
      }
    }
    if (options?.capeVine?.goldenVine?.checked) {
      const required = account?.capeVine?.nextGoldenVineClassLevel;
      // Ask Cathie checks the logged-in character's class level, so any character past it can unlock one
      const ready = characters?.find(({ level }) => level >= required);
      if (required && ready) {
        capeVine.goldenVine = { owner: ready.name, level: required };
      }
    }
    if (Object.keys(capeVine).length > 0) {
      alerts.capeVine = capeVine;
    }
  }
  return alerts;
};
export const getWorld5Alerts = (account, fields, options, characters) => {
  const alerts = {};
  if (!account?.finishedWorlds?.World4) return alerts;
  if (fields?.gaming?.checked && account?.gaming?.unlocked) {
    const gaming = {};
    const { shovel, sprouts, squirrel, drops, bogLog, snail } = options?.gaming || {};
    if (sprouts?.checked && account?.gaming?.availableSprouts >= account?.gaming?.sproutsCapacity) {
      gaming.sprouts = account?.gaming?.availableSprouts;
    }
    if (drops?.checked && account?.gaming?.availableDrops >= account?.gaming?.sproutsCapacity) {
      gaming.drops = account?.gaming?.availableDrops;
    }
    const shovelUnlocked = account?.gaming?.imports?.find(({ name, acquired }) => name === 'Dirty_Shovel' && acquired);
    if (shovel?.checked && shovelUnlocked && shovel && account?.gaming?.lastShovelClicked >= 0) {
      const timePassed = new Date().getTime() - account?.gaming?.lastShovelClicked * 1000;
      const hours = totalHoursBetweenDates(new Date().getTime(), timePassed);
      if (hours >= shovel?.props?.value) {
        gaming.shovel = totalHoursBetweenDates(new Date().getTime(), timePassed);
      }
    }
    const squirrelUnlocked = account?.gaming?.imports?.find(({
      name,
      acquired
    }) => name === 'Autumn_Squirrel' && acquired)
    if (squirrel?.checked && squirrelUnlocked && squirrel && account?.gaming?.lastAcornClicked >= 0) {
      const timePassed = new Date().getTime() - account?.gaming?.lastAcornClicked * 1000;
      const hours = totalHoursBetweenDates(new Date().getTime(), timePassed);
      if (hours >= squirrel?.props?.value) {
        gaming.squirrel = totalHoursBetweenDates(new Date().getTime(), timePassed);
      }
    }
    const isImportAcquired = (importName) => account?.gaming?.imports?.some(({ name, acquired }) => name === importName && acquired);
    if (bogLog?.checked && isImportAcquired('Bog_Log') && account?.gaming?.bogLogReady) {
      gaming.bogLog = true;
    }
    const { successChance, maxLevel } = account?.gaming?.snail || {};
    const snailChance = (successChance ?? 0) * 100;
    if (snail?.checked && isImportAcquired('Immortal_Snail') && account?.gaming?.snailLevel < maxLevel
      && snailChance >= snail?.props?.value) {
      gaming.snail = snailChance;
    }
    if (Object.keys(gaming).length > 0) {
      alerts.gaming = gaming;
    }
  }
  if (fields?.sailing?.checked) {
    const sailing = {};
    const { captains: betterCaptains, chests, alwaysAlertEnderCaptains } = options?.sailing || {};
    const alertBetter = betterCaptains?.checked;
    const alertEveryEnder = alwaysAlertEnderCaptains?.checked;
    if (alertBetter || alertEveryEnder) {
      const { captains, shopCaptains } = account?.sailing || {};
      const allSlotsEnder = captains?.length > 0 && captains?.every((c) => c?.captainType === 6);
      const relevantCaptains = shopCaptains?.reduce((res, shopCaption) => {
        const {
          captainType,
          firstBonusIndex,
          secondBonusIndex,
          firstBonusValue,
          secondBonusValue,
          firstBonusDescription,
          secondBonusDescription
        } = shopCaption;
        const matches = captains?.filter((rCaptain) => {
          const areBonusesEqual = rCaptain?.firstBonusIndex === firstBonusIndex && rCaptain?.secondBonusIndex === secondBonusIndex;
          const areBonusesSwapped = rCaptain?.secondBonusIndex === firstBonusIndex && rCaptain?.firstBonusIndex === secondBonusIndex;
          const atLeastOneBonusIsEqual = rCaptain?.firstBonusIndex === firstBonusIndex || rCaptain?.firstBonusIndex === secondBonusIndex;

          if (areBonusesEqual || areBonusesSwapped) {
            if (firstBonusIndex === secondBonusIndex) {
              return firstBonusValue + secondBonusValue > rCaptain?.firstBonusValue + rCaptain?.secondBonusValue;
            }
            else {
              const condition1 = firstBonusValue > rCaptain?.firstBonusValue && secondBonusValue > rCaptain?.secondBonusValue;
              const condition2 = firstBonusValue > rCaptain?.secondBonusValue && secondBonusValue > rCaptain?.firstBonusValue;
              return condition1 || condition2;
            }
          }
          if (atLeastOneBonusIsEqual) {
            const isSameValue = rCaptain?.firstBonusIndex === rCaptain?.secondBonusIndex;
            if (isSameValue) {
              if (firstBonusIndex === rCaptain?.firstBonusIndex) {
                return firstBonusValue > rCaptain?.firstBonusValue + rCaptain?.secondBonusValue;
              }
              else if (secondBonusIndex === rCaptain?.firstBonusIndex) {
                return secondBonusValue > rCaptain?.firstBonusValue + rCaptain?.secondBonusValue;
              }
            }
          }
          return false;
        });
        const isEnder = captainType === 6;
        const betterAlert = alertBetter && (isEnder
          ? !allSlotsEnder || matches?.length > 0
          : matches?.length > 0 && captainType !== -1);
        if (betterAlert || (isEnder && alertEveryEnder)) {
          const isSameValue = firstBonusIndex === secondBonusIndex;
          const temp = {
            captain: shopCaption,
            isSameValue,
            enderCaptain: isEnder,
            option: betterAlert ? 'captains' : 'alwaysAlertEnderCaptains',
            badCaptains: matches.map(({
              captainIndex,
              firstBonusDescription: fbDesc,
              secondBonusDescription: sbDesc,
              firstBonusValue: fbValue,
              secondBonusValue: sbValue
            }) => ({
              captainIndex,
              firstBonusValue: fbValue,
              secondBonusValue: sbValue,
              bonus: isSameValue
                ? fbDesc.substring(fbDesc.indexOf('%')).replace('%', (fbValue + sbValue) + '%')
                : [fbDesc.substring(fbDesc.indexOf('%')).replace('%', (fbValue) + '%'),
                sbDesc.substring(sbDesc.indexOf('%')).replace('%', (sbValue) + '%')]
            }))?.sort((a, b) => (b?.firstBonusValue + b?.secondBonusValue) - (a?.firstBonusValue + a?.secondBonusValue)),
            bonus: isSameValue
              ? firstBonusDescription?.substring(firstBonusDescription?.indexOf('%')).replace('%', (firstBonusValue + secondBonusValue) + '%')
              : [firstBonusDescription?.substring(firstBonusDescription?.indexOf('%')).replace('%', (firstBonusValue) + '%'),
              secondBonusDescription?.substring(secondBonusDescription?.indexOf('%')).replace('%', (secondBonusValue) + '%')]
          }
          return [...res, temp];
        }
        return res;
      }, []);
      if (relevantCaptains.length > 0) {
        sailing.captains = relevantCaptains;
      }
    }
    if (chests?.checked) {
      const { maxChests, chests: shelf, boats } = account?.sailing || {};
      const freeSlots = (maxChests || 0) - (shelf?.length || 0);
      const unspentSeconds = getUnspentSailingSeconds(account);
      if (maxChests > 0 && (freeSlots <= 0 || getChestsFromSailingTime(boats, freeSlots, unspentSeconds) >= freeSlots)) {
        sailing.chests = true;
      }
    }
    if (Object.keys(sailing).length > 0) {
      alerts.sailing = sailing;
    }
  }
  if (fields?.hole?.checked) {
    const hole = {};
    if (!account?.finishedWorlds?.World4) return alerts;
    const {
      buckets,
      motherlode,
      evertree,
      bottomlessTrench,
      theHarp,
      theHive,
      grotto,
      lampWishes,
      gambit,
      villagersLevelUp,
      jars,
      jarsFull,
      studyLevelUp,
      lanterns
    } = options?.hole || {};
    const expandWhenFull = account?.hole?.caverns?.theWell?.expandWhenFull;
    const [, ...restSediments] = account?.hole?.caverns?.theWell?.sediments;
    const anySedimentFull = restSediments?.filter(({
      current,
      max
    }) => current >= 0 && current >= (buckets?.props?.value || max));
    const brokenLayersToday = account?.accountOptions?.[OPT.motherlodeLayersBrokenToday];
    if (buckets?.checked && !expandWhenFull && anySedimentFull.length > 0) {
      hole.buckets = true;
    }
    // The daily breaks are one pool shared by all four caverns, so it is one alert naming the ready ones
    const layerBreaksLeft = Math.max(0, LAYER_BREAKS_PER_DAY - (brokenLayersToday ?? 0));
    const caverns = account?.hole?.caverns;
    const readyLayers = [
      { option: 'motherlode', name: 'Motherlode', ready: motherlode?.checked && caverns?.motherlode?.ores?.maxed },
      { option: 'theHive', name: 'The Hive', ready: theHive?.checked && caverns?.theHive?.bugs?.maxed },
      { option: 'evertree', name: 'Evertree', ready: evertree?.checked && caverns?.evertree?.logs?.maxed },
      { option: 'bottomlessTrench', name: 'Bottomless Trench', ready: bottomlessTrench?.checked && caverns?.theBottomlessTrench?.fish?.maxed }
    ].filter(({ ready }) => ready);
    if (layerBreaksLeft > 0 && readyLayers.length > 0) {
      hole.layerBreaks = { left: layerBreaksLeft, caverns: readyLayers.map(({ option, name }) => ({ option, name })) };
    }
    ['bravery', 'justice', 'wisdom'].forEach((monument) => {
      const option = options?.hole?.[`${monument}Percent`];
      const { rewardMulti, maxLinearMulti } = caverns?.[monument] ?? {};
      const threshold = Number(option?.props?.value) || 0;
      // Below 1x the game starts no run, whatever the percent
      if (option?.checked && rewardMulti >= 1 && rewardMulti >= maxLinearMulti * threshold / 100) {
        hole[`${monument}Percent`] = { threshold, percent: 100 * rewardMulti / maxLinearMulti };
      }
    });
    const readyBells = account?.hole?.caverns?.theBell?.bells?.map(({ name, readyUses }, index) => ({
      name,
      readyUses,
      index
    })).filter(({ name, readyUses }) => {
      const option = options?.hole?.[`bell${name?.capitalize()}`];
      return option?.checked && readyUses > 0 && readyUses >= (option?.props?.value || 1);
    });
    if (readyBells?.length > 0) {
      hole.bells = readyBells;
    }
    const powerThresholdReached = account?.hole?.caverns?.theHarp?.power >= theHarp?.props?.value;
    if (theHarp?.checked && powerThresholdReached) {
      hole.theHarp = powerThresholdReached;
    }
    if (grotto?.checked && account?.hole?.caverns?.grotto?.mushroomKillsLeft <= 0) {
      hole.grotto = true;
    }
    const affordableWishes = (caverns?.theLamp?.wishes ?? [])
      .map(({ name, cost, daysToAfford }, index) => ({ name, cost, daysToAfford, icon: `HoleLampUpg${index}` }))
      .filter(({ cost, daysToAfford, icon }) => cost > 0 && daysToAfford === 0 && lampWishes?.props?.value?.[icon]);
    if (lampWishes?.checked && affordableWishes.length > 0) {
      hole.lampWishes = affordableWishes.map(({ name, cost, icon }) => ({ name, cost, icon }));
    }
    if (gambit?.checked && account?.hole?.caverns?.gambit?.attemptReady) {
      hole.gambit = true;
    }
    const readyToLevelVillagers = account?.hole?.villagers?.filter(({ readyToLevel }) => readyToLevel);
    if (villagersLevelUp?.checked && readyToLevelVillagers.length > 0) {
      hole.villagersLevelUp = readyToLevelVillagers;
    }
    if (jars?.checked && account?.hole?.caverns?.theJars?.totalJars >= jars?.props?.value) {
      hole.jars = account?.hole?.caverns?.theJars?.totalJars;
    }
    const fullJarSlots = account?.hole?.caverns?.theJars?.activeSlots?.filter(({ progress, req }) => req > 0 && progress >= req);
    if (jarsFull?.checked && fullJarSlots?.length > 0) {
      hole.jarsFull = fullJarSlots.length;
    }

    const readyToLevelStudy = account?.hole?.studies?.studies?.filter(({ readyToLevel }) => readyToLevel);
    if (studyLevelUp?.checked && readyToLevelStudy.length > 0) {
      hole.studyLevelUp = readyToLevelStudy;
    }
    // Blinding Lanterns are capped at 12 uses a day and the counter resets on daily reset.
    // Gate on actually owning Quest90 so the alert stays quiet for accounts with none left.
    const remainingLanterns = account?.hole?.blindingLanterns?.remaining ?? 0;
    if (lanterns?.checked && remainingLanterns >= (lanterns?.props?.value || 1)) {
      const ownsLantern = findQuantityOwned(getCachedAllItems(characters, account), 'Blinding_Lantern')?.amount > 0;
      if (ownsLantern) {
        hole.lanterns = remainingLanterns;
      }
    }
    if (Object.keys(hole).length > 0) {
      alerts.hole = hole;
    }
  }
  return alerts;
};
export const getWorld6Alerts = (account, fields, options, characters, lastUpdated) => {
  const alerts = {};
  if (!account?.finishedWorlds?.World5) return alerts;
  if (fields?.beanstalk?.checked && options?.beanstalk?.readyToPlant?.checked
    && isJadeBonusUnlocked(account, 'Gold_Food_Beanstalk')) {
    // The merged item list is only built when the alert is actually enabled, and each golden food
    // looks its total up in one pass over it instead of a scan per food.
    const totalOwnedItems = getCachedOwnedItems(characters, account);
    const totalsByName = (totalOwnedItems ?? []).reduce((res, { name, amount }) => {
      res[name] = (res[name] || 0) + (amount ?? 1);
      return res;
    }, {});
    const beanstalkData = account?.sneaking?.beanstalkData;
    const readyToPlant = (ninjaExtraInfo?.[29]?.filter((str) => isNaN(str)) ?? []).reduce((res, rawName, index) => {
      const rank = beanstalkData?.[index] ?? 0;
      const breakpoint = BEANSTALK_BREAKPOINTS?.[rank];
      if (!breakpoint) return res;
      const displayName = items?.[rawName]?.displayName;
      const total = totalsByName[displayName] || 0;
      if (total < breakpoint) return res;
      return [...res, { rawName, displayName, total, breakpoint, rank }];
    }, []);
    if (readyToPlant.length > 0) {
      alerts.beanstalk = { readyToPlant };
    }
  }
  if (fields?.sneaking?.checked) {
    const sneaking = {};
    const { lastLooted, remainingPristineRolls, remainingSymbolRolls } = options?.sneaking || {};
    const minutesSinceLooted = account?.sneaking?.lastLooted / 60;
    if (lastLooted?.checked && minutesSinceLooted >= lastLooted?.props?.value) {
      sneaking.lastLooted = true;
    }
    const used = account?.sneaking?.dailyCharmRollCount || 0;
    if (remainingPristineRolls?.checked && account?.sneaking?.remainingPristineRolls > 0) {
      sneaking.remainingPristineRolls = { remaining: account?.sneaking?.remainingPristineRolls, used };
    }
    if (remainingSymbolRolls?.checked && account?.sneaking?.remainingSymbolRolls > 0) {
      sneaking.remainingSymbolRolls = { remaining: account?.sneaking?.remainingSymbolRolls, used };
    }
    if (Object.keys(sneaking).length > 0) {
      alerts.sneaking = sneaking;
    }
  }
  if (fields?.farming?.checked) {
    const farming = {};
    const { plots, finishedPlots, totalCrops, missingPlots, beanTrade, exoticPurchases, rankPoints } = options?.farming || {};
    if (rankPoints?.checked && (account?.farming?.availablePoints ?? 0) >= Math.max(1, rankPoints?.props?.value ?? 1)) {
      farming.rankPoints = account.farming.availablePoints;
    }
    if (plots?.checked) {
      const availablePots = account?.farming?.plot?.filter(({ currentOG }) => plots?.props?.value > 0
        ? currentOG >= plots?.props?.value
        : currentOG > 0).map((plot) => ({ ...plot, threshold: plots?.props?.value }));
      if (availablePots.length > 0) {
        farming.plots = availablePots;
      }
    }
    if (finishedPlots?.checked) {
      // A plot that has stopped doubling earns nothing at all - its crop quantity was fixed when the
      // crop first grew, so only the OG multiplier can still add value. Collecting resets it to x1.
      const hours = finishedPlots?.props?.value ?? 168;
      // A null eta means the plot isn't rolling for OGs yet (empty, or still growing its first
      // crop), not that it never will - those aren't waiting on anything, so they aren't flagged.
      // A plot's lock is deliberately not consulted: it only freezes the crop type, so a locked
      // plot grows, rolls for OGs and collects like any other, and stalls the same way too.
      const donePlots = (account?.farming?.plot ?? []).filter(({ nextOGEta }) => {
        if (nextOGEta === null) return false;
        return nextOGEta > hours * 3600;
      });
      if (donePlots.length > 0) {
        farming.finishedPlots = { plots: donePlots, hours };
      }
    }
    if (totalCrops?.checked) {
      const totalCropsLocal = account?.farming?.plot?.reduce((sum, {
        cropQuantity,
        ogMulti,
        rank
      }) => {
        const { productDoubler } = getProductDoubler(account?.farming?.market);
        const productionBoost = getLandRank(account?.farming?.ranks, 1);
        const finalMulti = Math.min(100, Math.round(Math.max(1, Math.floor(1 + (productDoubler / 100)))
          * (1 + getRanksTotalBonus(account?.farming?.ranks, 1) / 100)
          * (1 + productionBoost * (rank ?? 0) / 100)));
        return sum + (cropQuantity * ogMulti * finalMulti);
      }, 0);
      const availableCrops = totalCropsLocal >= totalCrops?.props?.value ? totalCropsLocal : 0;
      if (availableCrops > 0) {
        farming.totalCrops = availableCrops;
      }
    }
    if (missingPlots?.checked) {
      const missingPlotsLocal = account?.farming?.plot?.filter(({ seedType }) => seedType === -1);
      if (missingPlotsLocal?.length > 0) {
        farming.missingPlots = missingPlotsLocal;
      }
    }
    if (beanTrade?.checked) {
      if (account?.farming?.beanTrade >= beanTrade?.props?.value) {
        farming.beanTrade = account?.farming?.beanTrade;
      }
    }
    if (exoticPurchases?.checked && account?.spelunking?.loreBosses?.[3]?.defeated) {
      const exoticMarketUpgradesPurchased = account?.farming?.exoticMarketUpgradesPurchased ?? 0;
      const exoticMarkeMaxPurchases = account?.farming?.exoticMarkeMaxPurchases ?? 4;
      if (exoticMarketUpgradesPurchased < exoticMarkeMaxPurchases) {
        farming.exoticPurchases = {
          available: exoticMarkeMaxPurchases - exoticMarketUpgradesPurchased,
          purchased: exoticMarketUpgradesPurchased,
          max: exoticMarkeMaxPurchases
        };
      }
    }
    if (Object.keys(farming).length > 0) {
      alerts.farming = farming;
    }
  }
  if (fields?.summoning?.checked) {
    const summoning = {};
    const { familiar, battleAttempts, familiarExp, familiarLevelUp, doublers } = options?.summoning;
    // game: "Gambit_SummoningDoublersLeft", the Summoning upgrade doublers earned and not yet placed
    const { total: doublersOwned = 0, appointed = 0 } = account?.hole?.caverns?.gambit?.summoningDoublers ?? {};
    if (doublers?.checked && doublersOwned - appointed > 0) {
      summoning.doublers = Math.round(doublersOwned - appointed);
    }
    // Each Familiar level costs 10x the last in white essence, so the alert waits until the next one can be bought
    const { level, maxLvl, totalCost } = account?.summoning?.upgrades?.[0]?.[2] || {};
    const whiteEssence = Number(account?.summoning?.essences?.[0]) || 0;
    if (familiar?.checked && level < maxLvl && level < familiar?.props?.value && whiteEssence >= totalCost) {
      summoning.familiar = { level, maxLvl };
    }
    const { summoningStuff } = account?.summoning;
    if (battleAttempts?.checked && summoningStuff?.[0] > 0) {
      summoning.battleAttempts = summoningStuff?.[0];
    }
    if (familiarExp?.checked) {
      const pending = getPendingFamiliarExp(account?.summoning?.familiarExp, lastUpdated);
      const thresholdSeconds = Math.max(FAMILIAR_EXP_MIN_CLAIM_SECONDS, (familiarExp?.props?.value ?? 24) * 3600);
      if (pending.seconds >= thresholdSeconds && pending.exp > 0) {
        summoning.familiarExp = pending;
      }
    }
    if (familiarLevelUp?.checked) {
      const pending = getPendingFamiliarExp(account?.summoning?.familiarExp, lastUpdated);
      const levelingUp = getFamiliarLevelGains(characters, pending.exp).filter(({ level, newLevel }) => newLevel > level);
      if (pending.claimable && levelingUp.length > 0) {
        summoning.familiarLevelUp = { ...pending, characters: levelingUp.length };
      }
    }
    if (Object.keys(summoning).length > 0) {
      alerts.summoning = summoning;
    }
  }
  if (fields?.etc?.checked) {
    const etc = {};
    const { emperor } = options?.etc;
    // Clamp to the first count where the next daily refill would be lost, so the alert still fires
    // on accounts whose cap sits below the configured value (the printed cap itself is unreachable).
    const threshold = Math.min(emperor?.props?.value ?? 0, account?.emperor?.noWasteAttempts ?? Infinity);
    if (emperor?.checked && account?.emperor?.attempts >= threshold) {
      etc.emperorAttempts = account?.emperor?.attempts;
    }
    if (Object.keys(etc).length > 0) {
      alerts.etc = etc;
    }
  }
  return alerts;
};

// Every Royal Guardian alert lists outposts the same way, and each one only needs enough of the
// outpost to name it: the map, its world, and the monster or resource that map is known for.
const pickOutpostEntry = ({ name, mapIndex, world, monsterRawName, monsterName }) => ({
  name,
  mapIndex,
  world,
  monsterRawName,
  monsterName
});

// Same order as the doubler cards on the Menagerie Boosts tab
const MENAGERIE_DOUBLERS = ['blackStars', 'organicLabels', 'minehead', 'sushi', 'jellyOperator', 'omnijade'];

const MENAGERIE_MISSION_BOOST = 0;
const MENAGERIE_LUMI_BOOST = 1;
const PINK_UPGRADES = ['Shell', 'Lumi rate'];
const SILVER_UPGRADES = ['Obol MISC multi', 'Fragments per auto trash'];

const getAffordableBoost = (menagerie, index) => {
  const boost = menagerie?.boosts?.[index];
  return boost?.visible && boost?.affordable ? { index, level: boost.level, cost: boost.cost } : null;
};

const getJellyAlerts = (menagerie, options, account, characters) => {
  const result = {};
  const jellies = menagerie?.jellies;
  const isUnlocked = (index) => jellies?.sideUnlocked?.[index]?.unlocked;
  if (options?.pinkJelly?.checked && isUnlocked(0)) {
    const percent = Math.min(100, Math.max(1, Number(options?.pinkJelly?.props?.value) || 25));
    const budget = (account?.currencies?.rawMoney ?? 0) * (percent / 100);
    const upgrades = PINK_UPGRADES.filter((_, index) => (jellies?.pink?.costs?.[index] ?? Infinity) <= budget);
    if (upgrades.length > 0) result.pinkJelly = upgrades;
  }
  if (options?.blueJelly?.checked && isUnlocked(1)) {
    const ladles = calcTotalItemOwned(account?.storage, characters, 'Ladle');
    const threshold = Math.max(1, Number(options?.blueJelly?.props?.value) || 1);
    if (ladles >= threshold) result.blueJelly = ladles;
  }
  if (options?.redJelly?.checked && isUnlocked(2)) {
    const { level = 0, readingMulti = 1, chaptersTracked = 0 } = jellies?.red ?? {};
    const threshold = Math.max(1, Number(options?.redJelly?.props?.value) || 1);
    // The Read button does nothing at 0 days rested or with no pages tracked
    if (level > 0 && chaptersTracked > 0 && readingMulti >= threshold) {
      result.redJelly = { daysRested: level, readingMulti };
    }
  }
  if (options?.silverJelly?.checked && isUnlocked(3)) {
    const fragments = account?.currencies?.ObolFragments ?? 0;
    const silver = jellies?.silver;
    const enabled = options?.silverJelly?.props?.value ?? {};
    const upgrades = SILVER_UPGRADES.filter((name, index) => enabled[name] !== false
      && (silver?.levels?.[index] ?? 0) < (silver?.maxLevels?.[index] ?? 0)
      && (silver?.costs?.[index] ?? Infinity) <= fragments);
    if (upgrades.length > 0) result.silverJelly = upgrades;
  }
  if (options?.yellowJelly?.checked && isUnlocked(4)) {
    const { progress = 0, requirement = Infinity } = jellies?.yellow ?? {};
    if (progress >= requirement) result.yellowJelly = true;
  }
  return result;
};

// Hidden rows are still in the parser output (the page dims them), so every alert keeps only the visible ones.
const getMenagerieAlerts = (menagerie, options, account, characters) => {
  const result = {};
  if (options?.claimableMissions?.checked) {
    const missions = menagerie?.missions?.filter(({ visible, canClaim }) => visible && canClaim) ?? [];
    if (missions.length > 0) {
      result.claimableMissions = missions.map(({ index, name }) => ({ index, name }));
    }
  }
  if (options?.affordableUnlocks?.checked) {
    const unlocks = menagerie?.unlocks?.filter(({ visible, owned, affordable }) => visible && !owned && affordable) ?? [];
    if (unlocks.length > 0) {
      result.affordableUnlocks = unlocks.map(({ index, name, cost }) => ({ index, name, cost }));
    }
  }
  if (options?.affordableBoosts?.checked) {
    const boosts = menagerie?.boosts?.filter(({ visible, affordable }) => visible && affordable) ?? [];
    if (boosts.length > 0) {
      result.affordableBoosts = boosts.map(({ index, level, cost }) => ({ index, level, cost }));
    }
  }
  const lumiBoost = options?.lumiBoost?.checked && getAffordableBoost(menagerie, MENAGERIE_LUMI_BOOST);
  if (lumiBoost) result.lumiBoost = lumiBoost;
  const missionBoost = options?.missionBoost?.checked && getAffordableBoost(menagerie, MENAGERIE_MISSION_BOOST);
  if (missionBoost) result.missionBoost = missionBoost;
  Object.assign(result, getJellyAlerts(menagerie, options, account, characters));
  if (options?.unusedDoublers?.checked) {
    const enabled = options?.unusedDoublers?.props?.value ?? {};
    const doublers = MENAGERIE_DOUBLERS
      .filter((key) => enabled[key] !== false)
      .map((key) => ({ key, left: menagerie?.doublers?.[key]?.left ?? 0 }))
      .filter(({ left }) => left > 0);
    if (doublers.length > 0) {
      result.unusedDoublers = doublers;
    }
  }
  return result;
};

export const getWorld7Alerts = (account, fields, options, characters) => {
  const alerts = {};
  if (!account?.finishedWorlds?.World6) return alerts;
  const totalOwnedItems = getCachedOwnedItems(characters, account);
  const gallery = {};
  if (fields?.gallery?.checked) {
    if (options?.gallery?.trophiesMissing?.checked) {
      const trophiesUsed = account?.gallery?.trophiesUsed || [];
      const trophiesUsedRawNames = new Set(
        trophiesUsed
          .filter(trophy => !trophy?.isEmpty && trophy?.rawName)
          .map(trophy => trophy.rawName)
      );
      const ownedTrophies = totalOwnedItems?.filter(({ rawName }) =>
        rawName?.includes('Trophy')
      );
      const inventoryTrophies = account?.gallery?.inventoryTrophies || [];
      const inventoryTrophiesRawNames = new Set(
        inventoryTrophies
          .filter(trophy => trophy?.rawName)
          .map(trophy => trophy.rawName)
      );
      const missingTrophies = ownedTrophies?.filter(({ rawName, Type }) =>
        rawName && !trophiesUsedRawNames.has(rawName) && !inventoryTrophiesRawNames.has(rawName) && (Type !== 'REPLICA_TROPHY')
      );
      if (missingTrophies?.length > 0) {
        gallery.missingTrophies = missingTrophies.map(({ displayName, name, owner, rawName }) => ({
          itemName: displayName || name,
          owner: owner,
          rawName: rawName
        }));
      }
    }
    if (options?.gallery?.nametagsMissing?.checked) {
      const nametagsUsed = account?.gallery?.nametagsUsed || [];
      const nametagsUsedRawNames = new Set(
        nametagsUsed
          .filter(nametag => nametag?.rawName)
          .map(nametag => nametag.rawName)
      );
      const ownedNametags = totalOwnedItems?.filter(({ rawName }) =>
        rawName?.includes('Nametag')
      );
      const missingNametags = ownedNametags?.filter(({ rawName, Type }) =>
        rawName && !nametagsUsedRawNames.has(rawName) && (Type !== 'REPLICA_NAMETAG')
      );
      if (missingNametags?.length > 0) {
        gallery.missingNametags = missingNametags.map(({ displayName, name, owner, rawName }) => ({
          itemName: displayName || name,
          owner: owner,
          rawName: rawName
        }));
      }
    }
  }
  if (Object.keys(gallery).length > 0) {
    alerts.gallery = gallery;
  }
  if (fields?.royalGuardian?.checked && account?.royalGuardian?.unlocked) {
    const royalGuardian = {};
    const rgOptions = options?.royalGuardian;
    // game: "RestockRes" only refills a node that is already spent at the daily reset, so a fresh
    // node the outposts wired to it will empty before then gains nothing from one more link. Every
    // alert below that says "rewire" reads freshNodeInReach, so it is narrowed here once. Without
    // Resource Replenish, or on a save older than the reset, any fresh node still counts.
    const resetHours = account?.royalGuardian?.outpostStats?.restockUnlocked ? hoursFromSaveToDailyReset(account) : null;
    const resourceByIndex = new Map((account?.royalGuardian?.resources ?? []).map((node) => [node.index, node]));
    const outlastsReset = (nodeIndex) => {
      const node = resourceByIndex.get(nodeIndex);
      return node?.exhausted === false && !(node.hoursToEmpty != null && node.hoursToEmpty <= resetHours);
    };
    const outposts = (account?.royalGuardian?.outposts ?? []).map((outpost) => (resetHours == null || !outpost.freshNodeInReach
      ? outpost
      : { ...outpost, freshNodeInReach: (outpost.reachableNodes ?? []).some(outlastsReset) }));

    // A support camp collects nothing by design, so every collection alert skips mode 1.
    const collectors = outposts.filter(({ mode }) => mode !== 1);

    if (rgOptions?.idleOutposts?.checked) {
      // Only worth telling the player about when a rewire is actually possible: an outpost whose
      // resource is empty and whose reach holds nothing better has to wait for the daily restock.
      const idle = collectors.filter(({ connectedNodes, freshNodeInReach }) => connectedNodes?.length > 0
        && connectedNodes.every(({ exhausted }) => exhausted)
        && freshNodeInReach);
      if (idle.length > 0) {
        royalGuardian.idleOutposts = idle.map(pickOutpostEntry);
      }
    }

    if (rgOptions?.unwiredOutposts?.checked) {
      // An outpost with nothing in range cannot be wired at all, so only the ones that could be
      // connected right now are worth reporting.
      const unwired = collectors.filter(({ connectedNodes, reachableNodes }) => !(connectedNodes?.length > 0)
        && reachableNodes?.length > 0);
      if (unwired.length > 0) {
        royalGuardian.unwiredOutposts = unwired.map(pickOutpostEntry);
      }
    }

    if (rgOptions?.idleSupportCamps?.checked) {
      const idleCamps = outposts.filter(({ mode, supportLinks }) => mode === 1 && !(supportLinks?.length > 0));
      if (idleCamps.length > 0) {
        royalGuardian.idleSupportCamps = idleCamps.map(pickOutpostEntry);
      }
    }

    if (rgOptions?.unspentPts?.checked) {
      // PTS are spent per outpost, so an account-wide total says nothing about whether any single
      // outpost can actually afford an upgrade.
      const threshold = rgOptions?.unspentPts?.props?.value ?? 1;
      const affordable = outposts.filter(({ ptsLeft }) => (ptsLeft || 0) >= threshold);
      if (affordable.length > 0) {
        royalGuardian.unspentPts = {
          count: affordable.length,
          threshold,
          outposts: affordable.map((outpost) => ({ ...pickOutpostEntry(outpost), ptsLeft: outpost.ptsLeft }))
        };
      }
    }

    if (rgOptions?.claimableMaps?.checked) {
      const claimable = (account?.royalGuardian?.clearingMaps ?? []).filter(({ progress }) => progress >= 1);
      if (claimable.length > 0) {
        royalGuardian.claimableMaps = claimable.map(pickOutpostEntry);
      }
    }

    if (rgOptions?.idleUnits?.checked) {
      // A clearing unit on a claimed map earns nothing without Peacetime Militia, and only half
      // rank EXP with it. Either way it would do more on a map that still needs clearing.
      const deployments = account?.royalGuardian?.deployments ?? [];
      const wasted = deployments.filter(({ idle, unassigned, hasClearableMap }) => (idle || unassigned)
        && hasClearableMap);
      if (wasted.length > 0) {
        royalGuardian.idleUnits = {
          count: wasted.length,
          unassigned: wasted.filter(({ unassigned }) => unassigned).length,
          discounted: account?.royalGuardian?.outpostStats?.peacetimeMilitia === true
        };
      }
    }

    // A Worker is the only unit in the collection rate, so it is worth nothing beyond the point the
    // node caps. A Trader in its place feeds the Trade rank bar, which is where outpost PTS come
    // from, and once the Intel bar is unlocked a Surveyor feeds that one, so the checks below all
    // end in "make it a Trader or Surveyor".
    const outpostStats = account?.royalGuardian?.outpostStats;
    const workerRateBonus = outpostStats?.workerRateBonus ?? 0;
    const surveyors = outpostStats?.barsUnlocked?.[1] === true;
    const slotUnitsOf = ({ unitSlots }, type) => (unitSlots ?? []).filter((unit) => unit === type).length;
    const slotWorkersOf = (outpost) => slotUnitsOf(outpost, 0);

    // game: "RestockRes" only refills a node, and only levels it up, when that node is ALREADY
    // spent at the daily reset. So the deadline deciding whether a Worker is really spare is the
    // reset itself, not a rolling window: a node that misses it by an hour loses the level up.
    // The fixed hour count stays for anyone who wants it, and is the fallback when the save is
    // too old to say when the next reset lands. Spare and missing Workers share this deadline so
    // the two alerts can never pull one outpost in opposite directions.
    const workerHorizonFixed = rgOptions?.overkillWorkers?.checked && !rgOptions?.overkillBeforeReset?.checked;
    const resetHorizon = workerHorizonFixed ? null : hoursUntilDailyReset(account);
    const horizon = resetHorizon ?? (rgOptions?.overkillWorkers?.props?.value ?? 24);
    // horizon is what the alerts say, from now. A node's time to empty counts from the save, so it is held to this one.
    const deadline = resetHorizon != null ? hoursFromSaveToDailyReset(account) : horizon;

    if (rgOptions?.overkillWorkers?.checked) {
      // Two ways a Worker earns nothing: its resource empties in time without it, or every resource
      // it is wired to is already empty with nothing better in range (with a fresh node in reach,
      // idleOutposts says the better thing: move the connection). getSpareWorkers skips the second
      // case, so the two never list the same outpost.
      const toEntry = (outpost, workers, empty) => ({
        ...pickOutpostEntry(outpost),
        workers,
        empty,
        expPerHour: (outpost.rankBars?.[0]?.expPerUnit ?? 0) * workers,
        intelExpPerHour: surveyors ? (outpost.rankBars?.[1]?.expPerUnit ?? 0) * workers : 0
      });
      const overkill = collectors
        .map((outpost) => {
          const empty = !outpost.freshNodeInReach
            && (!(outpost.connectedNodes?.length > 0) || outpost.connectedNodes.every(({ exhausted }) => exhausted));
          return toEntry(outpost, empty ? slotWorkersOf(outpost) : getSpareWorkers(outpost, deadline, workerRateBonus), empty);
        })
        .filter(({ workers }) => workers > 0);
      if (overkill.length > 0) {
        royalGuardian.overkillWorkers = {
          count: overkill.length,
          horizon,
          beforeReset: resetHorizon != null,
          surveyors,
          outposts: overkill
        };
      }
    }

    // Without Resource Replenish a node never refills, so the reset is no deadline at all. A save
    // older than the reset says nothing about today's nodes either.
    if (rgOptions?.missingWorkers?.checked && outpostStats?.restockUnlocked && (workerHorizonFixed || resetHorizon != null)) {
      const resources = account?.royalGuardian?.resources ?? [];
      const nodeDrain = Object.fromEntries(resources.map(({ index, drainRate }) => [index, drainRate ?? 0]));
      const typesAllowed = outpostStats?.typesAllowed ?? [];
      const typesUsedByWorld = outpostStats?.typesUsedByWorld ?? {};
      const feedersOf = (nodeIndex) => collectors
        .filter(({ connectedNodes }) => connectedNodes?.some(({ index }) => index === nodeIndex));
      // What this one outpost needs to empty the node in time by retraining its own Traders or
      // Surveyors, or null when it cannot (or the node makes it already).
      const soloFix = (outpost, nodeIndex) => {
        const need = getMissingWorkers({
          ...outpost,
          connectedNodes: (outpost.connectedNodes ?? []).filter(({ index }) => index === nodeIndex)
        }, deadline, workerRateBonus, nodeDrain);
        return need != null && need.missing <= need.swappable ? need : null;
      };
      // Resources that miss the deadline and no single outpost can save. Either retraining on all
      // of their outposts together does it, or nothing short of more drain will, and a Savage
      // Stronghold is the big lever there (it pours SavageCollection times its rate in).
      const shared = resources
        .filter(({ exhausted, empty, drainRate, hoursToEmpty }) => !exhausted && !empty && drainRate > 0
          && hoursToEmpty > deadline)
        .map((node) => {
          const remaining = getNodeRemaining(node);
          const feeders = feedersOf(node.index);
          return {
            node,
            feeders,
            pooled: remaining / getRetrainedNodeDrain(node.index, collectors, workerRateBonus) <= deadline
          };
        })
        .filter(({ node, feeders, pooled }) => !pooled || !feeders.some((outpost) => soloFix(outpost, node.index) != null));
      const sharedNodes = new Set(shared.map(({ node }) => node.index));
      // Each outpost is judged node by node, on the ones it can save alone: a node it cannot (but
      // another outpost can) must not hide the ones it can. Shared resources get their own lines.
      const missing = collectors
        .map((outpost) => ({
          outpost,
          fixes: (outpost.connectedNodes ?? [])
            .filter(({ index }) => !sharedNodes.has(index))
            .map(({ index }) => soloFix(outpost, index))
            .filter(Boolean)
        }))
        .filter(({ fixes }) => fixes.length > 0)
        .map(({ outpost, fixes }) => ({
          ...pickOutpostEntry(outpost),
          workers: Math.max(...fixes.map(({ missing: workers }) => workers)),
          hoursToEmpty: Math.max(...fixes.map(({ hoursToEmpty }) => hoursToEmpty))
        }));
      const toResourceEntry = ({ node, feeders }) => ({
        index: node.index,
        rawName: node.rawName,
        world: node.world,
        hoursToEmpty: node.hoursToEmpty,
        outposts: feeders.map(pickOutpostEntry),
        strongholdsFree: Math.max(0, (typesAllowed[2] ?? 0) - (typesUsedByWorld?.[node.world]?.[2] ?? 0)),
        strongholdsUnlocked: (typesAllowed[2] ?? 0) > 0
      });
      const pooledResources = shared.filter(({ pooled }) => pooled).map(toResourceEntry);
      const strongholdResources = shared.filter(({ pooled }) => !pooled).map(toResourceEntry);
      if (missing.length > 0 || pooledResources.length > 0 || strongholdResources.length > 0) {
        royalGuardian.missingWorkers = {
          count: missing.length,
          horizon,
          beforeReset: resetHorizon != null,
          outposts: missing,
          pooledResources,
          resources: strongholdResources
        };
      }
    }

    if (rgOptions?.idleGuards?.checked || rgOptions?.parkedGuards?.checked) {
      const guardRangeBonus = outpostStats?.guardRangeBonus ?? 0;
      const guards = outposts
        // An outpost waiting on a rewire to a fresh node in reach may need its Guards to make it,
        // and idleOutposts already reports that one.
        .filter(({ mode, connectedNodes, freshNodeInReach }) => mode === 1 || !(freshNodeInReach
          && connectedNodes?.length > 0 && connectedNodes.every(({ exhausted }) => exhausted)))
        .map((outpost) => {
          const { spare, parked } = getIdleGuards(outpost, guardRangeBonus);
          // Dropping a link to an empty node only pays when nothing fresh in reach wants the slot.
          return { ...pickOutpostEntry(outpost), spare, parked: outpost.freshNodeInReach ? 0 : parked };
        });
      const idleGuards = guards.filter(({ spare }) => spare > 0);
      if (rgOptions?.idleGuards?.checked && idleGuards.length > 0) {
        royalGuardian.idleGuards = { count: idleGuards.length, surveyors, outposts: idleGuards };
      }
      // Its own option: the node refills at the reset, so acting on it is a swap and a rewire every day.
      const parkedGuards = guards.filter(({ parked }) => parked > 0);
      if (rgOptions?.parkedGuards?.checked && parkedGuards.length > 0) {
        royalGuardian.parkedGuards = { count: parkedGuards.length, surveyors, outposts: parkedGuards };
      }
    }

    // Trade/Intel run on the outpost's own slot Traders/Surveyors and Command/Military on the units
    // deployed at it - passive units from Command rank occupy no slot, so they cannot move.
    const RANK_ALERTS = [
      { option: 'tradeRank', type: 0, unitsOf: (outpost) => slotUnitsOf(outpost, 1) },
      { option: 'intelRank', type: 1, unitsOf: (outpost) => slotUnitsOf(outpost, 3) },
      { option: 'commandRank', type: 2, unitsOf: (outpost) => outpost.rankBars?.[2]?.units ?? 0 },
      { option: 'militaryRank', type: 3, unitsOf: (outpost) => outpost.rankBars?.[3]?.units ?? 0 },
      { option: 'purityRank', type: 4, unitsOf: (outpost) => outpost.rankBars?.[4]?.units ?? 0 }
    ];
    RANK_ALERTS.forEach(({ option, type, unitsOf }) => {
      if (!rgOptions?.[option]?.checked) return;
      const { value, perWorld } = rgOptions?.[option]?.props ?? {};
      const thresholdOf = (world) => Number(perWorld?.[world] ?? value ?? 1);
      // Once the rank is reached, the units still feeding the bar are the ones worth moving, so the
      // alert clears itself the moment they are.
      const reached = outposts
        .filter(({ rankBars, world }) => rankBars?.[type]?.unlocked && (rankBars?.[type]?.rank ?? 0) >= thresholdOf(world))
        .map((outpost) => ({
          ...pickOutpostEntry(outpost),
          rank: outpost.rankBars[type].rank,
          threshold: thresholdOf(outpost.world),
          units: unitsOf(outpost)
        }))
        .filter(({ units }) => units > 0);
      if (reached.length > 0) {
        const thresholds = new Set(reached.map(({ threshold }) => threshold));
        // One shared threshold reads as "reached rank N"; mixed ones are shown per outpost instead.
        royalGuardian[option] = { count: reached.length, threshold: thresholds.size === 1 ? reached[0].threshold : null, outposts: reached };
      }
    });

    if (rgOptions?.sharedNodes?.checked) {
      const horizon = rgOptions?.sharedNodes?.props?.value ?? 24;
      // A node takes at most two connections, and both spend a slot on it. If either outpost drains
      // it to its cap alone inside the horizon, the second one is buying nothing with that slot.
      const byNode = new Map();
      collectors.forEach((outpost) => (outpost.connectedNodes ?? []).forEach((node) => {
        if (node.exhausted || !(node.drainRate > 0)) return;
        byNode.set(node.index, [...(byNode.get(node.index) ?? []), { outpost, node }]);
      }));
      // Nodes have no readable name of their own (rawName is the sprite id), so the report names
      // the outposts holding the spare link - an outpost has two slots at most, and its own panel
      // shows which one to drop. Kept per outpost so a doubly-redundant one is listed once.
      const redundant = new Map();
      byNode.forEach((links) => {
        if (links.length < 2) return;
        const { node } = links[0];
        const remaining = getNodeRemaining(node);
        const soloCapable = links.filter(({ node: linked }) => linked.drainRate * horizon >= remaining);
        if (soloCapable.length === 0) return;
        // Keep the fastest of the outposts that can finish it alone; every other link is spare.
        const keeper = soloCapable.reduce((best, link) =>
          (link.node.drainRate > best.node.drainRate ? link : best), soloCapable[0]);
        // Spare only if the slot can go somewhere better: with nothing live in reach, dropping the
        // link buys the outpost nothing, so the same rule as idleOutposts and the empty-resource Spare Workers applies.
        links.filter((link) => link !== keeper && link.outpost.freshNodeInReach)
          .forEach(({ outpost }) => redundant.set(outpost.mapIndex, pickOutpostEntry(outpost)));
      });
      if (redundant.size > 0) {
        royalGuardian.sharedNodes = { count: redundant.size, horizon, outposts: [...redundant.values()] };
      }
    }

    if (rgOptions?.restockLocked?.checked && account?.royalGuardian?.outpostStats?.restockUnlocked === false) {
      royalGuardian.restockLocked = true;
    }

    if (rgOptions?.orbletMarket?.checked) {
      const selected = rgOptions?.orbletMarket?.props?.value;
      const orblets = account?.royalGuardian?.orblets ?? 0;
      const affordable = (account?.royalGuardian?.orbletMarket ?? [])
        .filter(({ name, maxed, cost }) => selected?.[orbletUpgradeKey(name)] && !maxed && orblets >= cost);
      if (affordable.length > 0) {
        royalGuardian.orbletMarket = {
          orblets,
          upgrades: affordable.map(({ index, name, level, cost }) => ({ index, name, level, cost }))
        };
      }
    }

    if (Object.keys(royalGuardian).length > 0) {
      alerts.royalGuardian = royalGuardian;
    }
  }
  if (fields?.spelunking?.checked) {
    const spelunking = {};
    if (options?.spelunking?.pageReads?.checked) {
      const currentPageReads = account?.accountOptions?.[OPT.dailyPageReads] ?? 0;
      const maxDailyPageReads = account?.spelunking?.maxDailyPageReads ?? 0;
      if (currentPageReads < maxDailyPageReads) {
        const availablePageReads = maxDailyPageReads - currentPageReads;
        spelunking.pageReads = {
          current: currentPageReads,
          max: maxDailyPageReads,
          available: availablePageReads
        };
      }
    }
    const charactersStamina = account?.spelunking?.charactersStamina ?? [];
    if (options?.spelunking?.fullStaminaCharacters?.checked) {
      const threshold = options?.spelunking?.fullStaminaCharacters?.props?.value ?? 1;
      const fullStaminaCount = charactersStamina.filter(({ isFull }) => isFull).length;
      if (fullStaminaCount >= threshold) {
        spelunking.fullStaminaCharacters = {
          count: fullStaminaCount,
          threshold
        };
      }
    }
    if (options?.spelunking?.staminaPercent?.checked) {
      const percent = Math.min(100, Math.max(1, options?.spelunking?.staminaPercent?.props?.value ?? 50));
      const threshold = options?.spelunking?.staminaPercentCharacters?.props?.value ?? 1;
      const percentCount = charactersStamina.filter(({ isFull, currentStamina, characterStamina }) => isFull
        || currentStamina >= characterStamina * percent / 100).length;
      if (percentCount >= threshold) {
        spelunking.staminaPercent = {
          count: percentCount,
          threshold,
          percent
        };
      }
    }
    if (options?.spelunking?.overstimLevel?.checked) {
      const threshold = options?.spelunking?.overstimLevel?.props?.value ?? 1;
      const overstimLevel = account?.spelunking?.overstimLevel ?? 0;
      if (overstimLevel >= threshold) {
        spelunking.overstimLevel = {
          current: overstimLevel,
          threshold
        };
      }
    }
    if (Object.keys(spelunking).length > 0) {
      alerts.spelunking = spelunking;
    }
  }
  if (fields?.legendTalents?.checked) {
    const legendTalents = {};
    if (options?.legendTalents?.pointsLeftToSpend?.checked) {
      const pointsLeftToSpend = account?.legendTalents?.pointsLeftToSpend ?? 0;
      const maxSpendable = account?.legendTalents?.maxSpendable ?? 0;
      const pointsSpent = account?.legendTalents?.pointsSpent ?? 0;
      // Only alert if there are points to spend AND the player hasn't maxed out all talents
      if (pointsLeftToSpend > 0 && pointsSpent < maxSpendable) {
        legendTalents.legendPointsLeftToSpend = pointsLeftToSpend;
      }
    }
    if (options?.legendTalents?.cheaperMasterclassUpgrades?.checked) {
      const maxUpgrades = getLegendTalentBonus(account, 23) ?? 0;
      const upgradesUsed = account?.accountOptions?.[OPT.masterclassDiscountsUsedToday] ?? 0;
      const availableUpgrades = maxUpgrades - upgradesUsed;
      if (availableUpgrades > 0) {
        legendTalents.cheaperMasterclassUpgrades = {
          available: availableUpgrades,
          used: upgradesUsed,
          max: maxUpgrades
        };
      }
    }
    if (Object.keys(legendTalents).length > 0) {
      alerts.legendTalents = legendTalents;
    }
  }
  if (fields?.zenithMarket?.checked) {
    const zenithMarket = {};
    if (options?.zenithMarket?.doubleCluster?.checked) {
      const doubleClusterUpgrade = account?.zenith?.market?.find(upgrade => upgrade?.name === 'DOUBLE_CLUSTER');
      const clusters = account?.zenith?.clusters ?? 0;
      if (doubleClusterUpgrade && (!doubleClusterUpgrade?.x3 || (doubleClusterUpgrade?.level || 0) < doubleClusterUpgrade?.x3)) {
        const cost = doubleClusterUpgrade?.cost ?? 0;
        if (clusters >= cost) {
          zenithMarket.doubleCluster = true;
        } else if (clusters + getInventoryClusters(getCachedAllItems(characters, account)).total >= cost) {
          zenithMarket.doubleCluster = 'inventory';
        }
      }
    }
    const clusterFarming = options?.zenithMarket?.clusterFarming;
    if (clusterFarming?.checked) {
      // OptionsListAccount[487] is the in-game Cluster Farming toggle (1 = on), and [488] flips to 1
      // the first time it's ever switched on. Both states are legitimate - on converts 1M statues
      // into a cluster, off keeps levelling statues - so the alert only fires for the state(s) the
      // user asked to be told about.
      const isOn = account?.accountOptions?.[OPT.clusterFarmingOn] === 1;
      const clusters = account?.zenith?.clusters ?? 0;
      const unlocked = isOn
        || clusters > 0
        || account?.accountOptions?.[OPT.clusterFarmingEverEnabled] === 1
        || account?.statueGrades?.some((grade) => grade >= 3);
      if (unlocked && clusterFarming?.props?.value?.[isOn ? 'On' : 'Off']) {
        zenithMarket.clusterFarming = isOn ? 'ON' : 'OFF';
      }
    }
    if (Object.keys(zenithMarket).length > 0) {
      alerts.zenithMarket = zenithMarket;
    }
  }
  if (fields?.construction?.checked) {
    const construction = {};
    const { jeweledCogs } = options?.construction || {};
    if (jeweledCogs?.checked) {
      const isUnlocked = isSuperbitUnlocked(account, 'Jewel_Cogs')
      const currentPulls = account?.accountOptions?.[OPT.jeweledCogPullsToday] ?? 0;
      const legendBonus = getLegendTalentBonus(account, 18) ?? 0;
      const maxPulls = Math.round(1 + legendBonus);
      if (currentPulls < maxPulls && isUnlocked) {
        construction.jeweledCogs = {
          current: currentPulls,
          max: maxPulls,
          available: maxPulls - currentPulls
        };
      }
    }
    if (Object.keys(construction).length > 0) {
      alerts.construction = construction;
    }
  }
  if (fields?.coralReef?.checked && options?.coralReef?.reefUpgrades?.checked) {
    // canAfford already excludes maxed reefs and corals not found yet
    const selected = options.coralReef.reefUpgrades.props?.value;
    const reefUpgrades = Object.entries(REEF_ICONS)
      .map(([icon, name], index) => ({ ...account?.coralReef?.reefUpgrades?.[index], icon, name }))
      .filter(({ icon, canAfford }) => canAfford && selected?.[icon])
      .map(({ icon, name, level, cost }) => ({ icon, name, level, cost }));
    if (reefUpgrades.length > 0) {
      alerts.coralReef = { reefUpgrades };
    }
  }
  if (fields?.minehead?.checked) {
    const minehead = {};
    if (options?.minehead?.dailyTries?.checked) {
      const triesLeft = account?.minehead?.dailyTriesLeft ?? 0;
      const triesMax = account?.minehead?.dailyTriesMax ?? 0;
      if (triesLeft > 0 && triesMax > 0) {
        minehead.dailyTries = { left: triesLeft, max: triesMax };
      }
    }
    if (options?.minehead?.currencyUpgrades?.checked) {
      // canAfford already excludes maxed and research-locked upgrades.
      const selected = options?.minehead?.currencyUpgrades?.props?.value;
      const affordable = MINE_CURRENCY_UPGRADE_INDICES
        .filter((index) => selected?.[`MineUpg${index}`])
        .map((index) => account?.minehead?.upgrades?.[index])
        .filter((upgrade) => upgrade?.canAfford);
      if (affordable.length > 0) {
        minehead.currencyUpgrades = affordable;
      }
    }
    if (Object.keys(minehead).length > 0) {
      alerts.minehead = minehead;
    }
  }
  if (fields?.research?.checked) {
    const research = {};
    const { insightLevel, observationRollsLeft, unspentGridPoints } = options?.research || {};
    if (insightLevel?.checked) {
      const threshold = insightLevel?.props?.value ?? 3;
      const list = account?.research?.observations?.filter(obs =>
        obs?.found && obs?.lensTypes?.includes(1) && obs?.insightLevel >= threshold
      );
      if (list?.length > 0) {
        research.insightLevel = { observations: list, threshold };
      }
    }
    if (observationRollsLeft?.checked) {
      const rollsLeft = account?.research?.dailyRollsLeft ?? 0;
      const rollsPerDay = account?.research?.rollsPerDay ?? 0;
      const allFound = account?.research?.totalOccurrencesFound >= account?.research?.occurrencesToBeFound;
      if (rollsLeft > 0 && !allFound) {
        research.observationRollsLeft = { left: rollsLeft, max: rollsPerDay };
      }
    }
    if (unspentGridPoints?.checked) {
      const free = account?.research?.gridPTSavailable ?? 0;
      // Free points with every reachable node maxed have nowhere to go
      const canSpend = account?.research?.gridSquares?.some((square) => square?.canSelect && square?.name !== 'Name' && square?.level < square?.maxLv);
      if (free > 0 && canSpend) {
        research.unspentGridPoints = free;
      }
    }
    if (Object.keys(research).length > 0) {
      alerts.research = research;
    }
  }
  if (fields?.sushiStation?.checked) {
    const sushiStation = {};
    const sushi = account?.sushiStation;
    if (sushi) {
      if (options?.sushiStation?.fuelFull?.checked) {
        const current = sushi?.fuel?.current ?? 0;
        const cap = sushi?.fuel?.cap ?? 0;
        if (cap > 0 && current >= cap) {
          sushiStation.fuelFull = { current, cap };
        }
      }
      if (options?.sushiStation?.shakerUses?.checked) {
        const shakerValues = options?.sushiStation?.shakerUses?.props?.value;
        const shakers = [
          { key: 'SushiUpg17', name: 'Salt', uses: sushi?.shakerUses?.[0] ?? 0 },
          { key: 'SushiUpg18', name: 'Pepper', uses: sushi?.shakerUses?.[1] ?? 0 },
          { key: 'SushiUpg19', name: 'Saffron', uses: sushi?.shakerUses?.[2] ?? 0 }
        ].filter(s => s.uses > 0 && shakerValues?.[s.key]);
        if (shakers.length > 0) {
          sushiStation.shakerUses = shakers;
        }
      }

      if (options?.sushiStation?.knowledgeLevelUp?.checked) {
        const ready = sushi?.knowledge
          ?.map((k, i) => ({ ...k, index: i }))
          ?.filter(k => k?.discovered && k?.xp >= k?.xpReq) ?? [];
        if (ready.length > 0) {
          sushiStation.knowledgeLevelUp = ready;
        }
      }
    }
    if (Object.keys(sushiStation).length > 0) {
      alerts.sushiStation = sushiStation;
    }
  }
  if (fields?.jellyOperator?.checked && account?.jellyOperator?.unlocked) {
    const jelly = account.jellyOperator;
    const jellyOperator = {};
    const minOperations = Math.max(1, Number(options?.jellyOperator?.operationsLeft?.props?.value) || 1);
    if (options?.jellyOperator?.operationsLeft?.checked && jelly.operationsLeft >= minOperations) {
      jellyOperator.operationsLeft = { left: jelly.operationsLeft, max: jelly.dailyOperations };
    }
    if (options?.jellyOperator?.slotsToBuy?.checked && jelly.slotPurchasesLeft > 0) {
      jellyOperator.slotsToBuy = jelly.slotPurchasesLeft;
    }
    if (options?.jellyOperator?.emptySlots?.checked && jelly.layout?.emptySlots > 0) {
      jellyOperator.emptySlots = jelly.layout.emptySlots;
    }
    // Only once the Virus cell itself is unlocked; before that the allowance can't be used.
    const virusesLeft = (jelly.layout?.virusesAllowed ?? 0) - (jelly.layout?.virusesPlaced ?? 0);
    if (options?.jellyOperator?.virusesUnplaced?.checked && jelly.cells?.[5]?.unlocked && virusesLeft > 0) {
      jellyOperator.virusesUnplaced = virusesLeft;
    }
    if (Object.keys(jellyOperator).length > 0) {
      alerts.jellyOperator = jellyOperator;
    }
  }
  if (fields?.menagerie?.checked && account?.menagerie?.unlocked) {
    const menagerie = getMenagerieAlerts(account.menagerie, options?.menagerie, account, characters);
    if (Object.keys(menagerie).length > 0) {
      alerts.menagerie = menagerie;
    }
  }
  if (fields?.clamWork?.checked) {
    const clamWork = {};
    if (options?.clamWork?.promotionAffordable?.checked) {
      const ownedPearls = account?.clamWork?.ownedPearls ?? 0;
      const promotionCost = account?.clamWork?.promotionCost ?? 0;
      // The game has no worker class cap, so affording the cost is the whole condition. The
      // cheapest promotion already costs 100k pearls, which means Clamworks is unlocked by then.
      if (promotionCost > 0 && ownedPearls >= promotionCost) {
        clamWork.promotionAffordable = {
          cost: promotionCost,
          nextClass: (account?.clamWork?.workerClass ?? 0) + 1,
          chance: account?.clamWork?.promotionChance ?? 0
        };
      }
    }
    if (Object.keys(clamWork).length > 0) {
      alerts.clamWork = clamWork;
    }
  }
  if (fields?.theButton?.checked) {
    const theButton = {};
    const { instaSkipAvailable, taskReady } = options?.theButton || {};
    const currentTask = account?.button?.currentTask;
    if (instaSkipAvailable?.checked) {
      const skipsLeft = account?.button?.instaSkipsLeft ?? 0;
      if (skipsLeft > 0 && currentTask && !currentTask.isReady) {
        theButton.instaSkipAvailable = { skipsLeft };
      }
    }
    if (taskReady?.checked && currentTask?.isReady) {
      theButton.taskReady = true;
    }
    if (Object.keys(theButton).length > 0) {
      alerts.theButton = theButton;
    }
  }
  return alerts;
};
export const areKeysOverdue = (account) => {
  const keys = account?.currencies?.KeysAll;
  const tickets = account?.currencies?.ColosseumTickets?.allTickets;

  const keysAlerts = keys?.filter(({ daysSincePickup, totalAmount }) => {
    return daysSincePickup >= 3 && totalAmount > 0;
  })
  const ticketsAlerts = tickets?.filter(({ daysSincePickup }, index) => {
    return (index === 0 || account?.finishedWorlds?.[`World${index}`]) && daysSincePickup >= 3;
  });
  return [...(keysAlerts || []), ...(ticketsAlerts || [])];
}

// The near alert adds an alert while the amount is still inside the bounds but within `percent` of one; "nearly"
// belongs only to that case, an amount past a bound is plainly below, above or outside it
export function checkBound(item, amount, lowerBound, upperBound, includeNearly, percent) {
  const lowerBand = Math.abs(lowerBound * (percent / 100));
  const upperBand = Math.abs(upperBound * (percent / 100));
  const nearly = (past) => (past ? '' : '(nearly) ');
  if (lowerBound && !upperBound) {
    const past = amount < lowerBound;
    if (past || (includeNearly && Math.abs(amount - lowerBound) <= lowerBand)) {
      return `Your amount of ${item} (${notateProgress(amount)}) is ${nearly(past)}below the bound (${notateNumber(lowerBound)})`;
    }
  }
  else if (!lowerBound && upperBound) {
    const past = amount > upperBound;
    if (past || (includeNearly && Math.abs(amount - upperBound) <= upperBand)) {
      return `Your amount of ${item} (${notateNumber(amount)}) is ${nearly(past)}above the bound (${notateNumber(upperBound)})`;
    }
  }
  else if (lowerBound && upperBound && lowerBound < upperBound) {
    const past = amount <= lowerBound || amount >= upperBound;
    if (past || (includeNearly && (amount <= lowerBound + lowerBand || amount >= upperBound - upperBand))) {
      return `Your amount of ${item} (${notateNumber(amount)}) is ${nearly(past)}outside of the configured range (${notateNumber(lowerBound)} - ${notateNumber(upperBound)})`;
    }
  }

  return null; // No alert needed
}