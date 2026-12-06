import { getBoatUpgradeCostAt, getBoatUpgradeCostType, getCaptainExpReq } from '@parsers/world-5/sailing';

// Sailing optimizer: which island each boat sails to and which captain it carries, for one goal. Works on
// sailing.optimizer (parsers/world-5/sailing.ts), which holds each boat with its captain taken out.
//
// Game rules it rests on (N.js):
// - a trip takes distance / speed, never less than the minimum travel time; speed past that is wasted
// - a chest rolls a tier; it drops 1 + min(4, tier) + achievement 300 times, each drop worth the boat's loot times
//   the tier's multi; each drop is Gold Bars half the time, else the island's treasure (rare 5% of the time)
// - each artifact the island can still roll is found when chance / threshold beats a roll
// - every trip gives its captain the island's EXP per trip times the captain EXP multi
// - a cloud trip brings no chest and no EXP: it adds distance x cloud bonus to the island's cloud progress
// - changing a boat's island restarts its trip

export type SailingGoal = 'boatLevels' | 'artifacts' | 'captainExp' | 'clouds' | 'treasure';

export interface SailingOptimizerOptions {
  goal: SailingGoal;
  hours: number;
  // Treasure index for the 'treasure' goal (0 = Gold Bars)
  treasure?: number;
  changeIslands?: boolean;
  changeCaptains?: boolean;
  keepBoats?: number[];
  keepCloudTrips?: boolean;
}

const TIER_THRESHOLDS = [0.2, 0.04, 0.006, 23e-5, 1e-8];
const tierMultis = (tier: number) => tier === 5 ? { treasure: 20, artifact: 30 } : { treasure: Math.pow(1.85, tier), artifact: Math.pow(1.4, tier) };
// The highest treasure an upgrade costs (BoatUpgCostType's cap)
const LAST_COST_TYPE = 30;
const MAX_MOVES = 40;

const tierOdds = (rareScale: number) => {
  const atLeast = [1, ...TIER_THRESHOLDS.map((threshold) => Math.min(1, threshold * rareScale)), 0];
  return [0, 1, 2, 3, 4, 5].map((tier) => Math.max(0, atLeast[tier] - atLeast[tier + 1]));
};

// game: SailzDN2, the chance a chest finds any of the island's artifacts
const artifactChance = (chance: number, thresholds: number[]) => {
  if (!thresholds.length) return 0;
  const miss = thresholds.reduce((res, threshold) => res * Math.max(0, 1 - chance / threshold), 1);
  return Math.max(0, Math.min(1, 1 - miss));
};

// Treasures an island drops: its common one, then its rare one
export const islandTreasures = (islandIndex: number) => [1 + 2 * islandIndex, 2 + 2 * islandIndex];

// The islands whose treasure no boat upgrade costs: players send boats there for the artifacts
export const isArtifactOnlyIsland = (islandIndex: number) => islandTreasures(islandIndex)[0] > LAST_COST_TYPE;

export const prepareSailingOptimizer = (input: any) => {
  const { boats = [], captains = [], islands = [], minimumTravelTime = 120, extraDrops = 0, rareTreasureChance = 0.05, arrowhead = 0, captainExpMulti = 1 } = input ?? {};
  const cache = new Map<string, any>();
  // One boat's yield per hour with a captain, on an island, chest trip or cloud trip
  const boatYield = (boatIndex: number, captainIndex: number, islandIndex: number, cloud: boolean) => {
    const key = `${boatIndex}|${captainIndex}|${islandIndex}|${cloud ? 1 : 0}`;
    const hit = cache.get(key);
    if (hit) return hit;
    const boat = boats[boatIndex];
    const island = islands[islandIndex];
    const bonus = captains[captainIndex]?.bonuses ?? {};
    let result: any = { trips: 0, treasure: null, artifacts: 0, exp: 0, cloud: 0, speedCapped: false };
    if (boat && island?.distance > 0) {
      const rawSpeed = boat.speedBase * (1 + (bonus.speed ?? 0) / 100);
      const speedCap = island.distance * 60 / minimumTravelTime;
      const speed = Math.min(rawSpeed, speedCap);
      const trips = speed / island.distance;
      result.speedCapped = rawSpeed >= speedCap;
      if (cloud) {
        result = { ...result, trips, cloud: trips * (1 + (bonus.cloud ?? 0) / 100) * island.distance };
      } else {
        const loot = boat.lootBase * (1 + (bonus.loot ?? 0) / 100);
        const odds = tierOdds(1 + ((bonus.rare ?? 0) + arrowhead) / 200);
        const multi = Math.max(1, Math.max(1, 1 + (boat.artifactAdditive + (bonus.artifact ?? 0)) / 100) * boat.artifactProduct);
        let perChest = 0;
        let finds = 0;
        odds.forEach((chance, tier) => {
          const { treasure, artifact } = tierMultis(tier);
          perChest += chance * treasure * (1 + Math.min(4, tier) + extraDrops);
          finds += chance * artifactChance(multi * artifact, island.artifactThresholds ?? []);
        });
        const perHour = trips * loot * perChest;
        const [common, rare] = islandTreasures(islandIndex);
        result = {
          ...result,
          trips,
          treasure: [[0, perHour / 2], [common, perHour / 2 * (1 - rareTreasureChance)], [rare, perHour / 2 * rareTreasureChance]],
          artifacts: trips * finds,
          exp: trips * (island.expPerTrip ?? 0) * captainExpMulti
        };
      }
    }
    cache.set(key, result);
    return result;
  };
  return { input, boatYield };
};

// Hours each boat sails over the plan. A boat that keeps its island also finishes the trip it is on, worth the share
// of a trip it has sailed, at most the plan's own hours (a trip that long would not finish in it); one that changes
// island starts from zero (the game resets its distance).
const boatHours = (state: any, prepared: any, hours: number) => state.map(({ captain, island, cloud }: any, boatIndex: number) => {
  if (island < 0 || !(hours > 0)) return 0;
  const start = prepared.input.boats?.[boatIndex];
  if (!start || start.island !== island || !!start.cloud !== !!cloud) return hours;
  const distance = prepared.input.islands?.[island]?.distance ?? 0;
  const { trips } = prepared.boatYield(boatIndex, captain, island, cloud);
  return distance > 0 && trips > 0 ? hours + Math.min(hours, Math.min(1, (start.progress ?? 0) / distance) / trips) : hours;
});

// Treasure the fleet brings in over the plan, by type
const incomeOf = (state: any, prepared: any, hours: number) => {
  const sailed = boatHours(state, prepared, hours);
  const income: number[] = [];
  state.forEach(({ captain, island, cloud }: any, boatIndex: number) => {
    if (island < 0) return;
    const { treasure } = prepared.boatYield(boatIndex, captain, island, cloud);
    (treasure ?? []).forEach(([type, amount]: [number, number]) => {
      income[type] = (income[type] ?? 0) + amount * sailed[boatIndex];
    });
  });
  return income;
};

// Levels bought over the plan with one treasure: always the cheapest next level among the upgrades it pays for.
// Income is today's: levels bought along the way don't raise it.
const levelsFromTreasure = (amount: number, upgrades: { level: number, type: number }[], costReduction: number) => {
  if (!upgrades.length) return 0;
  const levels = upgrades.map(({ level }) => level);
  let left = amount;
  let bought = 0;
  for (let step = 0; step < 5000; step++) {
    let pick = 0;
    let cost = Infinity;
    upgrades.forEach(({ type }, index) => {
      const next = getBoatUpgradeCostAt(type, levels[index], costReduction);
      if (next < cost) {
        cost = next;
        pick = index;
      }
    });
    if (!(cost <= left)) return bought + Math.max(0, left) / cost;
    left -= cost;
    levels[pick] += 1;
    bought += 1;
  }
  return bought;
};

// Levels a captain gains from this much EXP, with the progress into the next one as the fraction
export const captainLevelsFromExp = (captain: any, exp: number) => {
  const startLevel = captain?.level ?? 0;
  const startFraction = (captain?.exp ?? 0) / getCaptainExpReq({ level: startLevel });
  let level = startLevel;
  let have = (captain?.exp ?? 0) + exp;
  for (let step = 0; step < 200; step++) {
    const need = getCaptainExpReq({ level });
    if (!(have >= need)) return level - startLevel + have / need - startFraction;
    have -= need;
    level += 1;
  }
  return level - startLevel;
};

// Score of a fleet layout for the goal: the bigger the better. Whole units (levels, islands) carry their progress as
// the fraction, so a move toward the next one still counts.
const makeScorer = (prepared: any, options: SailingOptimizerOptions) => {
  const { input } = prepared;
  const hours = options.hours;
  const upgradesByType: Record<number, { boat: number, kind: number }[]> = {};
  (input.boats ?? []).forEach((boat: any, boatIndex: number) => {
    [0, 1].forEach((kind) => {
      const type = getBoatUpgradeCostType(boat.index, kind);
      (upgradesByType[type] = upgradesByType[type] ?? []).push({ boat: boatIndex, kind });
    });
  });
  const memo = new Map<string, number>();
  // Speed levels on a boat at its island's speed cap give nothing there, so the plan doesn't buy them. A boat capped
  // today stays capped: counting its speed levels again once it moves to a far island would score a move for levels
  // alone. A boat that moves or changes captain is checked again where it ends up, so it loses them when capped there.
  const levelsFor = (type: number, amount: number, capped: Set<number>) => {
    const upgrades = (upgradesByType[type] ?? []).filter(({ boat, kind }) => !(kind === 1 && capped.has(boat)));
    const key = `${type}|${amount}|${upgrades.map(({ boat, kind }) => boat * 2 + kind).join(',')}`;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const value = levelsFromTreasure(amount, upgrades.map(({ boat, kind }) => ({
      type,
      level: kind === 0 ? input.boats[boat].lootLevel : input.boats[boat].speedLevel
    })), input.costReduction ?? 1);
    memo.set(key, value);
    return value;
  };
  let capped: Set<number> | null = null;
  const cappedToday = () => {
    capped = capped ?? new Set<number>((input.boats ?? []).map(({ captain, island, cloud }: any, boatIndex: number) =>
      island >= 0 && prepared.boatYield(boatIndex, captain, island, cloud).speedCapped ? boatIndex : -1).filter((boat: number) => boat >= 0));
    return capped;
  };
  const cappedIn = (state: any) => {
    const today = cappedToday();
    const changed = state.map(({ captain, island, cloud }: any, boatIndex: number) => {
      const start = input.boats?.[boatIndex];
      return !today.has(boatIndex) && island >= 0 && (start?.island !== island || start?.captain !== captain || !!start?.cloud !== !!cloud)
        && prepared.boatYield(boatIndex, captain, island, cloud).speedCapped ? boatIndex : -1;
    }).filter((boat: number) => boat >= 0);
    return changed.length ? new Set([...today, ...changed]) : today;
  };
  const total = (state: any, key: string, only: (boat: any) => boolean) => {
    const sailed = boatHours(state, prepared, hours);
    return state.reduce((res: number[], boat: any, boatIndex: number) => {
      if (boat.island < 0 || !only(boat)) return res;
      res[boat.island] = (res[boat.island] ?? 0) + prepared.boatYield(boatIndex, boat.captain, boat.island, boat.cloud)[key] * sailed[boatIndex];
      return res;
    }, []);
  };

  return (state: any) => {
    switch (options.goal) {
      case 'boatLevels': {
        const income = incomeOf(state, prepared, hours);
        const capped = cappedIn(state);
        return Object.keys(upgradesByType).reduce((res, type) =>
          res + levelsFor(Number(type), (input.lootPile?.[Number(type)] ?? 0) + (income[Number(type)] ?? 0), capped), 0);
      }
      case 'artifacts':
        // Expected finds, at most one per artifact an island can still roll: a second boat on an island adds less once
        // its finds near that count
        return total(state, 'artifacts', ({ cloud }) => !cloud).reduce((res: number, finds: number, island: number) => {
          const left = input.islands?.[island]?.artifactThresholds?.length ?? 0;
          return finds && left ? res + left * (1 - Math.exp(-finds / left)) : res;
        }, 0);
      case 'captainExp':
        return expOf(state, prepared, hours);
      case 'clouds': {
        const progress = total(state, 'cloud', ({ cloud }) => cloud);
        return (input.islands ?? []).reduce((res: number, island: any) => {
          if (island.found || island.cloudProgress == null || !progress[island.index]) return res;
          const left = Math.max(0, island.unlockReq - island.cloudProgress);
          return res + Math.min(1, progress[island.index] / Math.max(1, left));
        }, 0);
      }
      case 'treasure':
        return incomeOf(state, prepared, hours)[options.treasure ?? 0] ?? 0;
      default:
        return 0;
    }
  };
};

// Captain EXP the fleet brings in over the plan: the Captain EXP goal's score
// Levels the captains gain over the plan, for the goal's subline (0.28 levels reads better beside 2B EXP)
const captainLevelsOf = (state: any, prepared: any, hours: number) => {
  const sailed = boatHours(state, prepared, hours);
  return state.reduce((res: number, { captain, island, cloud }: any, boatIndex: number) => {
    if (island < 0 || captain < 0) return res;
    const { exp } = prepared.boatYield(boatIndex, captain, island, cloud);
    return res + (exp > 0 ? captainLevelsFromExp(prepared.input.captains[captain], exp * sailed[boatIndex]) : 0);
  }, 0);
};

const expOf = (state: any, prepared: any, hours: number) => {
  const sailed = boatHours(state, prepared, hours);
  return state.reduce((res: number, { captain, island, cloud }: any, boatIndex: number) =>
    island < 0 || captain < 0 ? res : res + prepared.boatYield(boatIndex, captain, island, cloud).exp * sailed[boatIndex], 0);
};

export const currentFleet = (input: any) => (input?.boats ?? []).map(({ captain, island, cloud }: any) => ({ captain, island, cloud }));

// The plan's headline numbers for a layout, in the goal's own unit
export const describeFleet = (input: any, state: any, options: SailingOptimizerOptions) => {
  const prepared = prepareSailingOptimizer(input);
  const score = makeScorer(prepared, options)(state);
  const income = incomeOf(state, prepared, options.hours);
  return { score, income };
};

// Best-improvement hill climb from the fleet as it sails today, one move at a time, so the moves come out best first
// and the plan stops when no move adds a meaningful amount.
export const optimizeSailing = (input: any, options: SailingOptimizerOptions) => {
  const prepared = prepareSailingOptimizer(input);
  const score = makeScorer(prepared, options);
  const start = currentFleet(input);
  const kept = new Set(options.keepBoats ?? []);
  start.forEach(({ cloud }: any, boatIndex: number) => {
    if (options.keepCloudTrips !== false && cloud) kept.add(boatIndex);
  });
  const islands = input?.islands ?? [];
  const sailTo = islands.filter((island: any) => island.found && island.distance > 0).map(({ index }: any) => index);
  const cloudTo = options.goal === 'clouds'
    ? islands.filter((island: any) => !island.found && island.cloudProgress != null && island.distance > 0).map(({ index }: any) => index)
    : [];
  const boatsOnShelf = (state: any) => {
    const used = new Set(state.map(({ captain }: any) => captain));
    return (input?.captains ?? []).map(({ index }: any) => index).filter((index: number) => !used.has(index));
  };

  // Hours of sailing a boat throws away by leaving the trip it is on, as the plan counts them
  const lostHours = (state: any, boatIndex: number) => {
    const before = boatHours(state, prepared, options.hours)[boatIndex];
    return before > options.hours ? before - options.hours : 0;
  };
  let state = start.map((boat: any) => ({ ...boat }));
  let current = score(state);
  const initial = current;
  const moves: any[] = [];
  const states = [state];
  for (let round = 0; round < MAX_MOVES; round++) {
    let best: any = null;
    const consider = (next: any, move: any) => {
      const value = score(next);
      if (!best || value > best.value) best = { value, next, move };
    };
    state.forEach((boat: any, boatIndex: number) => {
      if (kept.has(boatIndex)) return;
      // A boat with no captain sails nowhere: its only moves take a captain off the shelf, and set sail with it when docked
      if (boat.captain < 0) {
        if (options.changeCaptains === false) return;
        const islandsFor = boat.island >= 0 || options.changeIslands === false ? [null] : sailTo;
        boatsOnShelf(state).forEach((captain: number) => islandsFor.forEach((island: number | null) => {
          const sail = island == null ? {} : { island, cloud: false };
          const next = state.map((entry: any, index: number) => index === boatIndex ? { ...entry, captain, ...sail } : entry);
          consider(next, { type: 'shelf', boat: boatIndex, from: -1, to: captain, ...(island == null ? {} : { sail }) });
        }));
        return;
      }
      if (options.changeIslands !== false) {
        sailTo.forEach((island: number) => {
          if (island === boat.island && !boat.cloud) return;
          const next = state.map((other: any, index: number) => index === boatIndex ? { ...other, island, cloud: false } : other);
          consider(next, { type: 'island', boat: boatIndex, from: { island: boat.island, cloud: boat.cloud }, to: { island, cloud: false } });
        });
        cloudTo.forEach((island: number) => {
          if (island === boat.island && boat.cloud) return;
          const next = state.map((other: any, index: number) => index === boatIndex ? { ...other, island, cloud: true } : other);
          consider(next, { type: 'island', boat: boatIndex, from: { island: boat.island, cloud: boat.cloud }, to: { island, cloud: true } });
        });
      }
      if (options.changeCaptains !== false) {
        state.forEach((other: any, otherIndex: number) => {
          if (otherIndex <= boatIndex || kept.has(otherIndex) || other.captain < 0) return;
          const next = state.map((entry: any, index: number) => index === boatIndex ? { ...entry, captain: other.captain }
            : index === otherIndex ? { ...entry, captain: boat.captain } : entry);
          consider(next, { type: 'swap', boat: boatIndex, other: otherIndex, captains: [boat.captain, other.captain] });
        });
        boatsOnShelf(state).forEach((captain: number) => {
          const next = state.map((entry: any, index: number) => index === boatIndex ? { ...entry, captain } : entry);
          consider(next, { type: 'shelf', boat: boatIndex, from: boat.captain, to: captain });
        });
      }
    });
    const gain = best ? best.value - current : 0;
    // Stop once the best move adds under 0.1% of where the plan started (or nothing at all)
    if (!best || !(gain > Math.max(1e-12, 0.001 * Math.abs(initial)))) break;
    const move = best.move.type === 'island' ? { ...best.move, lostHours: lostHours(state, best.move.boat) } : best.move;
    moves.push({ ...move, gain, before: current, after: best.value });
    state = best.next;
    current = best.value;
    states.push(state);
  }
  // The tail of tiny steps goes: the plan stops once its steps reach 99% of what the whole climb found
  const reach = initial + 0.99 * (current - initial);
  const steps = moves.findIndex(({ after }) => after >= reach) + 1;
  const plan = states[steps];
  // The steps as shown, replayed biggest first, each scored on top of the ones before it, so their gains add up to the
  // plan's. A step that adds nothing by then is left out, and the fleet shown is where the kept steps lead.
  let at = start;
  let value = initial;
  const left = mergeMoves(moves.slice(0, steps), start, plan);
  const shown: any[] = [];
  while (left.length) {
    const tries = left.map((move: any) => {
      const next = applyMove(at, move);
      return { move, next, value: score(next) };
    });
    const pick = tries.reduce((best: any, entry: any) => (entry.value > best.value ? entry : best));
    left.splice(left.indexOf(pick.move), 1);
    if (!(pick.value - value > Math.max(1e-12, 1e-9 * Math.abs(value)))) continue;
    shown.push({ ...pick.move, gain: pick.value - value, before: value, after: pick.value });
    at = pick.next;
    value = pick.value;
  }
  const exp = options.goal === 'captainExp'
    ? { levelsGain: captainLevelsOf(at, prepared, options.hours) - captainLevelsOf(start, prepared, options.hours) } : {};
  const pile = options.goal === 'boatLevels' ? { pileLevels: makeScorer(prepared, { ...options, hours: 0 })(start) } : {};
  return { start, plan: at, moves: shown, before: initial, after: value, ...exp, ...pile };
};

// A shown step applied to a layout
const applyMove = (state: any[], move: any) => state.map((boat: any, boatIndex: number) => {
  if (move.type === 'island') return boatIndex === move.boat ? { ...boat, island: move.to.island, cloud: move.to.cloud } : boat;
  const assigned = move.assign.find(([boatAt]: [number, number]) => boatAt === boatIndex);
  const sail = move.sails?.find(([boatAt]: [number, any]) => boatAt === boatIndex)?.[1];
  return assigned ? { ...boat, captain: assigned[1], ...sail } : boat;
});

// A boat that moved island twice shows once. Captain steps become one step per group of boats that pass captains
// among themselves, where the group's first captain step was: two boats that trade captains read as a swap, more as
// one rotation, and a captain moved there and back again drops out.
const mergeMoves = (moves: any[], start: any[], plan: any[]) => {
  const firstStep: number[] = [];
  // Docked boats with no captain set sail in the step that gives them one
  const sailFirst: any[] = [];
  moves.forEach((move, at) => {
    if (move.type === 'swap') [move.boat, move.other].forEach((boat) => (firstStep[boat] = firstStep[boat] ?? at));
    else if (move.type === 'shelf') firstStep[move.boat] = firstStep[move.boat] ?? at;
    if (move.sail) sailFirst[move.boat] = sailFirst[move.boat] ?? move.sail;
  });
  const changed = plan.map((_, boat) => boat).filter((boat) => plan[boat].captain !== start[boat].captain);
  // Boats in one group: each one's new captain sat on another boat of the group
  const group = new Map<number, number>(changed.map((boat) => [boat, boat]));
  const root = (boat: number): number => (group.get(boat) === boat ? boat : root(group.get(boat) as number));
  changed.forEach((boat) => {
    const fromBoat = start.findIndex(({ captain }) => captain === plan[boat].captain);
    if (group.has(fromBoat)) group.set(root(boat), root(fromBoat));
  });
  const groups = new Map<number, number[]>();
  changed.forEach((boat) => groups.set(root(boat), [...(groups.get(root(boat)) ?? []), boat]));
  const placed: [number, any][] = [...groups.values()].map((boats) => {
    const at = Math.min(...boats.map((boat) => firstStep[boat] ?? 0));
    const assign = boats.map((boat) => [boat, plan[boat].captain]);
    const sails = boats.filter((boat) => sailFirst[boat]).map((boat) => [boat, sailFirst[boat]]);
    const fromShelf = boats.map((boat) => plan[boat].captain).filter((captain) => !start.some((entry) => entry.captain === captain));
    const toShelf = boats.map((boat) => start[boat].captain).filter((captain) => captain >= 0 && !plan.some((entry) => entry.captain === captain));
    if (boats.length === 2 && !fromShelf.length && !toShelf.length) {
      const [boat, other] = boats;
      return [at, { type: 'swap', boat, other, captains: [start[boat].captain, start[other].captain], assign, sails }];
    }
    if (boats.length === 1) {
      const [boat] = boats;
      return [at, { type: 'captain', boat, from: start[boat].captain, to: plan[boat].captain, assign, sails }];
    }
    return [at, { type: 'rotate', boats, assign, toShelf, sails }];
  });
  moves.forEach((move, at) => {
    if (move.type === 'island') placed.push([at, move]);
  });
  return placed.sort(([a], [b]) => a - b).map(([, move]) => move).reduce((res: any[], move: any) => {
    if (move.type !== 'island') return [...res, move];
    const earlier = res.findIndex((entry) => entry.type === 'island' && entry.boat === move.boat);
    if (earlier < 0) return [...res, move];
    const merged = { ...res[earlier], to: move.to };
    const rest = res.filter((_, index) => index !== earlier);
    return merged.to.island === merged.from.island && merged.to.cloud === merged.from.cloud ? rest : [...rest.slice(0, earlier), merged, ...rest.slice(earlier)];
  }, []);
};
