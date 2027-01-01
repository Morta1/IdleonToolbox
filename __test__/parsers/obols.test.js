import '../../polyfills';
import { describe, expect, it } from 'vitest';
import { getObols } from '@parsers/obols';

describe('getObols', () => {
  it('never crashes when charItems is undefined on the character (non-account) path', () => {
    const result = getObols(undefined, false);
    expect(result.list).toEqual([]);
  });

  it.each(['Mining', 'Choppin', 'Fishing', 'Catching', 'Trapping', 'Worship'])('counts a %s obol as that skill\'s power', (skill) => {
    const { stats } = getObols({ ObolEquippedOrder: [`ObolSilver${skill}`], ObolEquippedMap: [{}] }, false);
    expect(stats[`${skill}_Power`]?.personalBonus).toBeGreaterThan(0);
    expect(stats.Weapon_Power?.personalBonus ?? 0).toBe(0);
  });
});
