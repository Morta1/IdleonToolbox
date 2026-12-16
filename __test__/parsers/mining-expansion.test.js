import '../../polyfills';
import { describe, expect, it } from 'vitest';
import { deathNote } from '@website-data';
import { evaluateBreakdown } from '@parsers/breakdown';
import { getClassExpMulti, getDropRate, getSkillExpMulti } from '@parsers/character';
import { getMaxDamage } from '@parsers/damage';
import { getSkillEfficiency } from '@parsers/efficiency';
import { getDailyGiftTotals, getNextGiftTime, isGiftUnclaimed } from '@parsers/dailyGifts';
import { getResourceFund, getResourceFundTotals } from '@parsers/world-1/resourceFund';
import { getOreMunchers, getOreMuncherSave } from '@parsers/world-1/oreMunchers';
import { getCelestialSkulls } from '@parsers/world-3/celestialSkulls';
import latest from '../fixtures/latest.json';
import { parseFixture } from '../helpers/parsed-fixtures';

describe('ore munchers', () => {
  const research = Array.from({ length: 21 }, () => []);
  research[19] = [10, 50];
  research[20] = [10];
  const account = {
    oreMuncherSave: getOreMuncherSave({ Research: JSON.stringify(research) }),
    storage: { list: [{ rawName: 'Ore1', amount: 368 }] }
  };
  const [first, second] = getOreMunchers(account).munchers;

  it('prices an upgrade by its level and the rank discount, and opens the later ones by rank', () => {
    // 100 x 1.15^10 / 1.1
    expect(first.upgrades[0]).toMatchObject({ level: 10, totalBonus: 50, unlocked: true, affordable: true });
    expect(first.upgrades[0].cost).toBeCloseTo(367.78, 1);
    expect(first.upgrades.map(({ unlocked }) => unlocked)).toEqual([true, true, true, false, false]);
    expect(second.upgrades[2].unlocked).toBe(false);
  });
});

describe('resource fund', () => {
  const idleonData = { ResFund: JSON.stringify([[1, 0, 1], [], [], [], []]) };

  it('adds up what is bought by kind, and only offers what the storage covers', () => {
    const account = { resourceFundTotals: getResourceFundTotals(idleonData), storage: { list: [{ rawName: 'Copper', amount: 100 }] } };
    const [mining, choppin] = getResourceFund(idleonData, account).tabs;
    expect(mining.totals[0].value).toBe(30);
    expect(mining.bought).toBe(2);
    expect(mining.upgrades.filter(({ affordable }) => affordable).map(({ index }) => index)).toEqual([1]);
    expect(choppin.locked).toBe(true);
  });
});

describe('daily gifts', () => {
  it('adds a plushie to what the daily ones banked, levels below it included', () => {
    const idleonData = { DailyGift: JSON.stringify([[50]]), DailyGiftPlush: JSON.stringify([[0, 1, 0]]) };
    expect(getDailyGiftTotals(idleonData)[0][0]).toBe(750);
  });

  it('turns the day at 08:00 UTC and the week on Sunday, at the time asked', () => {
    // 2026-12-13 is a Sunday: day 20800 counted from 1970-01-01
    const gifts = { unlocked: true, weekStart: 20800, claimed: [true, true, false] };
    const at = (time) => isGiftUnclaimed(gifts, Date.parse(time));
    expect(at('2026-12-14T09:00:00Z')).toBe(false);
    expect(at('2026-12-15T07:59:00Z')).toBe(false);
    expect(at('2026-12-15T08:00:00Z')).toBe(true);
    expect(at('2026-12-20T09:00:00Z')).toBe(true);
    expect(new Date(getNextGiftTime(Date.parse('2026-12-15T07:59:00Z'))).toISOString()).toBe('2026-12-15T08:00:00.000Z');
  });
});

describe('celestial skulls', () => {
  const [, , third] = deathNote;
  const skulls = ({ kills, knockouts }) => {
    const accountOptions = [];
    accountOptions[334] = knockouts;
    accountOptions[670] = 2;
    accountOptions[671] = 3;
    return getCelestialSkulls({ Compass: JSON.stringify([[], [], [], [third.rawName]]), Tess: JSON.stringify([[]]) }, {
      accountOptions, deathNote: { 0: { mobs: [{ rawName: third.rawName, kills }] } }
    });
  };
  const done = (result) => result.tasks.filter((task) => task.done).map(({ id }) => id);

  it('asks for the monster after the claimed ones, with more kills than the goal rather than the goal itself', () => {
    const result = skulls({ kills: 1e12 * 1.2 ** 2, knockouts: 0 });
    expect(result.target.rawName).toBe(third.rawName);
    expect(done(result)).toEqual(['medallion', 'crystalSkulls']);
    expect(done(skulls({ kills: 2e12, knockouts: 200 }))).toEqual(['kills', 'knockout', 'medallion', 'crystalSkulls']);
  });
});

// The fixtures predate the patch, so no sweep over them sees these bonuses
it('keeps every breakdown equal to its value once the patch\'s bonuses are owned', () => {
  const raw = latest.data ?? latest;
  const parse = (value) => (typeof value === 'string' ? JSON.parse(value) : structuredClone(value));
  const research = parse(raw.Research);
  while (research.length < 21) research.push([]);
  research[19] = Array(14).fill(30);
  research[20] = Array(35).fill(10);
  const optionsKey = raw.OptLacc ? 'OptLacc' : 'OptionsListAccount';
  const options = parse(raw[optionsKey]);
  options[670] = 50;
  const { account, characters } = parseFixture({
    ...latest,
    data: {
      ...raw,
      Research: JSON.stringify(research),
      [optionsKey]: JSON.stringify(options),
      ResFund: JSON.stringify([Array(240).fill(1), [], [], [], Array(72).fill(1)]),
      DailyGift: JSON.stringify([[300, 50, 10, 5]]),
      DailyGiftPlush: JSON.stringify([[0, 2, 0, 1, 2, 0, 2, 2, 0, 3, 2, 0, 4, 2, 0]])
    }
  });
  const [character] = characters;
  const { dropRate, breakdown } = getDropRate(character, account, characters);
  const stats = {
    miningExp: getSkillExpMulti('mining', character, characters, account),
    miningEfficiency: getSkillEfficiency('mining', character, characters, account, getMaxDamage(character, characters, account)),
    classExp: getClassExpMulti(character, account, characters),
    dropRate: { value: dropRate, breakdown }
  };
  for (const [name, stat] of Object.entries(stats)) {
    expect(evaluateBreakdown(stat.breakdown) / stat.value, name).toBeCloseTo(1, 6);
  }
});
