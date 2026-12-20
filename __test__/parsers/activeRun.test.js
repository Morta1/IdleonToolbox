import { describe, expect, it } from 'vitest';
import latest from '../fixtures/latest.json';
import { parseFixture } from '../helpers/parsed-fixtures';
import { fitRuns, getRunRows, takeRunSnapshot } from '@parsers/misc/activeRun';
import { getKillsForMapMulti, getMapMulti } from '@parsers/class-specific/tesseract';

const { account, characters } = parseFixture(latest);
const character = characters[0];
// A run is stored as JSON: what comes back is what the page compares
const stored = (snapshot) => JSON.parse(JSON.stringify(snapshot));

describe('active run', () => {
  it('a run checked against the save it started from gains nothing', () => {
    const rows = getRunRows(stored(takeRunSnapshot(account, character)), account, character);
    expect(rows.filter((row) => row.gained !== 0 && row.gained !== null).map((row) => row.id)).toEqual([]);
  });

  it('moving a drop from the bag to the chest is not a gain', () => {
    const stackOf = (entry) => entry?.amount > 1 && entry.rawName !== 'Blank';
    const holder = characters.find((entry) => entry.inventory?.some(stackOf));
    const item = holder.inventory.find(stackOf);
    const snapshot = stored(takeRunSnapshot(account, holder));
    const inventory = holder.inventory.map((entry) => (entry === item ? { ...entry, amount: entry.amount - 1 } : entry));
    const storage = { ...account.storage, list: [...account.storage.list, { ...item, amount: 1 }] };
    const rows = getRunRows(snapshot, { ...account, storage }, { ...holder, inventory });
    expect(rows.find((row) => row.id === `item:${item.rawName}`)).toBeUndefined();
  });

  it('a map multiplier goal asks for the first kill that reaches it', () => {
    [10, 50, 100].forEach((bonus) => {
      const kills = getKillsForMapMulti(bonus);
      expect(getMapMulti(kills)).toBeGreaterThanOrEqual(bonus);
      expect(getMapMulti(kills - 1)).toBeLessThan(bonus);
    });
  });

  it('the runs list drops the oldest runs but keeps each map\'s best', () => {
    const run = (id, start, kills, mapIndex = 1) => ({ id, playerId: 0, mapIndex, start, hours: 1, kills });
    const runs = [run('best', 1, 900), run('new', 3, 100), run('newer', 4, 100), run('other map', 2, 50, 2)];
    expect(fitRuns(runs, 3).map(({ id }) => id)).toEqual(['newer', 'other map', 'best']);
  });
});
