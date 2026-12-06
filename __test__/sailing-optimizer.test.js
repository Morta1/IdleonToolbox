import { parseFixture } from './helpers/parsed-fixtures';
import raw from '../data/raw.json';
import { optimizeSailing } from '@parsers/world-5/sailingOptimizer';

describe('sailing optimizer', () => {
  const input = parseFixture(raw).account?.sailing?.optimizer;

  it.each(['boatLevels', 'artifacts', 'captainExp', 'treasure'])('%s: the plan never scores below the fleet today', (goal) => {
    const { before, after, moves } = optimizeSailing(input, { goal, hours: 24, treasure: 1 });
    expect(Number.isFinite(after)).toBe(true);
    expect(after).toBeGreaterThanOrEqual(before);
    moves.forEach(({ gain }) => expect(gain).toBeGreaterThan(0));
  });

  it('leaves kept boats where they are', () => {
    const keepBoats = input.boats.map((_, index) => index);
    const { moves, before, after } = optimizeSailing(input, { goal: 'boatLevels', hours: 24, keepBoats });
    expect(moves).toEqual([]);
    expect(after).toBe(before);
  });
});
