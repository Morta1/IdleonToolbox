import { describe, expect, it } from 'vitest';
import latest from '../fixtures/latest.json';
import { parseFixture } from '../helpers/parsed-fixtures';
import { within } from '../helpers/live-verified';
import { getCashMulti, getClassExpMulti } from '../../parsers/character';
import { getMaxDamage } from '../../parsers/damage';

// Totals read from the running game on 10 Oct 2026 for MortasNinth, the character active in the save
// that latest.json was exported from, through the debug server. The game recomputed what its caches
// held stale (EtcBonuses, the GRIND_TIME bubble) before reading.
// ArbitraryCode("MonsterCash"), 51 overkill tiers. Live 9.90294028827609e22 on 2.3.562; 2.3.564 divides the friend
// bonus by 100, recomputed on the same save
const GAME_CASH_MULTI = 9.25424157072187e22;
const GAME_CLASS_EXP = 1.3976006e9; // ExpMulti(0)

const TOLERANCE = 1e-4;

describe('formulas verified against the live game', () => {
  const { account, characters } = parseFixture(latest);
  const character = characters.find(c => c?.name === 'MortasNinth');

  it('monster cash matches, Molti card and both Cash from Mobs arcade upgrades included', () => {
    within(getCashMulti(character, account, characters, { multiKillTiers: 51 }).cashMulti, GAME_CASH_MULTI, TOLERANCE);
  });

  it('works out the overkill tiers itself when the caller passes no player info', () => {
    expect(getCashMulti(character, account, characters).cashMulti)
      .toBe(getCashMulti(character, account, characters, getMaxDamage(character, characters, account)).cashMulti);
    expect(getCashMulti(character, account, characters).cashMulti)
      .toBeGreaterThan(getCashMulti(character, account, characters, { multiKillTiers: 1 }).cashMulti);
  });

  it('class EXP matches, with the Omniphau minor bonus read from its god slot (5x vs 100x)', () => {
    const { value, breakdown } = getClassExpMulti(character, account, characters);
    within(value, GAME_CLASS_EXP, TOLERANCE);
    const [, additive] = breakdown.tree;
    expect(additive.combine).toBe('additive');
    const god = additive.children.find(node => node.name === 'God (Omniphau)');
    // Percent points: +160.31%
    expect(god.value).toBeCloseTo(160.31, 1);
  });
});
