import { getStatueFlairCostTo, STATUE_FLAIR_LEVEL_CAP } from '@parsers/class-specific/royalGuardian';
import { cleanUnderscore } from '@utility/helpers';
import { GOAL_ROUTES } from '../routes';
import { realCap } from '../caps';
import { cleanText } from './names';

// The marble a statue takes to reach the target. A level the game doesn't have is never priced
const marblesTo = (row, target, { account }) => {
  if (target > STATUE_FLAIR_LEVEL_CAP) return [];
  const marble = account?.royalGuardian?.statueFlair?.marbleTotals?.find(({ costItem }) => costItem === row.costItem);
  return [{
    key: row.costItem,
    name: cleanUnderscore(marble?.name ?? ''),
    icon: `data/${row.costItem}`,
    have: marble?.owned ?? 0,
    need: getStatueFlairCostTo(row.index, row.level ?? 0, target)
  }];
};

export default {
  system: 'statueFlair',
  label: 'Statue flair',
  entryLabel: 'statue flair',
  scope: 'account',
  route: GOAL_ROUTES.statueFlair,
  list: ({ account }) => account?.royalGuardian?.statueFlair?.statues ?? [],
  key: (row) => String(row.index),
  name: (row) => cleanText(row.name),
  // the page draws no picture per statue: the marble the flair costs
  icon: (row) => `data/${row.costItem}`,
  metrics: {
    // maxLevel is the current cap, raised by a Menagerie unlock
    level: {
      label: 'Level',
      noun: 'level',
      value: (row) => row.level ?? 0,
      max: (row) => realCap(row.maxLevel),
      materials: { label: 'Marbles needed', game: 'RoyalG.SF_costo', list: marblesTo }
    }
  }
};
