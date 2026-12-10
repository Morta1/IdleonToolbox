import { GOALS_STORAGE_KEY, normalizeBlob } from '@utility/goals/store';
import { isValidPins } from '@utility/pins';

// A settings backup holds each stored value as the exact text the browser keeps: Mantine stores JSON, but authHint and
// MUI's theme keys store plain words, and rewriting either way would change them.
export const BACKUP_APP = 'idleon-toolbox';
export const BACKUP_KIND = 'settings-backup';
export const BACKUP_VERSION = 1;

const exact = (...keys) => (key) => keys.includes(key);
const prefix = (...prefixes) => (key) => prefixes.some((p) => key.startsWith(p));
const either = (...tests) => (key) => tests.some((test) => test(key));

// Only keys a group claims leave the browser, so a key added by an ad script, Firebase or a later feature stays out until
// it is named here. A migration flag sits in the group of the data it guards, so the two always travel together.
export const BACKUP_GROUPS = [
  {
    id: 'dashboard', label: 'Dashboard', note: 'Alerts, filters, section order',
    test: either(exact('trackers'), prefix('dashboard-'))
  },
  { id: 'pins', label: 'Pinned pages and guilds', test: exact('pinnedPages', 'pinned-guilds') },
  {
    id: 'goals', label: 'Goals and material tracker', note: 'Your goals for each account in the file',
    test: either(exact(GOALS_STORAGE_KEY, 'material-tracker', 'goals-material-tracker-migrated'), prefix('goals-dashboard-'))
  },
  { id: 'planners', label: 'Item planner and god planner', test: exact('planner', 'godPlanner') },
  { id: 'cardSearch', label: 'Card search presets', test: prefix('card-search:') },
  {
    id: 'pages', label: 'Page settings', note: 'Toolbars, page settings and filters',
    test: either(
      prefix('toolbar:', 'page-settings:', 'characters:', 'stamps:', 'sneaking-detection-'),
      exact('filters', 'displayedCharacters', 'meals-filter-limit', 'tome-classifications', 'petsView',
        'leaderboard:showAnonymous', 'simulatedCompanions', 'guild'),
      (key) => key.endsWith(':selectedChar')
    )
  },
  {
    id: 'optimizers', label: 'Optimizers and calculators',
    test: either(
      prefix('sailingOptimizer:', 'landRankOptimizer:', 'spelunkingUpgradeOptimizer:', 'boneJoeCalculator:'),
      exact('checkbox-Only affordable', 'activeRun:goals', 'activeRun:pins', 'activeRun:runs'),
      (key) => key.includes(':genericUpgradeOptimizer:')
    )
  },
  { id: 'display', label: 'Date, time and theme', test: either(prefix('pref-', 'mui-color-scheme-'), exact('mui-mode')) }
];

// Beats every group: a once-per-browser marker, a note already seen, account data or a timer belongs to this browser.
// A key holding '/' is per account (`${uid}/lastUpload`, `${uid}/anonId`).
const NEVER = either(
  exact('dashboard-defaults-note-pending', 'dashboard-boss-respawns', 'goals-greenstack-fold-notice'),
  (key) => key.includes('/')
);

export const groupOf = (key) => (NEVER(key) ? null : BACKUP_GROUPS.find(({ test }) => test(key)) ?? null);

const storageKeys = (storage) => Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter(Boolean);

export const buildBackup = (storage, now = Date.now()) => {
  const settings = {};
  for (const key of storageKeys(storage).sort()) {
    if (groupOf(key)) settings[key] = storage.getItem(key);
  }
  return { app: BACKUP_APP, kind: BACKUP_KIND, version: BACKUP_VERSION, exportedAt: new Date(now).toISOString(), settings };
};

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

const parseOr = (raw, fallback) => {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

// Pins send the player wherever their url says, so a backup's pins keep only the site's own pages.
const cleanValue = (key, raw) => {
  if (key !== 'pinnedPages') return raw;
  const pins = parseOr(raw, null);
  return isValidPins(pins) ? raw : null;
};

// null for anything that is not a settings backup; otherwise the groups found in it, each with its keys and whether this
// browser already holds one of them (the dialog's Replaces).
export const readBackup = (data, storage) => {
  if (!isObject(data) || data.app !== BACKUP_APP || data.kind !== BACKUP_KIND || !isObject(data.settings)) return null;
  if (!Number.isInteger(data.version) || data.version > BACKUP_VERSION) return null;
  const held = new Set(storageKeys(storage).map((key) => groupOf(key)?.id));
  const groups = BACKUP_GROUPS.map((group) => ({ ...group, values: {} }));
  for (const [key, raw] of Object.entries(data.settings)) {
    const group = groupOf(key);
    const value = typeof raw === 'string' ? cleanValue(key, raw) : null;
    if (!group || value === null) continue;
    groups.find(({ id }) => id === group.id).values[key] = value;
  }
  const found = groups.filter(({ values }) => Object.keys(values).length > 0)
    .map(({ id, label, note, values }) => ({ id, label, note, values, replaces: held.has(id) }));
  return { exportedAt: data.exportedAt, groups: found };
};

// Goals keep one entry per account: the backup's accounts replace the same accounts here, and this browser's other
// accounts stay.
const mergeGoals = (currentRaw, backupRaw) => {
  const current = normalizeBlob(parseOr(currentRaw, null));
  const backup = normalizeBlob(parseOr(backupRaw, null));
  return JSON.stringify({ ...current, accounts: { ...current.accounts, ...backup.accounts } });
};

// A picked group replaces that group here: its keys missing from the file go, so a flag can't outlive the data it
// guards. Every key touched is copied first and put back if a write fails (a full storage), so nothing is half restored.
export const restoreBackup = (backup, groupIds, storage) => {
  const picked = backup.groups.filter(({ id }) => groupIds.includes(id));
  const writes = {};
  for (const { values } of picked) Object.assign(writes, values);
  const removes = storageKeys(storage).filter((key) => picked.some(({ id }) => groupOf(key)?.id === id) && !(key in writes));
  const touched = [...Object.keys(writes), ...removes];
  const before = Object.fromEntries(touched.map((key) => [key, storage.getItem(key)]));
  try {
    removes.forEach((key) => storage.removeItem(key));
    for (const [key, raw] of Object.entries(writes)) {
      storage.setItem(key, key === GOALS_STORAGE_KEY ? mergeGoals(before[key], raw) : raw);
    }
    return { ok: true, count: Object.keys(writes).length };
  } catch (error) {
    for (const [key, raw] of Object.entries(before)) {
      try {
        if (raw === null) storage.removeItem(key);
        else storage.setItem(key, raw);
      } catch {
        // The copy was read from this storage, so it fits again once the failed writes are gone.
      }
    }
    return { ok: false, error };
  }
};
