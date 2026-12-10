import { describe, expect, it } from 'vitest';
import { buildBackup, readBackup, restoreBackup } from '@utility/settingsBackup';

const memoryStorage = (entries = {}, { failOn } = {}) => {
  const map = new Map(Object.entries(entries));
  return {
    get length() { return map.size; },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => {
      if (key === failOn) throw new Error('QuotaExceededError');
      map.set(key, String(value));
    },
    removeItem: (key) => map.delete(key),
    dump: () => Object.fromEntries(map)
  };
};

const goals = (accounts) => JSON.stringify({ schema: 1, accounts });

describe('settings backup', () => {
  it('backs up only grouped keys, as the text the browser holds', () => {
    const storage = memoryStorage({
      'mui-mode': 'light',
      'pref-dateFormat': '"MDY"',
      'toolbar:stamps': '{"sort":"cost"}',
      'compass.dusts:genericUpgradeOptimizer:viewMode': '"list"',
      'dashboard-filters': '["account"]',
      'dashboard-boss-respawns': '{}',
      'uid1/lastUpload': '123',
      authHint: 'yes',
      'firebase:authUser:key:[DEFAULT]': '{"stsTokenManager":{}}',
      'activeRun:run': '{}',
      'checkbox-Hide maxed': 'true'
    });
    expect(buildBackup(storage, 0)).toEqual({
      app: 'idleon-toolbox', kind: 'settings-backup', version: 1, exportedAt: '1970-01-01T00:00:00.000Z',
      settings: {
        'compass.dusts:genericUpgradeOptimizer:viewMode': '"list"',
        'dashboard-filters': '["account"]',
        'mui-mode': 'light',
        'pref-dateFormat': '"MDY"',
        'toolbar:stamps': '{"sort":"cost"}'
      }
    });
  });

  it('reads only a settings backup, dropping keys it would never write and pins that leave the site', () => {
    const storage = memoryStorage({ 'pref-timeFormat': '"12h"' });
    expect(readBackup({ settings: {} }, storage)).toBeNull();
    expect(readBackup({ app: 'idleon-toolbox', kind: 'settings-backup', version: 2, settings: {} }, storage)).toBeNull();
    const read = readBackup({
      app: 'idleon-toolbox', kind: 'settings-backup', version: 1, settings: {
        'pref-dateFormat': '"DMY"',
        pinnedPages: JSON.stringify([{ name: 'x', url: 'https://example.com' }]),
        authHint: 'no',
        'uid1/anonId': '"abc"',
        planner: { not: 'text' },
        'card-search:presets': '[]'
      }
    }, storage);
    expect(read.groups.map(({ id, values, replaces }) => ({ id, values, replaces }))).toEqual([
      { id: 'cardSearch', values: { 'card-search:presets': '[]' }, replaces: false },
      { id: 'display', values: { 'pref-dateFormat': '"DMY"' }, replaces: true }
    ]);
  });

  it('replaces each picked group, merges goals per account and leaves the rest', () => {
    const storage = memoryStorage({
      goals: goals({ here: [], shared: [] }),
      'goals-material-tracker-migrated': 'true',
      'material-tracker': '{}',
      'toolbar:stamps': '"mine"'
    });
    const backup = readBackup({
      app: 'idleon-toolbox', kind: 'settings-backup', version: 1, settings: {
        goals: goals({ shared: [], other: [] }),
        'material-tracker': '{"a":1}',
        'toolbar:stamps': '"theirs"'
      }
    }, storage);
    expect(restoreBackup(backup, ['goals'], storage)).toEqual({ ok: true, count: 2 });
    expect(storage.dump()).toEqual({
      goals: goals({ here: [], shared: [], other: [] }),
      'material-tracker': '{"a":1}',
      'toolbar:stamps': '"mine"'
    });
  });

  it('puts every touched key back when a write fails', () => {
    const before = { 'pref-dateFormat': '"MDY"', 'pref-timeFormat': '"24h"', 'mui-mode': 'dark' };
    const storage = memoryStorage(before, { failOn: 'pref-timeFormat' });
    const backup = readBackup({
      app: 'idleon-toolbox', kind: 'settings-backup', version: 1,
      settings: { 'pref-dateFormat': '"DMY"', 'pref-timeFormat': '"12h"' }
    }, storage);
    expect(restoreBackup(backup, ['display'], storage).ok).toBe(false);
    expect(storage.dump()).toEqual(before);
  });
});
