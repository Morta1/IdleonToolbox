import '../../polyfills';
import { describe, expect, it } from 'vitest';
import { getOptions, getWorld7Alerts } from '@utility/dashboard/account';
import { baseTrackers } from '@utility/dashboard/baseTrackers';
import { getCoralReef } from '@parsers/world-7/coralReef';

// Spelunk: [4][5] owned coral, [12] corals found, [13] reef levels
const reefAlert = ({ coral, found = [1, 1, 1, 1, 1, 0], levels = [15, 6, 10, 15, 10, 0], unticked }) => {
  const Spelunk = Array.from({ length: 14 }, () => []);
  Spelunk[4][5] = coral;
  Spelunk[12] = found;
  Spelunk[13] = levels;
  const section = { coralReef: structuredClone(baseTrackers.account['World 7'].coralReef) };
  if (unticked) section.coralReef.options[0].props.value[unticked] = false;
  return getWorld7Alerts({ finishedWorlds: { World6: true }, coralReef: getCoralReef({ Spelunk }, {}, []) }, section, getOptions(section), [])
    ?.coralReef?.reefUpgrades?.map(({ name, level, cost }) => [name, level, Math.ceil(cost)]);
};

describe('coral reef upgrade alert', () => {
  it('lists the found, unmaxed reefs the coral can buy', () => {
    // The game's own numbers: Carnation Coral at level 6 costs 1,937,103
    expect(reefAlert({ coral: 2731292 })).toEqual([['Carnation Coral', 6, 1937103]]);
    expect(reefAlert({ coral: 1937102 })).toBeUndefined();
    expect(reefAlert({ coral: 2731292, found: [1, 0, 1, 1, 1, 0] })).toBeUndefined();
    expect(reefAlert({ coral: 2731292, unticked: 'ReefA1' })).toBeUndefined();
  });
});
