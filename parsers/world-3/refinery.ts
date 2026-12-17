import { cleanUnderscore, gameFill, growth } from '@utility/helpers';
import { items, randomList, refinery } from '@website-data';
import { liveEntries } from '@parsers/catalog';
import { calculateItemTotalAmount } from '@parsers/items';
import { getVialsBonusByEffect } from '@parsers/world-2/alchemy';
import { getStampNode, getStampsBonusByEffect } from '@parsers/world-1/stamps';
import { getShinyBonus } from '@parsers/world-4/breeding';
import { CONSTRUCT_MASTERY, getConstructionMasteryBonus } from '@parsers/world-3/construction';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { checkCharClass, CLASSES } from '@parsers/talents';
import { getFamilyBonusesOfActive } from '@parsers/family';
import { getVoteBonus } from '@parsers/world-2/voteBallot';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getSaltLickBonus } from '@parsers/world-3/saltLick';
import { isCompanionBonusActive } from '@parsers/misc';
import { getResearchGridBonus } from '@parsers/world-7/research';
import { getMealsBonusByEffectOrStat } from '@parsers/world-4/cooking';
import type { IdleonData, Account } from '../types';
import { NUMBERED_GROUP, additiveGroup, createBreakdown, flat, info, listGroup, multiplier, percent, productGroup } from '@parsers/breakdown';
import type { BreakdownNode, StatBreakdown } from '@parsers/breakdown';
import { saveField } from '@parsers/saveField';

export const getRefinery = (idleonData: IdleonData, storage: any[], tasks: any) => {
  const refineryRaw = saveField(idleonData, 'Refinery') || idleonData?.Refinery;
  return parseRefinery(refineryRaw, storage, tasks);
}

// Salts parked in the refinery's own slots: Refinery[1] holds the names, Refinery[2] the amounts.
// The game counts them as owned wherever it shows how much salt you have (salt lick, refinery costs).
export const getRefineryStorage = (refineryRaw: any[]) => {
  const refineryStorageQuantityRaw = refineryRaw?.[2];
  return (refineryRaw?.[1] ?? []).reduce((res: any[], saltName: any, index: number) => saltName !== 'Blank' ? [...res, {
    rawName: saltName,
    name: items[saltName]?.displayName,
    amount: refineryStorageQuantityRaw?.[index],
    owner: 'refinery'
  }] : res, []);
}

const parseRefinery = (refineryRaw: any[], storage: any[], tasks: any) => {
  const refineryStorage = getRefineryStorage(refineryRaw);
  const combinedStorage = [...(storage || []), ...(refineryStorage || [])];
  const refinerySaltTaskLevel = tasks?.[2]?.[2]?.[6] ?? 0;
  const refineryCatalog = Object.entries(refinery).map(([name, value]: [string, any]) => ({ rawName: name, ...value }));
  const unlockedSaltCount = refineryRaw?.[0]?.[0] ?? 0;
  const saltsArray = liveEntries<any>(refineryCatalog).map(({ entry, index }) => {
    const { rawName: name, saltName, cost } = entry;
    const unlocked = index < unlockedSaltCount;
    const salt = unlocked ? refineryRaw?.[3 + index] : undefined;
    const [refined = 0, rank = 0, , active = 0, autoRefinePercentage = 0] = salt ?? [];
    const componentsWithTotalAmount = cost?.map((item: any) => {
      let amount = calculateItemTotalAmount(combinedStorage, item?.name, true);
      return {
        ...item,
        totalAmount: amount
      }
    })
    return {
      saltName,
      cost: componentsWithTotalAmount,
      rawName: name,
      powerCap: getPowerCap(rank),
      refined,
      rank,
      active,
      autoRefinePercentage,
      unlocked
    };
  });

  return {
    salts: saltsArray,
    refinerySaltTaskLevel,
    timePastCombustion: refineryRaw?.[0]?.[1],
    timePastSynthesis: refineryRaw?.[0]?.[2],
    timePastPolymerize: refineryRaw?.[0]?.[3],
    totalLevels: saltsArray?.slice(0, 6)?.reduce((sum: any, { rank }: any) => sum + rank, 0),
    refineryStorage
  }
}

// game: "PowerCAP"
export const getPowerCap = (rank: number) => {
  const powerCap = randomList[18];
  return parseFloat(String(Math.max(Number(powerCap?.[Math.min(rank, powerCap?.length - 2)]), 25)))
}

const MAX_POWER_PER_CYCLE = 25e4;

// game: "PowerPerCycle"
export const getPowerPerCycle = (rank: number, account: Account | null = null) => {
  const companionBonus = isCompanionBonusActive(account, 35) ? account?.companions?.list?.at(35)?.bonus : 0;
  return Math.floor(Math.min(MAX_POWER_PER_CYCLE, Math.pow(rank, 1.3) * (1 + (companionBonus ?? 0))));
}

export const getPowerPerCycleBreakdown = (rank: number, account: Account | null) => {
  const companionBonus = isCompanionBonusActive(account, 35) ? account?.companions?.list?.at(35)?.bonus : 0;
  return createBreakdown('Power per cycle', getPowerPerCycle(rank, account), [
    flat(`Rank ${rank}`, Math.pow(rank, 1.3)),
    multiplier('Panda (Companion)', 1 + (companionBonus ?? 0))
  ], { max: MAX_POWER_PER_CYCLE, round: 'floor' });
};

// The rank at which power per cycle hits its cap - ranking past it only raises the salt's cost.
const getMaxUsefulRank = (account: Account | null = null) => {
  const companionBonus = isCompanionBonusActive(account, 35) ? account?.companions?.list?.at(35)?.bonus : 0;
  return Math.ceil(Math.pow(MAX_POWER_PER_CYCLE / (1 + (companionBonus ?? 0)), 1 / 1.3));
}

export const hasMissingMats = (saltIndex: number, rank: number, cost: any[], account: Account) => {
  return cost?.filter(({
                         rawName,
                         quantity,
                         totalAmount
                       }) => totalAmount < Math.floor(Math.pow(rank, (rawName?.includes('Refinery') &&
    saltIndex <= account?.refinery?.refinerySaltTaskLevel) ? 1.3 : 1.5)) * quantity)
}

export const getRefineryCycleBonuses = (account: Account, characters: any[]) => {
  const { alchemy, saltLick, charactersLevels, breeding } = account;
  const vials = alchemy?.vials;
  const redMaltVial = getVialsBonusByEffect(vials, 'Refinery_Cycle_Speed');
  const saltLickUpgrade = getSaltLickBonus(saltLick, 2);
  const sigilRefinerySpeed = alchemy?.p2w?.sigils?.find((sigil: any) => sigil?.name === 'PIPE_GAUGE')?.bonus || 0;
  const stampRefinerySpeed = getStampsBonusByEffect(account, 'Faster_refinery_cycles');
  const shinyRefineryBonus = getShinyBonus(breeding?.pets, 'Faster_Refinery_Speed');
  const constructionMastery = getConstructionMasteryBonus(account, CONSTRUCT_MASTERY.REFINERY_SPEED);
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Refinery_Speed')?.bonus ?? 0;
  // FamBonusQTYs[24]: buffed by the account's best THE_FAMILY_GUY, whoever is played
  const amplifiedFamilyBonus = getFamilyBonusesOfActive(charactersLevels, characters)?.[CLASSES.Divine_Knight] ?? 0;
  const voteBonus = getVoteBonus(account, 33);
  const researchGridBonus1 = getResearchGridBonus(account, 49, 0);

  const bonusBreakdown = [
    percent('Red Malt (Vial)', redMaltVial),
    percent('Salt lick', saltLickUpgrade),
    percent('Family', amplifiedFamilyBonus),
    percent('Pipe Gauge (Sigil)', sigilRefinerySpeed),
    getStampNode(account, { effect: 'Faster_refinery_cycles' }, stampRefinerySpeed),
    percent('Shinies', shinyRefineryBonus),
    percent('Construction mastery', constructionMastery),
    percent('Arcade', arcadeBonus),
    percent('Vote', voteBonus),
    percent('Polymer Refinery (Research)', researchGridBonus1)
  ]
  return {
    bonusBreakdown,
    bonus: redMaltVial + saltLickUpgrade + amplifiedFamilyBonus
      + sigilRefinerySpeed + stampRefinerySpeed + shinyRefineryBonus
      + constructionMastery + arcadeBonus + voteBonus + researchGridBonus1
  }
}
// Seconds per cycle before any speed bonus
const REFINERY_BASE_CYCLE_TIMES = { combustion: 900, synthesis: 3600, polymerize: 14400 * 25 };

// Exported so one alert evaluation can compute the stamp/shiny/vial/talent stack once and feed it
// to both getSaltMatsTimeLeft and getSaltsBalance.
export const getRefineryCycleTimes = (account: Account, characters: any[]) => computeRefineryCycleTimes(account, characters);

const computeRefineryCycleTimes = (account: Account, characters: any[]) => {
  const { bonus, bonusBreakdown } = getRefineryCycleBonuses(account, characters);
  const legendBonus = getLegendTalentBonus(account, 19);
  const labCycleBonus = account?.lab?.labBonuses?.find((bonus: any) => bonus.name === 'Gilded_Cyclical_Tubing')?.active
    ? 3
    : 1;
  const mealBonus = getMealsBonusByEffectOrStat(account, null, 'PolyRefSpd');
  const researchGridBonus = getResearchGridBonus(account, 48, 0);
  const baseSpeedFactor = (1 + bonus / 100) * labCycleBonus * (1 + legendBonus / 100);
  return {
    bonus,
    bonusBreakdown,
    legendBonus,
    labCycleBonus,
    mealBonus,
    researchGridBonus,
    combustionTime: REFINERY_BASE_CYCLE_TIMES.combustion / baseSpeedFactor,
    synthesisTime: REFINERY_BASE_CYCLE_TIMES.synthesis / baseSpeedFactor,
    polymerizeTime: REFINERY_BASE_CYCLE_TIMES.polymerize / (baseSpeedFactor * (1 + (researchGridBonus + mealBonus) / 100))
  };
}

export const getRefineryCycles = (account: Account, characters: any[], lastUpdated: number) => {
  const {
    bonusBreakdown,
    legendBonus,
    labCycleBonus,
    mealBonus,
    researchGridBonus,
    combustionTime,
    synthesisTime,
    polymerizeTime
  } = computeRefineryCycleTimes(account, characters);
  const squires = characters?.filter((character) => checkCharClass(character?.class, CLASSES.Squire) || checkCharClass(character?.class, CLASSES.Divine_Knight));
  const squiresDataTemp = squires.reduce((res, character) => {
    const { name, talents, cooldowns, afkTime } = character;
    const refineryThrottle = talents?.[2]?.orderedTalents.find((talent: any) => talent?.name === 'REFINERY_THROTTLE');
    let cyclesNum = 0;
    if (refineryThrottle?.maxLevel > 0) {
      cyclesNum = growth(refineryThrottle?.funcX, refineryThrottle?.maxLevel, refineryThrottle?.x1, refineryThrottle?.x2) || 0;
    }

    const timePassed = (new Date().getTime() - afkTime) / 1000;
    // The saved cooldown already has every reduction applied when the skill was cast
    const actualCd = (cooldowns?.[130] ?? 0) - timePassed;
    return {
      squiresCycles: res?.squiresCycles + cyclesNum,
      squiresCooldowns: [...res?.squiresCooldowns, {
        name,
        cooldown: actualCd < 0 ? actualCd : new Date().getTime() + (actualCd * 1000)
      }]
    };
  }, { squiresCycles: 0, squiresCooldowns: [] });
  const timePassed = (new Date().getTime() - (lastUpdated ?? 0)) / 1000;
  const speedLines = [
    additiveGroup(NUMBERED_GROUP, bonusBreakdown),
    multiplier('Gilded Cyclical Tubing (Lab)', labCycleBonus),
    multiplier('Legend talent', 1 + legendBonus / 100)
  ];
  // The cycle time is the base time over the speed, rounded up to whole seconds
  const cycleBreakdown = (name: string, baseTime: number, time: number, extraSpeed: BreakdownNode[] = []) =>
    createBreakdown(`${name} cycle time`, Math.ceil(time), [
      flat('Base time', baseTime),
      productGroup('Refinery speed', [...speedLines, ...extraSpeed])
    ], { combine: 'divide', round: 'ceil' });
  const combustion = {
    name: 'Combustion',
    time: Math.ceil(combustionTime),
    timePast: (account?.refinery?.timePastCombustion ?? 0) + timePassed,
    breakdown: cycleBreakdown('Combustion', REFINERY_BASE_CYCLE_TIMES.combustion, combustionTime)
  };
  const synthesis = {
    name: 'Synthesis',
    time: Math.ceil(synthesisTime),
    timePast: (account?.refinery?.timePastSynthesis ?? 0) + timePassed,
    breakdown: cycleBreakdown('Synthesis', REFINERY_BASE_CYCLE_TIMES.synthesis, synthesisTime)
  }
  const polymerize = {
    name: 'Polymerize',
    time: Math.ceil(polymerizeTime),
    timePast: (account?.refinery?.timePastPolymerize ?? 0) + timePassed,
    breakdown: cycleBreakdown('Polymerize', REFINERY_BASE_CYCLE_TIMES.polymerize, polymerizeTime, [
      additiveGroup('Polymerize-only bonuses', [
        percent('Materials Science (Research)', researchGridBonus),
        percent('Tasty Treat (Meal)', mealBonus)
      ])
    ])
  }
  return {
    ...squiresDataTemp,
    cycles: [combustion, synthesis, polymerize]
  };
}

export const calcTimeToRankUp = (account: Account, characters: any[], _lastUpdated: number, refineryData: any, includeSquireCycles: boolean, rank: number, powerCap: number, refined: number, index: number) => {
  const { combustionTime, synthesisTime, polymerizeTime } = computeRefineryCycleTimes(account, characters);
  const powerPerCycle = getPowerPerCycle(rank, account);
  const cycleTime = index <= 2 ? combustionTime : index <= 5 ? synthesisTime : polymerizeTime;
  // Refinery Throttle only fills the Combustion and Synthesis tabs, never Polymerize
  const cyclesPerDay = (24 * 60 * 60 / cycleTime)
    + (includeSquireCycles && index <= 5
    ? (refineryData?.squiresCycles ?? 0)
    : 0);
  // The game rounds the remaining cycles and clamps power to the cap, so a salt within half a
  // cycle of its cap never refines again: it waits for a manual rank up.
  const cyclesLeft = Math.max(0, Math.round((powerCap - refined) / Math.max(powerPerCycle, 1)));
  const timeLeft = cyclesLeft / cyclesPerDay * 24;
  const totalTime = ((powerCap - 0) / powerPerCycle) / cyclesPerDay * 24;
  return {
    timeLeft: new Date().getTime() + (timeLeft * 3600 * 1000),
    totalTime: new Date().getTime() + (totalTime * 3600 * 1000),
    ready: cyclesLeft === 0
  };
};

export const calcCost = (refinery: any, rank: number, quantity: number, item: string, index: number) => {
  const isSalt = item?.includes('Refinery');
  return Math.floor(Math.pow(rank, (isSalt && index <= refinery?.refinerySaltTaskLevel) ? 1.3 : 1.5)) * quantity;
};

// The game ceils cycle times (CycleInitialTime), and at high refinery speed that rounding is a
// meaningful slice of the cycle - round the same way so output and cost land on the game's rates.
// game: "CycleInitialTime"
const getSaltCycleTime = (index: number, cycleTimes: any) => Math.ceil(index <= 2
  ? cycleTimes?.combustionTime
  : index <= 5 ? cycleTimes?.synthesisTime : cycleTimes?.polymerizeTime);

// Largest rank, up to rankCap, whose per-cycle cost still fits in what feeds it in that time.
// The cap bounds the search too: past 2^53 a rank + 1 is the same number, so stepping never ends.
const solveMaxRank = (allowedCostPerCycle: number, quantity: number, scaling: number, rankCap: number) => {
  if (!(quantity > 0) || !(allowedCostPerCycle > 0)) return 0;
  // Tolerance for salts on different cycle lengths, where the allowance is still a float ratio.
  const allowed = allowedCostPerCycle + 1e-9;
  const costFor = (rank: number) => Math.floor(Math.pow(rank, scaling)) * quantity;
  let rank = Math.min(rankCap, Math.floor(Math.pow(allowed / quantity, 1 / scaling)));
  while (rank < rankCap && costFor(rank + 1) <= allowed) rank++;
  while (rank > 0 && costFor(rank) > allowed) rank--;
  return rank;
}

// Lowest rank whose power per cycle covers this much, or null past the power cap: solveMaxRank from the feeder's side.
const solveFeederRank = (neededPerCycle: number, account: Account, rankCap: number) => {
  const covers = (rank: number) => getPowerPerCycle(rank, account) + 1e-9 >= neededPerCycle;
  if (!covers(rankCap)) return null;
  let low = 1;
  let high = rankCap;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (covers(middle)) high = middle;
    else low = middle + 1;
  }
  return low;
}

const NEXT_RANKS_SHOWN = 10;
const commaRank = (rank: number) => gameFill(rank, 'Comma', { whole: true });

export interface SaltBalance {
  index: number;
  rawName: string;
  saltName: string;
  rank: number;
  unlocked: boolean;
  active: number;
  autoRefinePercentage: number;
  outputPerHour: number;
  consumedPerHour: number;
  balancePerHour: number;
  isDeficit: boolean;
  outputMaxed: boolean;
  // Lower of the salt limit and every printer limit.
  maxSafeRank: number;
  saltMaxSafeRank: number;
  // What maxSafeRank is the lowest of, for the drawer its value opens; null when nothing limits it.
  maxSafeRankBreakdown: StatBreakdown | null;
  printerLimits: PrinterLimit[];
  limitedBy: { rawName: string; name: string; isPrinter: boolean; active?: boolean } | null;
}

export interface PrinterLimit {
  rawName: string;
  name: string;
  printedPerHour: number;
  neededPerHour: number;
  maxRank: number;
}

// Printer samples are per-hour rates; only the slots currently printing count.
const getPrintedPerHour = (account: Account) => ((account as any)?.printer ?? []).reduce((res: Record<string, number>, slots: any[]) => {
  (slots ?? []).forEach(({ item, active, boostedValue }: any) => {
    if (!active || !item || item === 'Blank') return;
    res[item] = (res[item] ?? 0) + (boostedValue ?? 0);
  });
  return res;
}, {});

// Each salt is fuelled by the one before it in the chain, so ranking a salt up raises what it
// drains from its predecessor. Compares both sides per hour to find the rank where that flips.
// Printed inputs cap the rank the same way, but only for materials the printer is actually printing:
// a stockpiled material has no rate to compare against, and the fuel timer covers it.
export const getSaltsBalance = (account: Account, characters: any[], precomputedCycleTimes?: any): SaltBalance[] => {
  const salts: any[] = account?.refinery?.salts ?? [];
  const cycleTimes = precomputedCycleTimes ?? computeRefineryCycleTimes(account, characters);
  const maxUsefulRank = getMaxUsefulRank(account);
  const saltTaskLevel = account?.refinery?.refinerySaltTaskLevel ?? 0;
  const printedPerHour = getPrintedPerHour(account);

  return salts.reduce((res: SaltBalance[], salt: any, index: number) => {
    const { rawName, saltName, rank, cost, active, autoRefinePercentage, unlocked } = salt;
    const cycleTime = getSaltCycleTime(index, cycleTimes);
    const powerPerCycle = getPowerPerCycle(rank, account);
    const outputPerHour = unlocked && active ? powerPerCycle * 3600 / cycleTime : 0;

    const nextSalt = salts?.[index + 1];
    const nextSaltCost = nextSalt?.cost?.find((item: any) => item?.rawName === rawName);
    const consumedPerHour = unlocked && nextSalt?.unlocked && nextSalt?.active && nextSaltCost
      ? calcCost(account?.refinery, nextSalt?.rank, nextSaltCost?.quantity, nextSaltCost?.rawName, index + 1)
      * 3600 / getSaltCycleTime(index + 1, cycleTimes)
      : 0;

    const previous = res?.[index - 1];
    const previousCost = cost?.find((item: any) => item?.rawName === salts?.[index - 1]?.rawName);
    let saltMaxSafeRank = rank;
    if (unlocked) {
      // Per cycle, not via the per-hour rate: the round trip turns an exact 8 into 7.999... and
      // rejects a rank whose cost lands exactly on the previous salt's output.
      // Assumes the previous salt is turned on: a feeder toggled off would otherwise cap this at 0.
      const allowedCostPerCycle = previous?.unlocked
        ? getPowerPerCycle(salts?.[index - 1]?.rank, account) * cycleTime / getSaltCycleTime(index - 1, cycleTimes)
        : 0;
      saltMaxSafeRank = previousCost
        ? solveMaxRank(allowedCostPerCycle, previousCost?.quantity, index <= saltTaskLevel ? 1.3 : 1.5, maxUsefulRank)
        : maxUsefulRank;
    }

    const printerLimits: PrinterLimit[] = unlocked ? (cost ?? []).reduce((res: PrinterLimit[], item: any) => {
      const printed = printedPerHour[item?.rawName] ?? 0;
      if (item?.rawName?.includes('Refinery') || !(printed > 0)) return res;
      return [...res, {
        rawName: item?.rawName,
        name: item?.name,
        printedPerHour: printed,
        neededPerHour: calcCost(account?.refinery, rank, item?.quantity, item?.rawName, index) * 3600 / cycleTime,
        maxRank: solveMaxRank(printed * cycleTime / 3600, item?.quantity, 1.5, maxUsefulRank)
      }];
    }, []) : [];

    const tightestPrinter = printerLimits.reduce((min: PrinterLimit | null, limit) =>
      !min || limit.maxRank < min.maxRank ? limit : min, null);
    const previousSalt = salts?.[index - 1];
    const maxSafeRank = tightestPrinter && tightestPrinter.maxRank < saltMaxSafeRank
      ? tightestPrinter.maxRank
      : saltMaxSafeRank;
    const outputMaxed = powerPerCycle >= MAX_POWER_PER_CYCLE;

    // What each rank past the safe one still lacks: the rank the salt above has to reach, then each material the
    // printer makes too little of. A salt already past its limit starts at its own rank, what ends its deficit.
    const nextRanks: BreakdownNode[] = [];
    const firstNextRank = Math.max(rank, maxSafeRank + 1);
    let target = firstNextRank;
    while (nextRanks.length < NEXT_RANKS_SHOWN && target <= maxUsefulRank) {
      const feederCycles = cycleTime / getSaltCycleTime(index - 1, cycleTimes);
      const feederRank = previousCost
        ? solveFeederRank(calcCost(account?.refinery, target, previousCost?.quantity, previousCost?.rawName, index) / feederCycles, account, maxUsefulRank)
        : 0;
      // Even a capped salt above can't feed this rank, nor any after it
      if (feederRank === null) break;
      const shortPrints = printerLimits.filter(({ maxRank }) => target > maxRank);
      const needs = [
        ...(target > saltMaxSafeRank ? [`${cleanUnderscore(previousSalt?.saltName)} rank ${commaRank(feederRank)}`] : []),
        ...shortPrints.map(({ name, rawName }) => {
          const quantity = cost?.find((item: any) => item?.rawName === rawName)?.quantity;
          const perHour = calcCost(account?.refinery, target, quantity, rawName, index) * 3600 / cycleTime;
          return `${cleanUnderscore(name)} ${gameFill(perHour, 'Big')}/hr`;
        })
      ];
      // One rank of the salt above can feed several of this one: they share a line. A print rate differs per rank.
      const lastRank = shortPrints.length ? target : Math.max(target, Math.min(
        solveMaxRank(getPowerPerCycle(feederRank, account) * feederCycles, previousCost?.quantity, index <= saltTaskLevel ? 1.3 : 1.5, maxUsefulRank),
        ...printerLimits.map(({ maxRank }) => maxRank)));
      nextRanks.push(info(lastRank > target ? `Rank ${commaRank(target)} to ${commaRank(lastRank)}` : `Rank ${commaRank(target)}`, target, {
        formatted: needs[0],
        ...(needs.length > 1 ? { note: `Also needs ${needs.slice(1).join(', ')}` } : {})
      }));
      target = lastRank + 1;
    }
    // What maxSafeRank is the lowest of, as the breakdown its value opens (Info board): the salt above, then each
    // material the printer makes.
    const maxSafeRankBreakdown = unlocked && !outputMaxed && (previousCost || printerLimits.length)
      ? createBreakdown('Max safe rank', maxSafeRank, [
        ...(previousCost ? [flat(cleanUnderscore(previousSalt?.saltName) ?? '', saltMaxSafeRank)] : []),
        ...printerLimits.map(({ name, printedPerHour, neededPerHour, maxRank }) => flat(cleanUnderscore(name) ?? '', maxRank, {
          note: `Printing ${gameFill(printedPerHour, 'Big')}/hr, needs ${gameFill(neededPerHour, 'Big')}/hr`
        })),
        ...(nextRanks.length ? [listGroup('Next ranks', nextRanks, {
          formatted: `${commaRank(firstNextRank)} to ${commaRank(target - 1)}`,
          note: `What each rank needs to run without a deficit${previousCost ? `. ${cleanUnderscore(previousSalt?.saltName)} is rank ${commaRank(previousSalt?.rank)} now` : ''}`
        })] : [])
      ], { combine: 'min' })
      : null;
    const limitedBy = tightestPrinter && tightestPrinter.maxRank < saltMaxSafeRank
      ? { rawName: tightestPrinter.rawName, name: tightestPrinter.name, isPrinter: true }
      : previousCost
        ? { rawName: previousSalt?.rawName, name: previousSalt?.saltName, isPrinter: false, active: !!previousSalt?.active }
        : null;

    return [...res, {
      index,
      rawName,
      saltName,
      rank,
      unlocked,
      active,
      autoRefinePercentage,
      outputPerHour,
      consumedPerHour,
      balancePerHour: outputPerHour - consumedPerHour,
      isDeficit: consumedPerHour > outputPerHour,
      outputMaxed,
      maxSafeRank,
      saltMaxSafeRank,
      maxSafeRankBreakdown,
      printerLimits,
      limitedBy
    }];
  }, []);
}

export const calcResourceToRankUp = (rank: number, refined: number, powerCap: number, itemCost: number, account: Account | null) => {
  const powerPerCycle = getPowerPerCycle(rank, account);
  const remainingProgress = powerCap - refined;
  return (remainingProgress / powerPerCycle) * itemCost;
}


export interface SaltMatTimeLeft {
  rawName: string;
  hoursLeft: number;
}

export interface SaltMatsTimeLeft {
  rawName: string;
  hoursLeft: number;
  mats: SaltMatTimeLeft[];
}

// How long each running salt can keep cycling before one of its inputs runs dry. A material fed by
// another salt or by the 3D Printer only drains by the difference between the rates, the same
// per-hour model getSaltsBalance compares with.
export const getSaltMatsTimeLeft = (account: Account, characters: any[], precomputedCycleTimes?: any): SaltMatsTimeLeft[] => {
  const salts: any[] = account?.refinery?.salts ?? [];
  const cycleTimes = precomputedCycleTimes ?? computeRefineryCycleTimes(account, characters);
  const printedPerHour = getPrintedPerHour(account);

  return salts.reduce((res: SaltMatsTimeLeft[], salt: any, index: number) => {
    const { rawName, rank, cost, active, unlocked } = salt;
    // An idle salt consumes nothing, so it has no depletion time at all.
    if (!unlocked || !active) return res;
    const cycleTime = getSaltCycleTime(index, cycleTimes);
    if (!(cycleTime > 0)) return res;

    const mats = (cost ?? []).map((item: any) => {
      const totalAmount = item?.totalAmount ?? 0;
      const drainPerHour = calcCost(account?.refinery, rank, item?.quantity, item?.rawName, index) * 3600 / cycleTime;
      const producerIndex = salts.findIndex((producer: any) => producer?.rawName === item?.rawName);
      const producer = producerIndex >= 0 ? salts[producerIndex] : null;
      // A salt outputs `powerPerCycle` of its own item each cycle, which is the unit the next salt's
      // cost is priced in.
      const saltIncomePerHour = producer?.unlocked && producer?.active
        ? getPowerPerCycle(producer?.rank, account) * 3600 / getSaltCycleTime(producerIndex, cycleTimes)
        : 0;
      const incomePerHour = saltIncomePerHour + (printedPerHour[item?.rawName] ?? 0);
      const netPerHour = drainPerHour - incomePerHour;
      return {
        rawName: item?.rawName,
        hoursLeft: netPerHour > 0 ? totalAmount / netPerHour : Infinity
      };
    });

    const hoursLeft = mats.length > 0 ? Math.min(...mats.map(({ hoursLeft }: SaltMatTimeLeft) => hoursLeft)) : Infinity;
    // Nothing is depleting - income covers every input - so there is no countdown to show.
    if (!isFinite(hoursLeft)) return res;

    return [...res, { rawName, hoursLeft, mats }];
  }, []);
};

// Inputs of a running salt that the 3D Printer prints at least as fast as the salt uses them. The
// stock can still hit zero between printer collects, but it never falls behind.
export const getPrinterCoveredMats = (account: Account, characters: any[], precomputedCycleTimes?: any): Record<string, string[]> => {
  const salts: any[] = account?.refinery?.salts ?? [];
  const cycleTimes = precomputedCycleTimes ?? computeRefineryCycleTimes(account, characters);
  const printedPerHour = getPrintedPerHour(account);

  return salts.reduce((res: Record<string, string[]>, salt: any, index: number) => {
    const { rawName, rank, cost, active, unlocked } = salt;
    if (!unlocked || !active) return res;
    const cycleTime = getSaltCycleTime(index, cycleTimes);
    if (!(cycleTime > 0)) return res;
    const covered = (cost ?? []).filter((item: any) => {
      const printed = printedPerHour[item?.rawName] ?? 0;
      return printed > 0 && printed >= calcCost(account?.refinery, rank, item?.quantity, item?.rawName, index) * 3600 / cycleTime;
    }).map(({ rawName: matName }: any) => matName);
    return covered.length > 0 ? { ...res, [rawName]: covered } : res;
  }, {});
};
