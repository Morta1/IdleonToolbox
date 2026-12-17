import { DEATH_NOTE_RANKS, getDeathNoteRank, MINI_BOSS_DEATH_NOTE_RANKS } from '@parsers/world-3/deathNote';
import { getCelestialKillsOf } from '@parsers/world-3/celestialSkulls';
import { cleanUnderscore, formatNum, worlds } from '@utility/helpers';
import { GOAL_ROUTES } from '../routes';

const MINI_BOSSES = 'miniBosses';
const killsOf = (ranks) => ranks.map(([kills]) => kills);
const MINI_BOSS_RUNGS = killsOf(MINI_BOSS_DEATH_NOTE_RANKS);
// The last rung is the monster's Celestial Skull. Mini bosses have none, so their last rank counts for it too:
// a goal over every monster could never be reached otherwise
const rungsFor = (row) => (row.world === MINI_BOSSES
  ? [...MINI_BOSS_RUNGS, MINI_BOSS_RUNGS.at(-1)]
  : [...killsOf(DEATH_NOTE_RANKS), getCelestialKillsOf(row.rawName) ?? Infinity]);
// A goal stores its rung's text, so it keeps reading 25K and 1M
const thousands = (kills) => (kills >= 1e6 ? formatNum(kills) : kills >= 1e3 ? `${kills / 1e3}K` : String(kills));

// One rung per kill threshold met. Mini bosses climb their own, much lower table in the same number of steps.
const TIERS = ['None', ...DEATH_NOTE_RANKS.map(([kills], i) =>
  `${thousands(kills)} kills (mini boss ${thousands(MINI_BOSS_RUNGS[i])})`),
  `Celestial Skull kills (mini boss ${thousands(MINI_BOSS_RUNGS.at(-1))})`];

// The skull the page draws for a rank's points
const skullIcon = (points) => {
  if (points > 10) return 'etc/EclipseSkull';
  const number = points - 1 - Math.floor(points / 7) - 2 * Math.floor(points / 10);
  return `data/StatusSkull${Math.max(0, number)}`;
};

export default {
  system: 'deathNote',
  label: 'Death Note',
  entryLabel: 'monster',
  scope: 'account',
  route: GOAL_ROUTES.deathNote,
  groups: {
    label: 'World',
    of: (row) => row.world,
    names: { ...worlds, [MINI_BOSSES]: 'Minibosses' }
  },
  list: ({ account }) => Object.entries(account?.deathNote ?? {}).flatMap(([world, { mobs }]) =>
    (mobs ?? []).map((mob) => ({
      ...mob,
      world,
      points: getDeathNoteRank(account, mob.kills ?? 0, world === MINI_BOSSES)
    }))),
  key: (row) => row.rawName,
  name: (row) => cleanUnderscore(row.displayName ?? row.rawName),
  icon: (row) => skullIcon(row.points),
  metrics: {
    kills: {
      label: 'Kills',
      value: (row) => row.kills ?? 0,
      steps: [100000, 1000000]
    },
    rank: {
      label: 'Rank',
      noun: 'rank',
      value: (row) => rungsFor(row).filter((kills) => (row.kills ?? 0) >= kills).length,
      tiers: TIERS,
      // the bar follows the kills toward the target rank's cut-off on the row's own table
      tierAmount: {
        unit: 'kills',
        have: (row) => row.kills ?? 0,
        need: (row, tier) => rungsFor(row)[tier - 1]
      }
    }
  }
};
