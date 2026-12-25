import '../../polyfills';
import { describe, expect, it } from 'vitest';
import { collectBreakdowns, collectParsedBreakdowns } from '../helpers/breakdown-totals';
import { parseEmpty } from '../helpers/parsed-fixtures';
import { allFixtures } from '../helpers/save-fixtures';
import { expectNoBreaks } from '../helpers/sweep';
import { breakdownLines } from '../helpers/breakdown-tree';
import { DEFAULT_ROOT_COMBINE, evaluateBreakdown, isDisplayOnlyBreakdown, isInactiveBreakdownNode } from '@parsers/breakdown';
import { canLearnTalent } from '@parsers/talents';
import { computeGains, computeShares } from '@components/common/Breakdown/breakdownInsights';
import { breakdownLinkFor, sourceKey } from '@utility/breakdownSourceLinks';

// Every breakdown's tree, combined the way its root says, must rebuild the stat it explains. Display-only
// breakdowns (root combine 'list': per-level tables, two values in one drawer) are skipped
// on purpose; everything else is checked against the number the page shows.
const FIXTURES = allFixtures();

const RELATIVE_TOLERANCE = 1e-9;

const matches = (rebuilt, value) => value === 0
  ? Math.abs(rebuilt) < RELATIVE_TOLERANCE
  : Math.abs(rebuilt / value - 1) < RELATIVE_TOLERANCE;

// The logged-out account draws the same drawers, with no character
const EVERY_PARSE = [...FIXTURES.map(([name, fixture]) => [name, () => collectBreakdowns(fixture)]), ['empty', () => collectParsedBreakdowns(parseEmpty())]];

const SAVES = EVERY_PARSE.map(([name, collect]) => {
  const checked = collect().filter(({ breakdown }) => !isDisplayOnlyBreakdown(breakdown));
  // A character slot with no class or stats (fourth, fresh) has NaN damage and defence in the formula
  // itself; nan-elimination owns that
  return { name, checked, valued: checked.filter(({ value }) => !Number.isNaN(value)) };
});
const everySave = (rule) => expectNoBreaks(SAVES, ({ name }) => name, rule);

describe('breakdown totals, on every save', () => {
  it('finds breakdowns to check', () => {
    everySave(({ checked }) => (checked.length > 100 ? [] : [`only ${checked.length}`]));
  });

  it('knows the value of every breakdown it checks', () => {
    everySave(({ checked }) => checked.filter(({ value }) => typeof value !== 'number')
      .map(({ where, breakdown }) => `${where} (${breakdown.statName})`));
  });

  it('rebuilds every value from its tree', () => {
    everySave(({ valued }) => valued.filter(({ value }) => typeof value === 'number')
      .map(({ where, breakdown, value }) => ({ where, statName: breakdown.statName, value, rebuilt: evaluateBreakdown(breakdown) }))
      .filter(({ value, rebuilt }) => !matches(rebuilt, value))
      .map(({ where, statName, value, rebuilt }) => `${where} (${statName}): ${rebuilt} instead of ${value}`));
  });

  // Empty character slots carry NaN stats into their lines; nan-elimination owns those as well
  it('has no NaN or infinite lines', () => {
    everySave(({ valued }) => valued.filter(({ emptySlot }) => !emptySlot).flatMap(({ where, breakdown }) => breakdownLines(breakdown.tree)
      .filter(({ value }) => typeof value !== 'number' || !Number.isFinite(value))
      .map(({ name, value }) => `${where} > ${name} = ${value}`)));
  });

  // A talent flagged as another class's own (ownTalentLine) that still gives a bonus reaches every character: its flag is wrong
  it('flags no other-class talent line that gives a bonus', () => {
    everySave(({ checked }) => checked.flatMap(({ where, breakdown }) => breakdownLines(breakdown.tree)
      .filter((line) => line.otherClass && !isInactiveBreakdownNode(line))
      .map(({ name, value }) => `${where} > ${name} = ${value}`)));
  });

  it('knows which talents a class has or can still get', () => {
    const cases = [
      ['Death_Bringer', 'TOUGH_STEAKS', true], ['Death_Bringer', 'GAMER_STRENGTH', false],
      ['Warrior', 'MONSTER_DECIMATOR', true], ['Warrior', 'FARSIGHT', false],
      ['Beginner', 'LUCKY_CHARMS', true], ['Beginner', 'FARSIGHT', true],
      ['Voidwalker', 'LUCKY_CHARMS', true], ['Voidwalker', 'CRITIKILL', false],
      [undefined, 'FARSIGHT', true], ['Warrior', 'NOT_A_TALENT', true]
    ];
    expect(cases.map(([className, talent]) => [className, talent, canLearnTalent(className, talent)])).toEqual(cases);
  });

  // Every line without a page to open, by source: a new or renamed line changes the list, so it gets an entry in
  // utility/breakdownSourceLinks.js (or stays here on purpose) instead of silently losing its link. Numbered rank
  // lines (Refinery next ranks: "Rank 57", "Rank 58 to 60") depend on each save, so they stay out of the list
  it('lists the lines that link to no page', async () => {
    const unlinked = new Set(SAVES.flatMap(({ checked }) => checked.flatMap(({ breakdown }) => breakdownLines(breakdown.tree)
      .filter((line) => !breakdownLinkFor(line)).map((line) => sourceKey(line.name))
      .filter((key) => !/^rank [\d,]+( to [\d,]+)?$/.test(key)))));
    await expect(`${[...unlinked].sort().join('\n')}\n`).toMatchFileSnapshot('./__snapshots__/unlinked-breakdown-lines.txt');
  });

  // The drawer's share mode splits the total, so the top-level shares add back up to 100%. Where penalties
  // outweigh the bonuses, their sizes do instead, so no share flips sign.
  it('splits every total into shares that add up to 100% and finite gains', () => {
    everySave(({ valued }) => valued.filter(({ emptySlot }) => !emptySlot).flatMap(({ where, breakdown }) => {
      const tree = breakdown.tree.filter(Boolean);
      const combine = breakdown.combine ?? DEFAULT_ROOT_COMBINE;
      const shares = computeShares(tree, combine);
      const top = tree.filter((node) => shares.has(node)).map((node) => shares.get(node));
      const sum = top.reduce((total, share) => total + share, 0);
      const size = top.reduce((total, share) => total + Math.abs(share), 0);
      const gains = [...computeGains(tree, combine).values()];
      return [
        ...(shares.size && Math.abs(sum - 100) > 1e-6 && Math.abs(size - 100) > 1e-6
          ? [`${where} (${breakdown.statName}): shares add up to ${sum}`] : []),
        ...[...shares.values(), ...gains].some((value) => !Number.isFinite(value)) ? [`${where} (${breakdown.statName}): non-finite`] : []
      ];
    }));
  });
});
