import '../../polyfills';
import { describe, expect, it } from 'vitest';
import { countStampRaises, evaluateStamp, getStampRaises, MAX_STAMP_REDUCTION, updateStamps } from '@parsers/world-1/stamps';
import { parseFixture } from '../helpers/parsed-fixtures';
import { FIXTURES } from '../helpers/save-fixtures';
import fourth from '../fixtures/fourth.json';

const CASES = FIXTURES.flatMap(([name, fixture]) => [[`${name} (gilded)`, fixture, true], [name, fixture, false]]);

// minReduction answers "can the best character carry the cost", nothing else. A material shortage
// is a separate, farmable state and must not push a stamp into the out-of-reach bucket.
const carryableAt = (stamp, account, characters, gilded, reduction) =>
  evaluateStamp(stamp, account, characters, gilded, reduction, false).enoughPlayerStorage;

// Stamps past their unlocked max level, i.e. the ones whose upgrade costs materials.
const getMaterialStamps = (account, characters, gilded) => Object.values(updateStamps(account, characters, gilded, 0, false, true))
  .flat()
  .filter(({ level, maxLevel }) => level > 0 && level >= maxLevel);

describe('minReduction', () => {
  it('is skipped unless the caller opts in, so serialization does not pay for it', () => {
    const { account, characters } = parseFixture(fourth);
    const stamps = Object.values(updateStamps(account, characters, false, 0, false)).flat();
    expect(stamps.length).toBeGreaterThan(0);
    expect(stamps.every(({ minReduction }) => minReduction === null)).toBe(true);
  });

  // A null reduction means out of reach even at the cap, whatever the materials: a stamp the account can carry there but
  // lacks the material for must stay out of that bucket, so the page can type it 'materials' instead.
  it.each(CASES)('%s: is the lowest reduction the best character can carry the cost at', (_name, fixture, gilded) => {
    const { account, characters } = parseFixture(fixture);
    const materialStamps = getMaterialStamps(account, characters, gilded);
    expect(materialStamps.length).toBeGreaterThan(0);

    materialStamps.forEach(({ minReduction, displayName, ...rest }) => {
      const stamp = { ...rest, displayName };
      const { reduction } = minReduction;
      const label = `${displayName} (${_name})`;
      const carryable = (at) => carryableAt(stamp, account, characters, gilded, at);
      if (reduction == null) {
        expect(carryable(MAX_STAMP_REDUCTION), label).toBe(false);
        return;
      }
      expect(carryable(reduction), label).toBe(true);
      if (reduction > 0) {
        expect(carryable(reduction - 1), label).toBe(false);
      }
    });
  });

  // Guards the closed-form solve against the clamps inside getMaterialCost, which could in
  // principle make cost non-monotonic in the reduction and break the three-point check above.
  it('matches a brute-force scan over every whole-percent reduction', { timeout: 30_000 }, () => {
    const { account, characters } = parseFixture(fourth);
    getMaterialStamps(account, characters, false).forEach((stamp) => {
      let expected = null;
      for (let reduction = 0; reduction <= MAX_STAMP_REDUCTION; reduction++) {
        if (carryableAt(stamp, account, characters, false, reduction)) {
          expected = reduction;
          break;
        }
      }
      expect(stamp.minReduction.reduction, stamp.displayName).toBe(expected);
    });
  });
});

describe('getStampRaises', () => {
  it('lists every raise the best character can carry with a gilded stamp, then the first that needs more', () => {
    const { account, characters } = parseFixture(fourth);
    const stamps = getMaterialStamps(account, characters, true);
    const reach = stamps.map((stamp) => {
      const raises = getStampRaises(stamp, account);
      raises.forEach(({ level, gilded, plain }, index) => {
        const from = { ...stamp, level: stamp.maxLevel + index * stamp.reqItemMultiplicationLevel };
        const label = `${stamp.displayName} to ${level}`;
        expect(level, label).toBe(from.level + stamp.reqItemMultiplicationLevel);
        expect(gilded === 0, label).toBe(carryableAt(from, account, characters, true, 0));
        expect(plain === 0, label).toBe(carryableAt(from, account, characters, false, 0));
        expect(gilded === 0, label).toBe(index < raises.length - 1);
      });
      return raises.length - 1;
    });
    expect(Math.max(...reach)).toBeGreaterThan(1);
  });

  it('prices the coins of its own levels, each once, and a stamp below its max from where it stands', () => {
    const { account, characters } = parseFixture(fourth);
    const stamp = getMaterialStamps(account, characters, true).find(({ reqItemMultiplicationLevel }) => reqItemMultiplicationLevel === 2);
    const coinsAt = (level) => evaluateStamp({ ...stamp, level }, account, characters, true, 0).goldCost;
    const { maxLevel } = stamp;
    expect(getStampRaises(stamp, account)[0].goldCost).toBe(coinsAt(maxLevel) + coinsAt(maxLevel + 1));
    expect(getStampRaises({ ...stamp, level: maxLevel - 1 }, account)[0])
      .toMatchObject({ level: maxLevel + 2, goldCost: coinsAt(maxLevel - 1) + coinsAt(maxLevel) + coinsAt(maxLevel + 1) });
  });

  it('counts the reducer for the first raise only', () => {
    const raises = [{ plain: 40, gilded: 0 }, { plain: 60, gilded: 0 }, { plain: null, gilded: 10 }];
    expect(countStampRaises(raises, 70)).toEqual({ plain: 1, gilded: 2 });
    expect(countStampRaises(raises, 30)).toEqual({ plain: 0, gilded: 2 });
    expect(countStampRaises([])).toEqual({ plain: 0, gilded: 0 });
  });
});
