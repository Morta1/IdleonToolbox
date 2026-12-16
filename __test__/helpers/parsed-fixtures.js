import '../../polyfills';
import { parseData } from '@parsers/index';
import { items } from '@website-data';

// 2.3.562 buffed the Prehistrium hat. The fixtures were exported before it, so the stats and live readings saved with
// them come from its old numbers.
const STATS_AT_EXPORT = {
  EquipmentHats123: {
    Weapon_Power: 32, STR: 140, AGI: 140, WIS: 140, LUK: 140, Defence: 450,
    UQ1txt: '%_ALL_AFK_GAIN', UQ1val: 25, UQ2val: 30
  }
};

const withStatsAtExport = (parse) => {
  const today = Object.keys(STATS_AT_EXPORT).map((rawName) => [rawName, items[rawName]]);
  for (const [rawName, item] of today) items[rawName] = { ...item, ...STATS_AT_EXPORT[rawName] };
  try {
    return parse();
  } finally {
    for (const [rawName, item] of today) items[rawName] = item;
  }
};

const cache = new WeakMap();
let emptyResult;

export const parseEmpty = () => (emptyResult ??= parseData(undefined, [], null, null, undefined, undefined, null));

export const parseFixture = (fixture) => {
  if (cache.has(fixture)) return cache.get(fixture);
  const data = fixture.data ?? fixture;
  const result = withStatsAtExport(() => parseData(
    data,
    fixture.charNames ?? [],
    fixture.companion ?? null,
    fixture.guildData ?? null,
    fixture.serverVars
  ));
  cache.set(fixture, result);
  return result;
};
