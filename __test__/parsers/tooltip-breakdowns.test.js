import '../../polyfills';
import { describe, expect, it } from 'vitest';
import latest from '../fixtures/latest.json';
import { parseEmpty, parseFixture } from '../helpers/parsed-fixtures';
import { evaluateBreakdown, evaluateBreakdownNode, isBreakdownGroup } from '@parsers/breakdown';
import { getCropEvolution, getNextCropEvolution } from '@parsers/world-6/farming';
import { seedInfo } from '@website-data';
import { calcTotals, getAnvilTotalsBreakdowns } from '@parsers/world-1/anvil';
import { getBraveryEnemyHp } from '@parsers/world-5/caverns/bravery';

// The drawers that replaced the old hover lists. breakdown-totals.test.js rebuilds every value on every fixture and on the
// logged-out account; what is left here is what that sweep skips: display-only lists and the anvil key match.
describe('tooltip breakdowns (empty)', () => {
  const { account, characters } = parseEmpty();

  it('crop evolution is base chance * multipliers, capped and rounded', () => {
    (account.farming?.plot ?? []).forEach((crop) => {
      const { value, isLocked, breakdown } = getCropEvolution(account, characters?.[0], crop);
      if (isLocked) return expect(breakdown.totalValue).toBe(`Locked (${evaluateBreakdown(breakdown)}%)`);
      expect(evaluateBreakdown(breakdown)).toBe(value);
    });
  });
});

// latest has every crop of the first six seeds and 58 of the 100 Medal ones
it('next crop evo starts at a seed\'s newest crop, on the best land rank plot, and skips finished seeds', () => {
  const { account, characters } = parseFixture(latest);
  const next = seedInfo.map((seed) => getNextCropEvolution(account, characters[0], seed, false, characters));
  expect(next.slice(0, 6)).toEqual(Array(6).fill(null));
  expect(next[6].breakdown.tree[0].note).toBe('Crop 58 to 59, on plot 7 (your highest land rank)');
  expect(evaluateBreakdown(next[6].breakdown)).toBe(next[6].value);
});

describe.each([['latest', () => parseFixture(latest)], ['empty', parseEmpty]])('tooltip breakdowns (%s)', (name, parse) => {
  const { account, characters } = parse();
  // The fixture must reach every branch, or a broken tree passes on empty data
  const populated = name === 'latest';

  it('anvil totals are the sum of every character producing them', () => {
    const totals = calcTotals(account, characters);
    const breakdowns = getAnvilTotalsBreakdowns(account, characters);
    expect(Object.keys(breakdowns)).toEqual(Object.keys(totals));
    if (populated) expect(Object.keys(totals).length).toBeGreaterThan(0);
    Object.entries(totals).forEach(([rawName, perHour]) => {
      expect(evaluateBreakdown(breakdowns[rawName])).toBe(perHour);
    });
  });

  it('the info lists keep one line per entry', () => {
    const hps = account.hole?.caverns?.bravery;
    if (hps?.hpsBreakdown) {
      expect(hps.hpsBreakdown.tree.map(({ value }) => value)).toEqual(hps.hps.map(({ value }) => value));
      const firstLevel = Number(hps.hps[0].name.replace('Level ', ''));
      expect(hps.hps.map(({ name }) => name)).toEqual(hps.hps.map((_, i) => `Level ${firstLevel + i}`));
      expect(hps.hps[0].value).toBeGreaterThan(hps.damage.min);
      if (firstLevel > 1) expect(getBraveryEnemyHp(firstLevel - 1)).toBeLessThanOrEqual(hps.damage.min);
    }
    const sneaking = account.sneaking;
    if (sneaking?.itemsMaxLevelBreakdown) {
      expect(sneaking.itemsMaxLevelBreakdown.tree.map((node) => [node.name, evaluateBreakdownNode(node)]))
        .toEqual(sneaking.itemsMaxLevel.map(({ name, value }) => [name, value]));
      expect(sneaking.itemsMaxLevelBreakdown.tree.every(isBreakdownGroup)).toBe(true);
    }
  });
});
