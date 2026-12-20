// The Active Stuff Calculator's run: what the save held when a run started, set against the newest save. A run starts
// from the save before the click (timeAway.Player), so its rates divide by save-to-save time, never by click time.
import { items, mapEnemiesArray, mapNames, mapPortals, monsters } from '@website-data';
import { checkCharClass, CLASSES } from '@parsers/talents';
import { LIQUID_INFO } from '@parsers/world-2/alchemy';
import { getMapMulti, getMaxMapBonus } from '@parsers/class-specific/tesseract';

// The class EXP a level takes, the game's formula
export const getExpForLevel = (level: number) => (15 + Math.pow(level, 1.9) + 11 * level)
  * Math.pow(1.208 - Math.min(0.164, (0.215 * level) / (level + 100)), level) - 15;

export const RUN_SNAPSHOT_VERSION = 2;

export type RunGroup = string;
export type RunGoal = {
  // multi: the player sets a map multiplier, reached by kills
  kind: 'auto' | 'item' | 'exp' | 'multi';
  target?: number;
  // The highest multiplier this account can reach
  max?: number;
  label?: string;
};
export type RunRow = {
  id: string;
  group: RunGroup;
  name: string;
  icon?: string;
  fact?: string;
  before: number | null;
  now: number | null;
  gained: number | null;
  kind: 'whole' | 'amount';
  kills?: boolean;
  coins?: boolean;
  goal?: RunGoal;
  // What the row's count gives now, as a multiplier
  multi?: number | null;
  detail?: [string, string | number | null][];
  // The Territory clear's own time left: militia kills land on top of yours
  etaHours?: number | null;
  // A row that exists whatever happened (a class counter): unchanged, it waits behind "Show"
  always?: boolean;
  // Found by a search among owned items: not gained this run, shown so it can be pinned or given a goal
  found?: boolean;
  // Where an item sits now: the bag and the Storage Chest count as one
  bag?: number;
  chest?: number;
};

const BONES: [string, number, string][] = [['Femur bones', 330, 'Bone0'], ['Ribcage bones', 331, 'Bone1'],
  ['Cranium bones', 332, 'Bone2'], ['Bovinae bones', 333, 'Bone3']];
const TACHYONS: [string, number][] = [['Purple', 388], ['Brown', 389], ['Green', 390], ['Red', 391], ['Silver', 392], ['Gold', 393]];
const ARCANE_KILLS = ['Drop rate', 'EXP', 'AFK'];
const DUSTS: [string, number][] = [['Stardust', 357], ['Moondust', 358], ['Solardust', 359], ['Cooldust', 360], ['Novadust', 361]];
const CLASS_OPTIONS: Record<string, [string, number, string][]> = {
  divineKnight: [['Orbs', 138, 'ClassIcons12']],
  elementalSorcerer: [['Wormholes', 152, 'ClassIcons34']],
  siegeBreaker: [['Plunderous', 139, 'ClassIcons22']]
};
const OPTION_KEYS = [138, 139, 152, ...BONES.map(([, key]) => key), ...TACHYONS.map(([, key]) => key), ...DUSTS.map(([, key]) => key)];
const SKIP_ITEMS = new Set(['Blank', 'LockedInvSpace']);

// A map with monsters to fight: towns and skill maps have no AFK fight target, so a kill row there means nothing
const isFightMap = (mapIndex: number) => (monsters as any)?.[(mapEnemiesArray as any)?.[mapIndex]]?.AFKtype === 'FIGHTING';
const finite = (value: any): number | null => (Number.isFinite(value) ? value : null);
const num = (value: any): number | null => finite(typeof value === 'string' ? parseFloat(value) : value);
const clean = (text: any) => `${text ?? ''}`.replace(/_/g, ' ');
export const mapNameOf = (mapIndex: any) => clean((mapNames as any)?.[mapIndex]) || `Map ${mapIndex}`;
const itemName = (rawName: string) => clean((items as any)?.[rawName]?.displayName) || clean(rawName);
const failedOf = (account: any, section: string) => {
  const failed = account?.failedSections;
  return !!failed?.includes(section) || !!failed?.includes('*');
};

// The save's time, in ms: the game writes it into timeAway.Player each cloud save
export const saveTimeOf = (account: any): number | null => {
  const seconds = account?.timeAway?.Player;
  return Number.isFinite(seconds) ? seconds * 1000 : null;
};

const addAmounts = (into: Record<string, number>, list: any[] | undefined) => {
  list?.forEach((item) => {
    const rawName = item?.rawName ?? item?.name;
    const amount = Number(item?.amount);
    if (!rawName || SKIP_ITEMS.has(rawName) || !Number.isFinite(amount)) return;
    into[rawName] = (into[rawName] ?? 0) + amount;
  });
  return into;
};

// Every item the character holds plus the Storage Chest: depositing moves a drop, it doesn't lose it
export const ownedItems = (account: any, character: any) => addAmounts(addAmounts({}, character?.inventory), account?.storage?.list);

const obolCounts = (account: any) => (account?.obols?.inventory as any[] | undefined)?.flat()
  .filter((rawName) => rawName && !SKIP_ITEMS.has(rawName))
  .reduce((res: Record<string, number>, rawName: string) => ({ ...res, [rawName]: (res[rawName] ?? 0) + 1 }), {}) ?? null;

const clearingOf = (account: any, mapIndex: any) => account?.royalGuardian?.clearingMaps?.find((map: any) => map?.mapIndex === mapIndex) ?? null;

// What a run keeps of the save: counts by name, never whole items (the parsed account is megabytes)
export const takeRunSnapshot = (account: any, character: any) => {
  const mapIndex = character?.mapIndex;
  const failed = (account?.failedSections ?? []) as string[];
  return {
    v: RUN_SNAPSHOT_VERSION,
    start: saveTimeOf(account),
    savedAt: account?.timeAway?.Player ?? null,
    playerId: character?.playerId,
    name: character?.name,
    classIndex: character?.classIndex,
    mapIndex,
    failed,
    money: finite(character?.money),
    kills: (character?.kills ?? []).map((kills: any) => finite(kills)),
    exp: {
      level: character?.skillsInfo?.character?.level ?? null,
      exp: character?.skillsInfo?.character?.exp ?? null,
      expReq: character?.skillsInfo?.character?.expReq ?? null
    },
    items: ownedItems(account, character),
    obols: obolCounts(account),
    obolFragments: finite(account?.currencies?.ObolFragments),
    options: Object.fromEntries(OPTION_KEYS.map((key) => [key, num(account?.accountOptions?.[key])])),
    cards: failedOf(account, 'cards') ? null : Object.fromEntries(Object.entries(account?.cards ?? {})
      .filter(([, card]: any) => card?.amount > 0)
      .map(([name, card]: any) => [name, card.amount])),
    arcane: [0, 1, 2].map((index) => num(account?.tesseract?.mapBonusRaw?.[mapIndex]?.[index])),
    cauldrons: (account?.alchemy?.liquidCauldrons as any[] | undefined)?.map((liquid) => [
      finite(liquid?.decantCap?.progress), finite(liquid?.decantRate?.progress)]) ?? null,
    pets: Object.fromEntries((account?.breeding?.fencePets ?? [])
      .map((pet: any) => [pet?.monsterRawName, [finite(pet?.shinyProgress), finite(pet?.breedingProgress)]])),
    orblets: finite(account?.royalGuardian?.orblets),
    clearing: clearingOf(account, mapIndex)
  };
};
export type RunSnapshot = ReturnType<typeof takeRunSnapshot>;

const row = (base: Omit<RunRow, 'gained'> & { gained?: number | null }): RunRow => ({
  ...base,
  gained: base.gained !== undefined ? base.gained
    : base.before !== null && base.now !== null ? base.now - base.before : null
});

const expEarned = (before: any, now: any) => {
  if (!Number.isFinite(before?.level) || !Number.isFinite(now?.level)) return null;
  if (now.level === before.level) return now.exp - before.exp;
  if (now.level < before.level) return null;
  // A level up resets the bar: finish the old level, every level between, then the new bar
  let earned = before.expReq - before.exp;
  for (let level = before.level + 1; level < now.level; level++) earned += getExpForLevel(level);
  return earned + now.exp;
};

export const classGroups = (charClass: any) => {
  const is = (name: string) => checkCharClass(charClass, (CLASSES as any)[name]);
  return {
    deathBringer: is('Death_Bringer'),
    arcaneCultist: is('Arcane_Cultist'),
    windWalker: is('Wind_Walker'),
    royalGuardian: is('Royal_Guardian'),
    beastMaster: is('Beast_Master') || is('Wind_Walker'),
    shaman: is('Shaman'),
    divineKnight: is('Divine_Knight'),
    elementalSorcerer: is('Elemental_Sorcerer'),
    siegeBreaker: is('Siege_Breaker')
  };
};

// Groups by what playing gives: kills (every class's kill counters too), EXP, drops, and a class's own system when it has one
export const GROUPS = { kills: 'Kills', exp: 'EXP', drops: 'Drops' };
const SYSTEM_GROUPS: Record<string, string> = { royalGuardian: 'Royal Guardian', beastMaster: 'Pets', shaman: 'Cauldrons' };
const LINE_NAMES: Record<string, string> = {
  divineKnight: 'Divine Knight', elementalSorcerer: 'Elemental Sorcerer', siegeBreaker: 'Siege Breaker'
};

// A row's group from its id alone: past runs saved before the regroup carry old group names
export const groupOfId = (id: string) => {
  if (/^(kills|opt|arcane):/.test(id)) return GROUPS.kills;
  if (id === 'exp') return GROUPS.exp;
  if (/^(shiny|breed):/.test(id)) return SYSTEM_GROUPS.beastMaster;
  if (/^(cap|rate):/.test(id)) return SYSTEM_GROUPS.shaman;
  if (id === 'orblets' || id === 'territory') return SYSTEM_GROUPS.royalGuardian;
  return GROUPS.drops;
};

const territoryRows = (snapshot: any, account: any, hours: number | null, group: string): RunRow[] => {
  const current = clearingOf(account, snapshot?.mapIndex);
  const before = snapshot?.clearing;
  if (!current || !before) return [];
  const perHour = (kills: number) => (hours ? kills / hours : 0);
  const measured = current.kills - before.kills;
  const militiaPerHour = current.militiaRate ?? 0;
  const saveSeconds = (account?.timeAway?.Player ?? NaN) - (snapshot?.savedAt ?? NaN);
  const canTrackBank = Number.isFinite(current.bankedSeconds) && Number.isFinite(before.bankedSeconds)
    && Number.isFinite(saveSeconds) && saveSeconds >= 0;
  // Militia kills are banked and land only when the map screen opens: count just the ones that landed
  const militiaLanded = canTrackBank
    ? Math.max(0, militiaPerHour * (saveSeconds + before.bankedSeconds - current.bankedSeconds) / 3600) : null;
  const ownPerHour = Math.max(0, militiaLanded !== null ? perHour(measured - militiaLanded) : perHour(measured) - militiaPerHour);
  const banked = current.bankedKills ?? 0;
  const remaining = Math.max(0, current.killsRequired - current.kills - banked);
  const totalPerHour = ownPerHour + militiaPerHour;
  const units = current.militiaUnits ?? 0;
  return [row({
    id: 'territory', group, name: `Territory clear: ${current.name}`, icon: 'KillsSkull', kind: 'whole', always: true,
    fact: 'Clear counter of the map: your kills plus militia',
    before: before.kills, now: current.kills,
    goal: { kind: 'auto', target: current.killsRequired, label: 'Clear' },
    etaHours: remaining <= 0 ? 0 : totalPerHour > 0 ? remaining / totalPerHour : null,
    detail: [
      ['Militia', `${units} unit${units === 1 ? '' : 's'}`],
      ['Militia per hour', militiaPerHour],
      ['Militia landed', militiaLanded],
      ['Militia banked', banked > 0 ? banked : null],
      ['Yours per hour', ownPerHour]
    ]
  })];
};

// Every row the run tracks, before and now. Rows that can't be read (a failed section) carry null numbers. keep: row ids
// shown even when nothing changed (pinned rows, rows with a goal), so they never drop out of a new run. characters: the
// account's, for the cap on an Arcane Cultist's map multipliers.
export const getRunRows = (snapshot: any, account: any, character: any, keep: string[] = [], characters: any[] = [character]): RunRow[] => {
  if (!snapshot || !account || !character) return [];
  const kept = new Set(keep);
  const start = snapshot.start;
  const end = saveTimeOf(account);
  const hours = Number.isFinite(start) && Number.isFinite(end) && end! > start ? (end! - start) / 3600000 : null;
  const lines = classGroups(character?.class);
  const rows: RunRow[] = [];

  // Combat: every map whose kills moved, and the run's own map whatever happened
  const nowKills = character?.kills ?? [];
  nowKills.forEach((kills: any, mapIndex: number) => {
    const before = finite(snapshot.kills?.[mapIndex]);
    const now = finite(kills);
    if (before === null || now === null || !isFightMap(mapIndex)) return;
    const own = mapIndex === snapshot.mapIndex;
    if (!own && now === before && !kept.has(`kills:${mapIndex}`)) return;
    const portal = num((mapPortals as any)?.[mapIndex]?.[0]);
    rows.push(row({
      id: `kills:${mapIndex}`, group: GROUPS.kills, name: `Kills: ${mapNameOf(mapIndex)}`, icon: 'KillsSkull', kind: 'whole',
      kills: true, always: own, fact: 'Includes bonus kills from kills per kill', before: Math.floor(before), now: Math.floor(now),
      // A town's portal takes one kill: no goal worth a bar
      goal: own && portal && portal > 1 && portal > before ? { kind: 'auto', target: portal, label: 'Portal to the next map' } : undefined
    }));
  });
  const cardsFailed = failedOf(account, 'cards') || !snapshot.cards;
  if (!cardsFailed) {
    Object.entries(account?.cards ?? {}).forEach(([name, card]: any) => {
      const before = snapshot.cards?.[name] ?? 0;
      if (card?.amount === before && !kept.has(`card:${name}`)) return;
      const target = card?.nextLevelReq > card?.amount ? card.nextLevelReq : undefined;
      rows.push(row({
        id: `card:${name}`, group: GROUPS.drops, name: `${clean(name)} Card`, icon: `2Cards${card?.cardIndex}`, kind: 'whole',
        fact: target ? `Next star at ${target}` : 'Max star reached', before, now: card.amount,
        goal: target ? { kind: 'auto', target, label: 'Next card star' } : undefined
      }));
    });
  }

  // Progress
  rows.push(row({
    id: 'coins', group: GROUPS.drops, name: 'Coins', icon: 'Coins3', kind: 'whole', coins: true, always: true,
    before: snapshot.money, now: finite(character?.money), goal: { kind: 'item' }
  }));
  const expNow = character?.skillsInfo?.character;
  const earned = expEarned(snapshot.exp, expNow);
  rows.push(row({
    id: 'exp', group: GROUPS.exp, name: 'Class EXP', icon: `ClassIcons${character?.classIndex}`, kind: 'amount', always: true,
    fact: Number.isFinite(expNow?.level) && expNow.level > snapshot.exp?.level
      ? `Lv ${snapshot.exp.level} to ${expNow.level} this run` : Number.isFinite(expNow?.level) ? `Lv ${expNow.level}` : undefined,
    before: finite(snapshot.exp?.exp), now: finite(expNow?.exp), gained: earned, goal: { kind: 'exp' }
  }));

  // Loot: every item that moved, bag and chest as one
  const bagNow = addAmounts({}, character?.inventory);
  const chestNow = addAmounts({}, account?.storage?.list);
  const itemsNow = ownedItems(account, character);
  const keptOf = (prefix: string) => keep.filter((id) => id.startsWith(prefix)).map((id) => id.slice(prefix.length));
  new Set([...Object.keys(snapshot.items ?? {}), ...Object.keys(itemsNow), ...keptOf('item:')]).forEach((rawName) => {
    const before = snapshot.items?.[rawName] ?? 0;
    const now = itemsNow[rawName] ?? 0;
    if (before === now && !kept.has(`item:${rawName}`)) return;
    const bag = bagNow[rawName] ?? 0;
    const chest = chestNow[rawName] ?? 0;
    rows.push(row({
      id: `item:${rawName}`, group: GROUPS.drops, name: itemName(rawName), icon: rawName, kind: 'whole', before, now, bag, chest,
      goal: { kind: 'item' }
    }));
  });
  const obolsNow = failedOf(account, 'obols') ? null : obolCounts(account);
  if (obolsNow && snapshot.obols) {
    new Set([...Object.keys(snapshot.obols), ...Object.keys(obolsNow), ...keptOf('obol:')]).forEach((rawName) => {
      const before = snapshot.obols?.[rawName] ?? 0;
      const now = obolsNow[rawName] ?? 0;
      if (before === now && !kept.has(`obol:${rawName}`)) return;
      rows.push(row({
        id: `obol:${rawName}`, group: GROUPS.drops, name: itemName(rawName), icon: rawName, kind: 'whole', before, now,
        fact: 'Obol inventory'
      }));
    });
  }
  rows.push(row({
    id: 'obolFragments', group: GROUPS.drops, name: 'Obol Fragments', icon: 'ObolFrag', kind: 'whole',
    fact: 'Counts every source: auto trash, trashing by hand and the arcade',
    before: snapshot.obolFragments, now: finite(account?.currencies?.ObolFragments), goal: { kind: 'item' }
  }));

  // Class lines: each one's counters, whether or not its form was on
  const option = (group: string, label: string, key: number, icon: string, fact: string) => row({
    id: `opt:${key}`, group, name: label, icon, kind: 'amount', always: true, fact,
    before: snapshot.options?.[key] ?? null, now: num(account?.accountOptions?.[key])
  });
  if (lines.deathBringer) {
    BONES.forEach(([label, key, icon]) => rows.push(option(GROUPS.kills, label, key, icon, 'From kills in Wraith Form')));
  }
  if (lines.arcaneCultist) {
    const group = GROUPS.kills;
    TACHYONS.forEach(([label, key], index) => rows.push(option(group, `${label} tachyons`, key, `Tach${index}_x1`, 'From kills in Arcanist Form')));
    const arcaneFailed = failedOf(account, 'tesseract');
    const maxBonus = arcaneFailed ? 0 : getMaxMapBonus(account, characters, character);
    ARCANE_KILLS.forEach((label, index) => {
      const now = arcaneFailed ? null : num(account?.tesseract?.mapBonusRaw?.[snapshot.mapIndex]?.[index]) ?? 0;
      rows.push(row({
        id: `arcane:${index}`, group, name: `${label} arcane kills`, icon: 'ClassIcons40', kind: 'whole', always: true,
        fact: `Arcanist Form kills on ${mapNameOf(snapshot.mapIndex)} for this bonus`,
        before: snapshot.arcane?.[index] ?? null, now,
        multi: now === null ? null : 1 + Math.min(maxBonus, getMapMulti(now)) / 100,
        goal: now === null ? undefined : { kind: 'multi', max: 1 + maxBonus / 100 }
      }));
    });
  }
  if (lines.windWalker) {
    DUSTS.forEach(([label, key], index) => rows.push(option(GROUPS.kills, label, key, `Dust${index}`, 'From kills in Tempest Form')));
  }
  if (lines.royalGuardian) {
    const group = SYSTEM_GROUPS.royalGuardian;
    rows.push(row({
      id: 'orblets', group, name: 'Orblets', icon: 'Orblet', kind: 'whole', always: true,
      fact: 'Net change: buying Orblet Market upgrades spends orblets',
      before: snapshot.orblets, now: finite(account?.royalGuardian?.orblets)
    }));
    rows.push(...territoryRows(snapshot, account, hours, group));
  }
  (['divineKnight', 'elementalSorcerer', 'siegeBreaker'] as const).forEach((line) => {
    if (!lines[line]) return;
    CLASS_OPTIONS[line].forEach(([label, key, icon]) => rows.push(option(GROUPS.kills, label, key, icon, `${LINE_NAMES[line]} kill counter`)));
  });
  if (lines.beastMaster) {
    (account?.breeding?.fencePets ?? []).forEach((pet: any) => {
      const [shinyBefore, breedBefore] = snapshot.pets?.[pet?.monsterRawName] ?? [null, null];
      const name = clean(pet?.monsterName);
      const icon = pet?.icon?.startsWith('Mface') ? null : pet?.icon;
      rows.push(row({
        id: `shiny:${pet?.monsterRawName}`, group: SYSTEM_GROUPS.beastMaster, name: `${name}: Shiny progress`, icon, kind: 'amount',
        always: true, fact: `Fence pet, Shiny Lv ${pet?.shinyLevel ?? 0}`, before: shinyBefore, now: finite(pet?.shinyProgress),
        goal: pet?.shinyGoal > 0 ? { kind: 'auto', target: pet.shinyGoal, label: `Shiny Lv ${(pet?.shinyLevel ?? 0) + 1}` } : undefined
      }));
      rows.push(row({
        id: `breed:${pet?.monsterRawName}`, group: SYSTEM_GROUPS.beastMaster, name: `${name}: Breedability progress`, icon,
        kind: 'amount', always: true, fact: 'Fence pet', before: breedBefore, now: finite(pet?.breedingProgress)
      }));
    });
  }
  if (lines.shaman) {
    const cauldronsFailed = failedOf(account, 'alchemy');
    LIQUID_INFO.forEach(({ displayName: liquid }, index) => {
      const now = cauldronsFailed ? null : account?.alchemy?.liquidCauldrons?.[index];
      const [capBefore, rateBefore] = snapshot.cauldrons?.[index] ?? [null, null];
      rows.push(row({
        id: `cap:${index}`, group: SYSTEM_GROUPS.shaman, name: `${liquid} cap`, icon: `aJarL${index}`, kind: 'amount',
        always: true, fact: 'Decant cap progress', before: capBefore, now: finite(now?.decantCap?.progress)
      }));
      rows.push(row({
        id: `rate:${index}`, group: SYSTEM_GROUPS.shaman, name: `${liquid} rate`, icon: `aJarL${index}`, kind: 'amount',
        always: true, fact: 'Decant rate progress', before: rateBefore, now: finite(now?.decantRate?.progress)
      }));
    });
  }
  return rows;
};

// The groups a character's tracker shows: kills and EXP first, a class's own system, the long Drops list last
export const runGroups = (charClass: any) => {
  const lines = classGroups(charClass);
  const systems = Object.keys(SYSTEM_GROUPS).filter((line) => (lines as any)[line]).map((line) => SYSTEM_GROUPS[line]);
  return [GROUPS.kills, GROUPS.exp, ...systems, GROUPS.drops];
};

// Items the player owns whose name matches a search, as rows to pin or set a goal on before they drop
export const ownedMatches = (account: any, character: any, query: string, snapshotItems: Record<string, number> | null, skip: Set<string>): RunRow[] => {
  const text = query.trim().toLowerCase();
  if (text.length < 2 || !account || !character) return [];
  const owned = ownedItems(account, character);
  return Object.entries(owned)
    .filter(([rawName]) => !skip.has(`item:${rawName}`) && itemName(rawName).toLowerCase().includes(text))
    .slice(0, 20)
    .map(([rawName, now]) => row({
      id: `item:${rawName}`, group: GROUPS.drops, name: itemName(rawName), icon: rawName, kind: 'whole',
      before: snapshotItems?.[rawName] ?? now, now, goal: { kind: 'item' }, found: true
    }));
};

export const runHours = (snapshot: any, account: any) => {
  const end = saveTimeOf(account);
  return Number.isFinite(snapshot?.start) && end !== null && end > snapshot.start ? (end - snapshot.start) / 3600000 : null;
};

export const totalKills = (rows: { kills?: boolean; gained: number | null }[]) => rows
  .filter((entry) => entry.kills && Number.isFinite(entry.gained))
  .reduce((sum, entry) => sum + (entry.gained as number), 0);

// A past run keeps its gains only, by row id, so the runs list stays a few hundred bytes a run
export type PastRun = {
  id: string;
  playerId: number;
  name: string;
  classIndex: number;
  mapIndex: number;
  start: number;
  hours: number;
  kills: number;
  rows: Record<string, number>;
  names: Record<string, [string, string | null, string]>;
};

// The map a run is about: where it started, or, when it started in a town, the map with the most kills during it
export const runMapOf = (snapshot: any, rows: { id: string; kills?: boolean; gained: number | null }[]) => {
  if (isFightMap(snapshot?.mapIndex)) return snapshot.mapIndex;
  const top = rows.filter((entry) => entry.kills && (entry.gained ?? 0) > 0)
    .toSorted((a, b) => (b.gained ?? 0) - (a.gained ?? 0))[0];
  return top ? Number(top.id.slice('kills:'.length)) : snapshot?.mapIndex;
};

const MAX_ROWS_KEPT = 40;
export const summarizeRun = (snapshot: any, rows: RunRow[], hours: number | null): PastRun | null => {
  if (!snapshot || !hours) return null;
  const moved = rows.filter((entry) => Number.isFinite(entry.gained) && entry.gained !== 0)
    .toSorted((a, b) => Number(b.always) - Number(a.always) || Math.abs(b.gained!) - Math.abs(a.gained!))
    .slice(0, MAX_ROWS_KEPT);
  return {
    id: `${snapshot.playerId}-${snapshot.start}`,
    playerId: snapshot.playerId,
    name: snapshot.name,
    classIndex: snapshot.classIndex,
    mapIndex: runMapOf(snapshot, rows),
    start: snapshot.start,
    hours,
    kills: totalKills(rows),
    rows: Object.fromEntries(moved.map((entry) => [entry.id, entry.gained as number])),
    names: Object.fromEntries(moved.map((entry) => [entry.id, [entry.name, entry.icon ?? null, entry.group]]))
  };
};

export const killsPerHour = (run: { kills: number; hours: number } | null | undefined) => (run?.hours ? run.kills / run.hours : 0);

// The best run here: the same character on the same map, by kills per hour
export const bestRunHere = <T extends { playerId: number; mapIndex: number; kills: number; hours: number }>(runs: T[], playerId: any, mapIndex: any): T | null =>
  runs.filter((run) => run.playerId === playerId && run.mapIndex === mapIndex)
    .reduce<T | null>((best, run) => (!best || killsPerHour(run) > killsPerHour(best) ? run : best), null);

// Twenty runs at most, oldest out first, but each character and map keeps its best
export const MAX_RUNS = 20;
export const fitRuns = (runs: PastRun[], max = MAX_RUNS) => {
  const sorted = runs.toSorted((a, b) => b.start - a.start);
  const keep = new Set(sorted.map((run) => bestRunHere(sorted, run.playerId, run.mapIndex)?.id));
  const result = [...sorted];
  for (let index = result.length - 1; result.length > max && index >= 0; index--) {
    if (!keep.has(result[index].id)) result.splice(index, 1);
  }
  return result;
};
