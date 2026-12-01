import { fitRuns } from '@parsers/misc/activeRun';

// The Active Stuff Calculator's keys. A run keeps counts by name (tens of KB); the runs list keeps gains only.
export const RUN_KEY = 'activeRun:run';
export const RUNS_KEY = 'activeRun:runs';
export const PINS_KEY = 'activeRun:pins';
export const GOALS_KEY = 'activeRun:goals';

// The runs list stays under this, oldest runs out first: the origin's quota is shared with the whole site
const RUNS_BUDGET = 150000;
const MAX_PINS = 100;
const MAX_GOALS = 100;

export const fitRunsToBudget = (runs) => {
  let kept = fitRuns(runs ?? []);
  while (kept.length > 1 && JSON.stringify(kept).length > RUNS_BUDGET) {
    const fewer = fitRuns(kept, kept.length - 1);
    // Every run left is some character's best: drop the oldest anyway
    kept = fewer.length < kept.length ? fewer : kept.slice(0, -1);
  }
  return kept;
};

export const fitPins = (pins) => (pins ?? []).slice(-MAX_PINS);
export const fitGoals = (goals) => Object.fromEntries(Object.entries(goals ?? {}).slice(-MAX_GOALS));

// useLocalStorage swallows a failed write and keeps the value in memory: this says whether it reached storage
export const reachedStorage = (key, value) => {
  try {
    return localStorage.getItem(key) === JSON.stringify(value);
  } catch {
    return false;
  }
};
