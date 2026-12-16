// The names the game gives a map slot it never built. 162 of 327 slots carry one, and not one of
// them has an enemy, an NPC or a portal, so they reach the UI as unreachable dead ends. The same
// class of placeholder as the Error monsters, and dropped for the same reason.
const PLACEHOLDER_NAMES = new Set(['z', 'unused', 'playerselect']);

// The game keeps a map's internal name and the name it shows a player in two lists, and a map it
// never finished carries the internal one in both: MapName 23 and MapDispName 23 are each "TutorialD".
// That is the game's own answer to which areas are real, and it is stricter than reading the name:
// TutorialA looks harmless and is a dead end.
//
// Of the five it flags, three keep their pages because something reaches them: the Secretkeeper
// stands in TutorialA, and two rooms are entered from it. They only leave the atlas. The other two
// (TutorialD, Filler) no portal and no NPC leads to, so they go, along with the portals out of them.
const isUnnamed = (name, rawName) => Boolean(rawName) && rawName === name;

const holds = (list, index) => (list || []).some((entry) => String(entry) === String(index));

export const isPlaceholderMap = (index, { mapNames, rawMapNames, mapPortalDestinations, npcPlacements } = {}) => {
  if (!isUnnamed(mapNames?.[index], rawMapNames?.[index])) return false;
  // A map listing itself is no way in, and -1 never equals an index.
  const portal = Object.entries(mapPortalDestinations || {})
    .some(([from, destinations]) => String(from) !== String(index) && holds(destinations, index));
  const npc = Object.values(npcPlacements || {}).some((maps) => holds(maps, index));
  return !portal && !npc;
};

// Maps are the game's areas, keyed by their index in mapNames. The world is that index in blocks of
// fifty, the same arithmetic createMonsters uses to stamp worldIndex onto a monster. `links` carries
// the portal and NPC tables that decide whether an unnamed map is reached.
export const mapNodes = (mapNames, rawMapNames = {}, links = {}) => {
  const nodes = {};
  for (const [index, name] of Object.entries(mapNames || {})) {
    if (!name) continue;
    if (PLACEHOLDER_NAMES.has(String(name).toLowerCase())) continue;
    if (isPlaceholderMap(index, { ...links, mapNames, rawMapNames })) continue;
    nodes[`map:${index}`] = {
      kind: 'map',
      rawName: index,
      name,
      icon: null,
      category: `World ${Math.floor(Number(index) / 50) + 1}`,
      ...(isUnnamed(name, rawMapNames?.[index]) ? { catalog: false } : {})
    };
  }
  return nodes;
};
