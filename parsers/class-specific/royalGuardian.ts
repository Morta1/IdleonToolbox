import { cleanUnderscore, commaNotation, gameFill, lavaLog, tryToParse } from '@utility/helpers';
import {
  armoryUpgrades as armoryUpgradesCatalog,
  items,
  mapDetails,
  mapEnemiesArray,
  mapNames,
  monsters,
  orbletMarket as orbletMarketCatalog,
  research,
  royalKillRequirements,
  royalResources as royalResourcesCatalog,
  statues as statuesCatalog,
  gameTables
} from '@website-data';
import { liveEntries } from '@parsers/catalog';
import { additiveGroup, createBreakdown, evaluateBreakdownNode, flat, formatBreakdownValue, listGroup, multiplier, percent, productGroup, sourceName } from '@parsers/breakdown';
import type { StatBreakdown } from '@parsers/breakdown';
import { getUnlockedMaps } from '@parsers/portals';
import { companionLineName, getAllMasterclassCostRedux, getAdviceFishBonus, isCompanionBonusActive } from '@parsers/misc';
import { CLASSES, checkCharClass, getBestActiveCharacter, getHighestTalentAcrossCharacters } from '@parsers/talents';
import { getSpelunkingBonus } from '@parsers/world-7/spelunking';
import { getSushiBonus } from '@parsers/world-7/sushiStation';
import { getJellyBonus } from '@parsers/world-7/jellyOperator';
import { getZenithBonus } from '@parsers/world-1/statues';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getHatRackBonus } from '@parsers/world-3/hatRack';
import { getBubbleBonus } from '@parsers/world-2/alchemy';
import { getOptimizedGenericUpgrades } from '@parsers/genericUpgradeOptimizer';
import { calcTotalItemOwned } from '@parsers/storage';
import { isMenagerieUnlockOwned } from '@parsers/world-7/menagerie';
import type { Account, IdleonData } from '../types';

// Research rows 40-43 are the Royal Statue tables plus the armory shelf order (game: CustomLists.Research).
const RESEARCH_ROYAL_STATUE_NAMES = 40;
const RESEARCH_ROYAL_STATUE_BASE = 41;
const RESEARCH_ROYAL_STATUE_PER_LEVEL = 42;
const RESEARCH_ARMORY_SLOT_TO_ID = 43;

// game: ArmoryUpgBonus(45) scales every Royal Statue, ArmoryUpgBonus(78) unlocks Statue Flair.
const ARMORY_ROYAL_REVERENCE = 45;
const ARMORY_STATUE_FLAIR = 78;

// game: "AllTalentLV"/"AllTalentLVz" caps the added levels it hands a Royal Guardian talent at
// ArmoryUpgBonus(55) - the Talent Reattainment upgrade - so RG talents get nothing at all until
// it is bought. Every other talent runs uncapped (the game seeds the cap with 9999).
export const ARMORY_TALENT_REATTAINMENT = 55;

// game: "StatueUpgOdds" - the level-0 upgrade chance is 1 / this, per royal statue.
const ROYAL_STATUE_FIRST_ODDS: number[] = gameTables.royalStatueFirstOdds;

// game: "RoyalG:SF_maxLV" Math.round(3 + Math.min(1, MenagerieStuff("UnlockOwned", 17, 0)))
const getStatueFlairMaxLevel = (account: any): number => Math.round(3 + Math.min(1, isMenagerieUnlockOwned(account, 17) ? 1 : 0));
// The highest SF_maxLV can reach (the Menagerie unlock owned), so the marble totals can price it before it is bought.
export const STATUE_FLAIR_LEVEL_CAP = 4;

// game: "ResNodes_LVUPbon" - a flat 25% collection rate per node level. CollectAll applies it per
// node, on top of the outpost's own OutpostResourceRate.
const NODE_LEVEL_RATE_BONUS = 25;

// The window the auto resource-per-hour averages a node's remaining capacity over: a node that caps
// pays nothing until the daily restock, so a nearly spent one must not price as if it ran forever.
export const RESOURCE_PER_HOUR_WINDOW_HOURS = 24;

// game: "MarbleDrop" is called with floor(CurrentMap / 50), so its tier is the world the player is
// standing in, and MARBLE_LORE_CAVE is the Spelunk[0] cave whose lore ("DoWeHaveLoreN1") pays +50%.
const MAPS_PER_WORLD = 50;
const MARBLE_LORE_CAVE = 9;
// game: "OutpostResourceRate" - what an outpost collects an hour before any bonus.
const OUTPOST_BASE_RATE = 125;
const getMarbleBaseChance = (world: number): number => 1 / (1000 + 300 * Math.pow(world, 2));

const ARMORY_URL = '/account/class-specific/royal-armory';
const OUTPOSTS_LINK = { url: ARMORY_URL, tab: 'Outposts' };
const LORE_BOSSES_LINK = { url: '/account/world-7/spelunking', tab: 'Lore', nestedTab: 'Bosses' };
const SUSHI_BONUSES_LINK = { url: '/account/world-7/sushi-station', tab: 'Sushi Bonuses' };

// game: "OutpostPTSleft" - the Jelly Operator bonus that adds PTS to every outpost of a world
// (index = world, W8 reuses W7's).
const JELLY_OUTPOST_PTS_BY_WORLD: number[] = gameTables.royalOutpostJellyBonus;

// Order matches RoyalG[3][2]; strings taken from the armory tooltip for upgrade 79
// ("Compounding Outposting"), which is the only place the game names them.
export const ROG_BONUS_NAMES = [
  'Construction Build Rate',
  'Research EXP Gain',
  'Spelunking Stamina Regen',
  'Minehead Currency Gain'
];

// RoyalMaps[3 + type] is the accumulated EXP of one rank bar. The names come from the armory
// upgrades that unlock/scale each one (71 Trading, 72 Intel, 73 Command, 74 Military, 75 Purity).
export const OUTPOST_RANK_NAMES = ['Trade', 'Intel', 'Command', 'Military', 'Purity'];

// The packed unit string RoyalMaps[11] stores '1' for an empty slot and 2 + unitType otherwise
// (game: "TotalUnitsz" subtracts 2 before bucketing). Names come from the armory professions that
// unlock them (27 Trader, 28 Guard, 29 Surveyor); the Worker needs no unlock.
export const ROYAL_UNIT_NAMES = ['Worker', 'Trader', 'Guard', 'Surveyor'];
const UNIT_CHAR_OFFSET = 2;
const UNIT_SLOTS_MAX = 9;

// game: "OutpostUnitSlots" - Expanded Barracks adds a unit slot per level up to 7 slots (Lv 6 since 2.3.561)
const getOutpostUnitSlots = (expandedBarracks: number) => Math.min(UNIT_SLOTS_MAX, Math.min(7, 1 + expandedBarracks));
// The Expanded Barracks factor of "OutpostResourceRate": +10% per level past the last unit slot, capped at 5x
const getBarracksResourceMulti = (expandedBarracks: number) =>
  Math.min(5, 1 + (10 * Math.max(0, Math.round(expandedBarracks - 6))) / 100);

// game: the "Upgrade Outpost" panel draws these three in this order, priced by "OutpostCost".
export const OUTPOST_UPGRADE_NAMES = ['Expanded Barracks', 'Advanced Logistics', 'Greater Education'];

// RoyalMaps[10] is the outpost's mode, and the game reads all three states (its own panel titles
// them RESOURCE_DEPOT / Support Camp / Savage Stronghold). A Depot banks what it collects into
// storage; a Savage Stronghold instead piles SavageCollection times as much into the node itself
// and banks nothing; a Support Camp collects nothing and boosts the outpost it is linked to.
export const OUTPOST_MODE_NAMES = ['Resource Depot', 'Support Camp', 'Savage Stronghold'];
const OUTPOST_UPGRADE_COSTS = [12, 2, 1];

// The armory upgrade whose level gates each rank bar (game: "MapOutpostBarUnlocked" reads the raw
// RoyalG[2] level, not the bonus, so an upgrade with a fractional per-level bonus still counts).
const RANK_BAR_UNLOCK_ARMORY_ID = [27, 29, 73, 74, 75];

const RESOURCE_NODES_PER_WORLD = 20;

// RoyalMaps[map][8] and [9] are the outpost's two connection slots. Every game handler that reads
// them (CollectAll, and the kingdom screen's own line drawing) decodes them the same way: a value
// under 999 is a global RoyalResources node index, and 1000 + map is a support camp's link to
// another outpost. This is the only record of what an outpost is wired to.
const CONNECTION_SLOTS = [8, 9];
const SUPPORT_LINK_BASE = 1000;
const MAX_NODE_LINK = 999;

// RoyalG[6 + 2*world] / RoyalG[7 + 2*world] are a different system: the job (4 = clear, 5/6/7 =
// Command/Military/Purity EXP) and target map of each deployed unit. They are not node
// connections, and reading them as such wires nodes to the wrong outposts.
export const ROYAL_UNIT_JOB_NAMES: Record<number, string> = {
  4: 'Clearing',
  5: 'Command rank EXP',
  6: 'Military rank EXP',
  7: 'Purity rank EXP'
};
const UNIT_JOB_CLEAR = 4;
// A job of 5 and up is a rank-EXP posting, and the game credits RoyalMaps[job] directly - so the
// job number is the rank bar's own RoyalMaps slot, and the rank type is 3 less.
const UNIT_JOB_BAR_BASE = 5;
const UNIT_JOB_BAR_OFFSET = 3;
const UNITS_PER_WORLD = 20;
const UNIT_WORLDS = 8;

// The kingdom screen draws maps and nodes from the same coordinate space, but anchors each sprite
// at a different corner: the game's own reach test compares MapDetails[map][2] + (15, 13) against
// RoyalResources[node] + (28, 26), and allows the outpost's range + 15 between them. Anchored
// coordinates are exported so a map view and the reach test cannot drift apart.
const MAP_ANCHOR = [15, 13];
const NODE_ANCHOR = [28, 26];
const REACH_SLACK = 15;
// A Support Camp's links point at other outposts, and the game tests those against range + 8.
const SUPPORT_REACH_SLACK = 8;
// MapDetails[map][2] is (9999, 9999) for every map the kingdom screen does not draw.
const OFF_KINGDOM_MAP = 9999;

// game: "HasOutpost" - a map can only hold an outpost when it is drawn on the kingdom screen AND is
// none of: a hand-picked blacklist, the first map of a world (the town), or a NonAFKscreens entry.
// The blacklist is inline literals in the game, and CustomMaps.NonAFKscreens is not part of
// website-data, so both are mirrored here.
const NON_OUTPOST_MAPS = new Set([8, 9, 39, 41, 43, 120, 216, 306]);
// game: "CustomMaps.NonAFKscreens" - screens with nothing to idle on (towns, shops, minigames).
const NON_AFK_SCREENS = new Set([
  29, 36, 37, 39, 40, 66, 68, 69, 70, 71,
  114, 115, 118, 119, 164, 165, 214, 215, 265, 266
]);

const isOutpostSlot = (mapIndex: number): boolean => {
  if (NON_OUTPOST_MAPS.has(mapIndex)) return false;
  if (mapIndex % MAPS_PER_WORLD === 0) return false;
  if (NON_AFK_SCREENS.has(mapIndex)) return false;
  return toNum((mapDetails as any)?.[mapIndex]?.[2]?.[0]) !== OFF_KINGDOM_MAP;
};

// A map name on its own ("Hell Hath Frozen Over") tells a player nothing about where the map is,
// but its native AFK target does. That target is a monster on most outpost slots and a mining /
// fishing / catching node on the rest, and both live in the same mapEnemiesArray -> monsters
// lookup, so one call covers "Bloodbone" and "Plat" alike.
const getMapMonster = (mapIndex: number): { monsterRawName: string | null; monsterName: string | null } => {
  const monsterRawName = (mapEnemiesArray as any)?.[mapIndex];
  const rawMonsterName = `${(monsters as any)?.[monsterRawName]?.Name ?? ''}`;
  // Towns and the few outpost slots with nothing to idle on report "Nothing" / "_". The check has
  // to run before underscores are swapped for spaces, or the "_" placeholder becomes a blank name.
  if (!monsterRawName || !rawMonsterName || rawMonsterName === '_') {
    return { monsterRawName: null, monsterName: null };
  }
  return { monsterRawName, monsterName: rawMonsterName.replace(/_/g, ' ') };
};

// game: "GuardianRoyalRadius" - a flat constant, not derived from anything.
const ROYAL_RADIUS = 180;

export interface ArmoryUpgrade {
  index: number;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  bonus: number;
  bonusPerLevel: number;
  unlockTotalLevels: number;
  shelfUnlockTotalLevels: number;
  unlocked: boolean;
  maxed: boolean;
  slot: number;
  cost: number;
  costResourceIndex: number;
  costResourceRawName: string;
}

export interface RoyalStatue {
  index: number;
  rawName: string;
  description: string;
  level: number;
  bonus: number;
  baseBonus: number;
  bonusPerLevel: number;
  upgradeOdds: number;
  cost: number;
  costItem: string;
  owned: number;
  marbleName?: string;
  named: boolean;
}

export interface StatueFlair {
  index: number;
  name: string;
  level: number;
  maxLevel: number;
  cost: number;
  bonus: number;
  expMulti: number;
  shardIndex: number;
  costItem: string;
}

export interface StatueFlairMarbleTotal {
  shardIndex: number;
  costItem: string;
  name: string;
  owned: number;
  // Statues still below their current max level.
  statuesLeft: number;
  // Cumulative: tiers[t] is the marble to bring every statue of this marble up to level t + 1 from
  // where it is now, so the last tier is everything left and a tier all statues passed is 0.
  // Runs to STATUE_FLAIR_LEVEL_CAP even while the max is lower, so a locked level is priced too.
  tiers: number[];
}

export interface OrbletUpgrade {
  index: number;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  bonus: number;
  bonusPerLevel: number;
  cost: number;
  // Every level left to the max; 0 for GLORIFICATION, which has no levels to buy.
  costToMax: number;
  // GLORIFICATION only: the outposts it can still glorify and the average Orblets for all of them.
  glorification: { outpostsLeft: number; averageCost: number } | null;
  maxed: boolean;
}

export interface RoyalResource {
  index: number;
  world: number;
  x: number;
  y: number;
  resourceIndex: number;
  empty: boolean;
  // Two outposts can each spend a slot on the same node, so the link is a list; connectedMap is
  // simply the first of them, for the common single-link case.
  connectedMaps: number[];
  connectedMap: number;
  nodeLevel: number;
  // How much has been collected out of the node so far, against the capacity it dies at.
  collected: number;
  maxQuantity: number;
  stored: number;
  rawName: string;
  connected: boolean;
  connectedMapName: string;
  anchorX: number;
  anchorY: number;
  exhausted: boolean;
  fillPercent: number;
  // What every outpost wired to it takes out per hour, summed, and how long until that spends it.
  // Null when nothing drains it or it is already spent.
  drainRate?: number;
  // What the node still holds once the banked collection time lands (getNodeRemaining).
  remaining?: number;
  hoursToEmpty?: number | null;
}

// A map with a clear in progress. The game credits it from two places: every Clearing unit sent
// at it (UnitSpecEffect(4) per hour each), and each kill the Royal Guardian lands on it
// (ActiveKillClear per kill), so only the militia half has an offline rate.
export interface RoyalClearingMap {
  mapIndex: number;
  name: string;
  monsterRawName: string | null;
  monsterName: string | null;
  world: number;
  kills: number;
  killsRequired: number;
  progress: number;
  militiaUnits: number;
  militiaRate: number;
  // game: RoyalG[3][0] - seconds banked since the last collect (it only runs while the map screen is
  // open). Militia kills land in one lump, militiaRate * bankedSeconds / 3600, at the next collect.
  bankedSeconds: number;
  bankedKills: number;
  hoursToClear: number | null;
}

interface OutpostBase {
  mapIndex: number;
  // The three PTS-bought upgrades, named after the buttons in the "Upgrade Outpost" panel.
  expandedBarracks: number;
  advancedLogistics: number;
  greaterEducation: number;
  ranks: number[];
  rankExp: number[];
  purified: boolean;
  boosted: boolean;
  isSupport: boolean;
  supportLinks: number[];
  unitConfiguration: string;
  killsRequired: number;
  raw: any[];
}

// The node side of a connection, denormalised onto the outpost it feeds so the outpost card does
// not have to scan all 80 nodes itself.
export interface OutpostNode {
  index: number;
  resourceIndex: number;
  rawName: string;
  nodeLevel: number;
  collected: number;
  maxQuantity: number;
  fillPercent: number;
  exhausted: boolean;
  // What the outpost banks out of this node per hour, and what it takes out of the node per hour -
  // the two differ on every mode but Resource Depot.
  collectionRate: number;
  drainRate: number;
  remaining?: number;
}

// One of an outpost's two connections, as the game's reach test sees it. Live is false for a link
// to an exhausted node, which pays nothing until the daily restock.
export interface OutpostLink {
  distance: number;
  slack: number;
  live: boolean;
}

export interface Outpost extends OutpostBase {
  name: string;
  // The map's native AFK target, so a map name can be shown alongside something the player
  // recognises. Null on the handful of outpost slots with nothing to idle on.
  monsterRawName: string | null;
  monsterName: string | null;
  world: number;
  mode: number;
  modeName: string;
  units: number[];
  unitSlots: number[];
  unitCounts: number[];
  passiveUnits: number[];
  supports: number;
  resourceRate: number;
  resourceRateBreakdown: StatBreakdown;
  range: number;
  // OutpostRange before its floor and 999 cap, so a range without some of its Guards can be priced.
  rangeUncapped: number;
  // range with every slot Guard swapped out. Military rank and passive Guards stay in.
  rangeWithoutGuards: number;
  links: OutpostLink[];
  ptsLeft: number;
  ptsSpent: number;
  ptsTotal: number;
  rankBars: OutpostRankBar[];
  upgrades: OutpostUpgrade[];
  connectedNodes: OutpostNode[];
  mapX: number;
  mapY: number;
  onKingdomMap: boolean;
  // Hours until the outpost's node hits its capacity and stops paying out until the daily restock.
  // Null when it has no node wired, or the node is already spent.
  hoursToNodeCap: number | null;
  // Whether a node it could reach still has capacity left, which is what makes a rewire worth it.
  freshNodeInReach: boolean;
  // Nodes this outpost could reach but is not wired to: the whole point of buying range.
  reachableNodes: number[];
  // Range without its slot Guards or its Military rank. Passive Guards stay in: they cost no slot.
  baseRange: number;
  // armory 74 (Military_Rank): the px each Military rank adds.
  militaryRangePerRank: number;
  // Every live node of the outpost's world, with the Military rank that reaches it without slot Guards.
  nodeRankNeeds: OutpostNodeRankNeed[];
}

export interface OutpostNodeRankNeed {
  nodeIndex: number;
  distance: number;
  // In reach right now, counting the slot Guards.
  inReach: boolean;
  // Military rank that reaches it without slot Guards. Null when no rank can (999 cap or no armory 74).
  rankNeeded: number | null;
  // Hours of Military bar EXP at the current rate until rankNeeded. Null when the bar does not move.
  etaHours: number | null;
}

// One deployed unit: what job it is doing and which map it is doing it on.
export interface RoyalDeployment {
  world: number;
  slot: number;
  job: number;
  jobName: string;
  mapIndex: number;
  mapName: string;
  targetClaimed: boolean;
  // A clearing unit on a map that already has an outpost earns nothing at all without armory 17
  // (Peacetime_Militia), and only half of BarExpRate(3) with it.
  idle: boolean;
  unassigned: boolean;
  // False once the unit's world has an outpost on every one of its kingdom maps: there is nothing
  // left to clear, so standing still is the best the unit can do.
  hasClearableMap: boolean;
}

export interface OutpostRankBar {
  type: number;
  name: string;
  unlocked: boolean;
  rank: number;
  exp: number;
  required: number;
  previous: number;
  progress: number;
  // How many units actually feed this bar, and what one of them is worth per hour. The bar earns
  // expPerUnit * units - nothing at all while no unit is posted to it.
  units: number;
  expPerUnit: number;
  expPerHour: number;
  hoursToNextRank: number;
}

export interface OutpostUpgrade {
  index: number;
  name: string;
  level: number;
  cost: number;
  affordable: boolean;
  unlocked: boolean;
  effects: OutpostUpgradeEffect[];
}

// Split rather than pre-formatted into a sentence: the UI needs the number and its label to carry
// different weight, and joining them here forces it to parse the string back apart.
export interface OutpostUpgradeEffect {
  value: string;
  label: string;
}

const toNum = (value: any): number => {
  const parsed = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

// game: TomeQTY[118] sums Math.max(0, RoyalG[0][t]) over every saved statue level
export const getTotalStatueLevels = (statueLevels: any) => (statueLevels ?? []).reduce((sum: number, level: any) => sum + Math.max(0, Number(level) || 0), 0);

// game: "OutpostEXPformula" - i is the bar type, t the rank being tested.
export const getOutpostExpFormula = (rank: number, type: number): number => {
  if (type === 4) return 1e5 * Math.pow(10, rank);
  if (type === 2) return (50 + 50 * rank) * Math.pow(1.8, rank);
  return (10 + 5 * rank) * Math.pow(1.3, rank);
};

// game: "OutpostEXPrank" - counts how many thresholds the bar's accumulated EXP has passed.
export const getOutpostExpRank = (mapRaw: any[] | undefined, type: number): number => {
  const exp = toNum(mapRaw?.[3 + type]);
  let rank = 0;
  // The thresholds grow geometrically, so this terminates; the cap only guards corrupt saves.
  while (rank < 1000 && exp >= getOutpostExpFormula(rank, type)) rank++;
  return rank;
};

// game: "isMapPurified"
export const isMapPurified = (mapRaw: any[] | undefined): number => {
  if (!Array.isArray(mapRaw) || mapRaw.length < 2) return 0;
  return Math.min(getOutpostExpRank(mapRaw, 4), 1);
};

// game: "OutpostKillsReq" - RG_KillReq is a sparse override table, everything else falls back.
export const getOutpostKillsReq = (mapIndex: number): number => {
  const override = (royalKillRequirements as Record<string, number>)?.[`${mapIndex}`];
  if (override != null) return toNum(override);
  const world = Math.floor(mapIndex / 50);
  const baseKills = toNum((mapDetails as any)?.[mapIndex]?.[0]?.[0]);
  return 3 * (25 + 5 * mapIndex
    + baseKills
    * Math.pow(1.3 - 0.01 * world, 0.2 * (mapIndex - 50 * world))
    * Math.pow(4, world)
    * (1 + 29 * Math.min(1, world)));
};

// game: "ResNodeQTYmax"
const getResourceNodeMax = (nodeIndex: number, baseMaxQuantity: number, nodeLevel: number): number =>
  5 * baseMaxQuantity * Math.pow(1.5, nodeLevel) * Math.pow(5, Math.floor(nodeIndex / RESOURCE_NODES_PER_WORLD));

// The dashboard's per-upgrade toggle key: "FULL_CLEAR" -> "fullClear", which its chips print as "Full Clear".
export const orbletUpgradeKey = (name: string): string => `${name ?? ''}`.toLowerCase()
  .replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
export const ORBLET_UPGRADE_KEYS: string[] = liveEntries<any>(orbletMarketCatalog as any[])
  .map(({ entry }) => orbletUpgradeKey(entry?.name));

const GLORIFICATION_INDEX = 4;
const GLORIFICATION_CHANCE = 0.1;
const GLORIFICATION_LINE = '10%_chance_to_Glorify_the_current_Outpost';

// game: "OrbletMarketCost" - the floor only applies below 1e6.
const getOrbletCost = (entry: any, level: number): number => {
  const cost = level + toNum(entry?.baseCost) * Math.pow(toNum(entry?.costScaling), level);
  return cost < 1e6 ? Math.floor(cost) : cost;
};

const getOrbletCostToMax = (entry: any, level: number, maxLevel: number): number => {
  let total = 0;
  for (let next = level; next < maxLevel; next++) total += getOrbletCost(entry, next);
  return total;
};

// split/join, not regex .replace(): the replacement string can itself legitimately contain "$"
// (see below), and String.replace treats "$" specially in its REPLACEMENT argument ($&, $1...),
// which would corrupt exactly that value. Same fix already used in world-7/research.ts.
const replaceToken = (str: string, placeholder: string, value: string): string => str.split(placeholder).join(value);

// The { and } fills of a royal sentence, shared with the Armory's Next level row
export const formatRoyalBonus = (bonus: number): string => gameFill(bonus, bonus >= 1e9 ? 'Big' : 'Comma');
export const formatRoyalMulti = (bonus: number, multiplierInfo?: boolean): string => {
  if (bonus >= 1e9) return gameFill(1 + bonus / 100, multiplierInfo ? 'MultiplierInfo' : 'Big');
  // The game floors } from a bonus of 1e3 up; below 1M it shows its decimals by the site's rule
  return 1 + bonus / 100 < 1e6 || multiplierInfo
    ? gameFill(1 + bonus / 100, 'MultiplierInfo')
    : commaNotation(Math.floor(1 + bonus / 100));
};

const applyBonusTokens = (description: string, bonus: number, dollarValue?: string | null, multiplierInfo?: boolean): string => {
  if (typeof description !== 'string') return '';
  let result = description;
  result = replaceToken(result, '{', formatRoyalBonus(bonus));
  result = replaceToken(result, '}', formatRoyalMulti(bonus, multiplierInfo));
  // Unlike { and }, "$" is not a generic "second bonus" token here (contrast world-7/research.ts):
  // the game's own armory tooltip renderer (MenuType2 == 106 draw loop) hand-picks a different
  // value per upgrade id instead of a shared formula. See resolveArmoryDollarToken. A null/undefined
  // dollarValue means that id's value could not be resolved from data this site has - leave the raw
  // "$" showing rather than guess.
  if (dollarValue != null) {
    result = replaceToken(result, '$', dollarValue);
  }
  // "@" is the game's line break.
  return replaceToken(result, '@', '\n');
};

// What the kingdom banks per hour, per resource index: RG income is passive, so the armory Upgrade
// Optimizer can price upgrades off this instead of a hand-typed rate. A node pays its full rate only
// until it caps, so each one is also capped by what it can still give over `windowHours`.
const computeResourcePerHour = (
  outposts: Outpost[],
  windowHours: number,
  restockUnlocked: boolean
): Record<number, number> => {
  const totals: Record<number, number> = {};
  outposts.forEach(({ connectedNodes }) => {
    connectedNodes.forEach(({ resourceIndex, collectionRate, collected, maxQuantity, exhausted }) => {
      if (resourceIndex < 0 || !(collectionRate > 0)) return;
      // game: "RestockRes" refills every spent node on the daily reset once armory 70 is bought, so
      // over a day the node is worth its whole capacity again. Without it, a spent node is just dead.
      const available = restockUnlocked ? maxQuantity : Math.max(0, maxQuantity - collected);
      if (!restockUnlocked && exhausted) return;
      const sustained = windowHours > 0
        ? Math.min(collectionRate, available / windowHours)
        : collectionRate;
      totals[resourceIndex] = (totals[resourceIndex] ?? 0) + sustained;
    });
  });
  return totals;
};

// The optimizer's entry point, so a caller can ask for a different averaging window than the one
// baked into the parsed account.
export const getRoyalResourcePerHour = (
  account: Account,
  windowHours: number = RESOURCE_PER_HOUR_WINDOW_HOURS
): Record<number, number> => computeResourcePerHour(
  (account as any)?.royalGuardian?.outposts ?? [],
  windowHours,
  (account as any)?.royalGuardian?.outpostStats?.restockUnlocked === true
);

export const getRoyalGuardian = (idleonData: IdleonData, account: Account, characters?: any[]) => {
  const raw = tryToParse((idleonData as any)?.RoyalG) || (idleonData as any)?.RoyalG || [];
  const rawMaps = tryToParse((idleonData as any)?.RoyalMaps) || (idleonData as any)?.RoyalMaps || [];
  const rawSpelunking = tryToParse((idleonData as any)?.Spelunk) || (idleonData as any)?.Spelunk || [];

  const royalStatueLevels: any[] = raw?.[0] ?? [];
  const resourceStorage: any[] = raw?.[1] ?? [];
  const armoryLevels: any[] = raw?.[2] ?? [];
  const progression: any[] = raw?.[3] ?? [];
  const nodeQuantities: any[] = raw?.[4] ?? [];
  const nodeLevels: any[] = raw?.[5] ?? [];
  const flairLevels: any[] = raw?.[22] ?? [];
  const orbletLevels: any[] = raw?.[23] ?? [];

  const slotToId = ((research as any)?.[RESEARCH_ARMORY_SLOT_TO_ID] ?? []).map((id: any) => toNum(id));
  const idToSlot = new Map<number, number>();
  slotToId.forEach((id: number, slot: number) => {
    if (!idToSlot.has(id)) idToSlot.set(id, slot);
  });

  const catalogUpgrades = liveEntries<any>(armoryUpgradesCatalog as any[]);
  const armoryTotalLevels = catalogUpgrades.reduce((sum, { index }) => sum + toNum(armoryLevels?.[index]), 0);
  // game: "ArmoryUpgUNLOCKED" - shelves unlock by count, capped at the number of display slots.
  const unlockedSlots = Math.round(Math.min(
    catalogUpgrades.filter(({ entry }) => armoryTotalLevels >= toNum(entry?.unlockTotalLevels)).length,
    slotToId.length
  ));

  // Shelves unlock by COUNT, so the total that opens shelf N is the Nth smallest threshold in the
  // catalog - NOT the unlockTotalLevels of whichever upgrade happens to sit in that shelf, which is
  // the entry's own gate and runs out of order against the shelf layout.
  const shelfUnlockThresholds = catalogUpgrades
    .map(({ entry }) => toNum(entry?.unlockTotalLevels))
    .sort((a, b) => a - b);

  const armoryBonus = (index: number): number =>
    toNum(armoryLevels?.[index]) * toNum((armoryUpgradesCatalog as any[])?.[index]?.bonusPerLevel);

  // Not sourceName: its title case would lower the game's own capitals ("Global Decree - RG")
  const armorySource = (index: number): string =>
    `Royal Armory (${cleanUnderscore((armoryUpgradesCatalog as any[])?.[index]?.name ?? `${index}`)})`;

  // game: "SupportEXP" / "SupportCollection" - one formula, the % a single support camp adds.
  const supportBonus = 200 * (1 + armoryBonus(43) / 100) + getJellyBonus(account, 41);

  // The armory calls AllMasterclassCostRedux only - NOT First3MC_CostRedux, which the game reserves
  // for grimoire/compass/tesseract (see getMasterclassCostReduction in misc.ts). account.royalGuardian
  // read here is this section's own PREVIOUS pass (multi-pass serialization, parsers/index.ts) -
  // stable by the final pass, since the orblet BARGAIN level this reads is invariant across passes.
  const costReduction = getAllMasterclassCostRedux(account, undefined);

  // Moved ahead of `upgrades` (below): several armory tooltips' "$" token resolves to values that
  // are themselves derived from outposts built / orblet levels / the selected Compounding
  // Outposting stat, none of which depend on the armory upgrades array itself.
  const outposts: OutpostBase[] = (Array.isArray(rawMaps) ? rawMaps : [])
    .map((mapRaw: any, mapIndex: number) => ({ mapRaw, mapIndex }))
    // game: every outpost read is guarded with `3 <= RoyalMaps[i].length`.
    .filter(({ mapRaw }) => Array.isArray(mapRaw) && mapRaw.length >= 3)
    .map(({ mapRaw, mapIndex }) => {
      const ranks = OUTPOST_RANK_NAMES.map((_, type) => getOutpostExpRank(mapRaw, type));
      return {
        mapIndex,
        expandedBarracks: toNum(mapRaw?.[0]),
        advancedLogistics: toNum(mapRaw?.[1]),
        greaterEducation: toNum(mapRaw?.[2]),
        ranks,
        rankExp: OUTPOST_RANK_NAMES.map((_, type) => toNum(mapRaw?.[3 + type])),
        purified: isMapPurified(mapRaw) >= 1,
        boosted: toNum(mapRaw?.[12]) >= 1,
        isSupport: toNum(mapRaw?.[10]) === 1,
        supportLinks: CONNECTION_SLOTS
          .map((slot) => toNum(mapRaw?.[slot]))
          .filter((value) => value >= SUPPORT_LINK_BASE)
          .map((value) => Math.round(value - SUPPORT_LINK_BASE)),
        unitConfiguration: `${mapRaw?.[11] ?? ''}`,
        killsRequired: getOutpostKillsReq(mapIndex),
        raw: mapRaw
      };
    });

  // A map with exactly one RoyalMaps entry is being cleared toward an outpost: the game's collect
  // loop tests `0 < length && 2 > length` and pours UnitSpecEffect(4) militia kills into [0].
  // These are deliberately NOT outposts, so they are reported separately.
  const clearingMaps = (Array.isArray(rawMaps) ? rawMaps : [])
    .map((mapRaw: any, mapIndex: number) => ({ mapRaw, mapIndex }))
    .filter(({ mapRaw }) => Array.isArray(mapRaw) && mapRaw.length === 1)
    .map(({ mapRaw, mapIndex }) => {
      const kills = toNum(mapRaw?.[0]);
      const killsRequired = getOutpostKillsReq(mapIndex);
      return {
        mapIndex,
        name: `${(mapNames as any)?.[`${mapIndex}`] ?? ''}`.replace(/_/g, ' '),
        ...getMapMonster(mapIndex),
        world: 1 + Math.floor(mapIndex / 50),
        kills,
        killsRequired,
        progress: killsRequired > 0 ? Math.min(1, kills / killsRequired) : 0
      };
    });

  // game: "TotalStatz" - five cached aggregates over RoyalG/RoyalMaps.
  const totalStatz = [
    (Array.isArray(nodeLevels) ? nodeLevels : []).reduce((sum: number, level: any) => sum + toNum(level), 0),
    outposts.reduce((sum, o) => sum + o.expandedBarracks + o.advancedLogistics + o.greaterEducation, 0),
    outposts.filter(({ ranks }) => ranks[4] >= 1).length,
    Array.from({ length: 8 }, (_, world) => lavaLog(toNum(resourceStorage?.[10 * world])))
      .reduce((sum, value) => sum + value, 0),
    outposts.length
  ];

  const hasRoyalGuardian = (characters ?? []).some((character: any) =>
    checkCharClass(character?.class, CLASSES.Royal_Guardian));
  // The game gates the whole kingdom on CharacterClass == 16 ("KingdomEnabled"), which has no
  // account-level answer; an account owns the kingdom once any character is a Royal Guardian.
  // The armory/outpost fallbacks catch a save whose characters have not been parsed yet.
  const unlocked = hasRoyalGuardian || armoryTotalLevels > 0 || outposts.length > 0;

  const selectedRogIndex = Math.round(toNum(progression?.[2]));
  // game: "OutpostROGbon" - only the selected bonus is live, the rest sit at the 1x identity.
  // The game's own Math.max(1, TotalStatz(4) - 6) floors the scale at 1 even with no outposts, so
  // an account with no kingdom at all has to be held at the identity here instead.
  const compounding = Math.max(1, totalStatz[4] - 6);
  const rogScale = compounding / (40 + compounding);
  const rogMultipliers = [10, 2, 1, 4];
  const rogBonuses = ROG_BONUS_NAMES.map((name, index) => ({
    index,
    name,
    selected: unlocked && selectedRogIndex === index,
    value: unlocked && selectedRogIndex === index ? 1 + rogScale * rogMultipliers[index] : 1
  }));

  // Also moved ahead of `upgrades`: several "$" tokens read the OTHER catalog's own bonus (orblet
  // market), so it has to exist before the armory map runs rather than after it.
  const outpostsToGlorify = outposts.filter(({ boosted }) => !boosted).length;
  const orbletUpgrades: OrbletUpgrade[] = liveEntries<any>(orbletMarketCatalog as any[]).map(({ entry, index }) => {
    const isGlorification = index === GLORIFICATION_INDEX;
    const level = toNum(orbletLevels?.[index]);
    const bonus = Math.floor(toNum(entry?.bonusPerLevel) * level);
    const maxLevel = toNum(entry?.maxLevel);
    return {
      ...entry,
      index,
      level,
      maxLevel,
      bonus,
      bonusPerLevel: toNum(entry?.bonusPerLevel),
      cost: getOrbletCost(entry, level),
      costToMax: isGlorification ? 0 : getOrbletCostToMax(entry, level, maxLevel),
      // game: every attempt sets the level to 1, so from the second on it costs the level 1 price.
      glorification: isGlorification
        ? { outpostsLeft: outpostsToGlorify, averageCost: outpostsToGlorify * getOrbletCost(entry, 1) / GLORIFICATION_CHANCE }
        : null,
      maxed: isGlorification ? outposts.length > 0 && outpostsToGlorify === 0 : maxLevel > 0 && level >= maxLevel,
      // game: for GLORIFICATION (index 4) this "$" is overwritten with one of three strings about the CURRENT map's own
      // outpost (no outpost / not glorified / glorified): the line that says what the upgrade does stands for them. Every
      // other orblet description's placeholders are the shared {/} bonus pair only.
      description: applyBonusTokens(entry?.description, bonus, isGlorification ? GLORIFICATION_LINE : null)
    };
  });
  const orbletBonus = (index: number): number => orbletUpgrades.find((u) => u.index === index)?.bonus ?? 0;

  // game: "_ItemsAndStorageOWNED.h.Orblet" - the spendable balance shown above the Orblet Market.
  // The Orb drops Orblets on the ground and the pickup handler has no special case for them, so
  // they sit in the farming character's inventory until deposited; the chest alone reads 0 mid-farm.
  const orblets = calcTotalItemOwned((account as any)?.storage, characters, 'Orblet');

  // game: "BarExpRate_Base" - the per-Rank-Type EXP/hr rate behind Peacetime Militia (17) and the
  // five specialist Rank-unit tooltips (20 Trade, 22 Intel, 24 Command, 25 Military, 26 Purity).
  // State-Wide Propaganda (ArmoryUpgBonus 77) multiplies the Rank Type the player chose (RoyalG[3][7]); before
  // 2.3.564 the game read Spelunk ShopUpgBonus(77), past the end of that catalog, so it did nothing.
  const RANK_TYPE_ARMORY_ID = [20, 22, 24, 25, 26]; // Trade, Intel, Command, Military, Purity
  const STATEWIDE_PROPAGANDA = 77;
  const getBarExpRateBase = (rankType: number): number => {
    const stronkRank = 1 + orbletBonus(6) / 100; // game: OrbletMarketBonus(6), orblet "STRONK_RANK"
    const purityHardhat = rankType === 4 ? 1 + getSpelunkingBonus(account, 65) / 100 : 1; // ShopUpgBonus(65)
    const propaganda = armoryBonus(STATEWIDE_PROPAGANDA);
    const propagandaMulti = propaganda >= 1 && rankType === toNum(progression?.[7]) ? 1 + propaganda / 100 : 1;
    return (1 + armoryBonus(RANK_TYPE_ARMORY_ID[rankType]) / 100) * stronkRank * purityHardhat * propagandaMulti;
  };

  // game: "XtraClearKillz" / "UnitSpecEffect"(4) - the militia/active-kill clear rate behind Mighty
  // Militia (23) and the eight per-world militia recruitment tooltips (60-67). getbonus2(1,231,-1)
  // is the Royal Guardian talent WARBOUND_POLITICS (matched by skillIndex in talents.json).
  const activeCharacter = getBestActiveCharacter(characters);
  // game: several outpost formulas read the CURRENTLY-PLAYED character's own Lv0[0] (class level).
  // There is no "current" character offline, so use the highest class level among the account's
  // Royal Guardians.
  const rgClassLevel = (characters ?? [])
    .filter((character: any) => checkCharClass(character?.class, CLASSES.Royal_Guardian))
    .reduce((max: number, character: any) => Math.max(max, toNum(character?.level)), 0);
  const warboundPoliticsBonus = Math.max(1, getHighestTalentAcrossCharacters(characters, 'WARBOUND_POLITICS', activeCharacter));
  const xtraClearKillz = warboundPoliticsBonus * (1 + (orbletBonus(3) + getAdviceFishBonus(account, 6)) / 100)
    * (1 + getJellyBonus(account, 2) / 100);
  const militiaClearRate = 4000 * (1 + armoryBonus(23) / 100) * xtraClearKillz; // game: "UnitSpecEffect"(4)

  // game: "BarExpRate" - EXP/hr into one rank bar of one outpost. The Glorified 2x used to be
  // dead here (it doubled rBarXPdn, which BarExpRate_Base then reassigned); 2.3.527 moved it onto
  // rBarXPdn2 so it now applies.
  const getBarExpRate = (rankType: number, mapIndex: number): number => {
    const intelRank = getOutpostExpRank(rawMaps?.[mapIndex], 1);
    const glorified = toNum(rawMaps?.[mapIndex]?.[12]) >= 1 ? 2 : 1;
    // game: 2.3.530 fixed Greater Education (3rd outpost upgrade, OutpostLV_Bonuses(2) = 10 per
    // level) to actually pay out - it now seeds rBarXPdn2 before the Glorified 2x, so Glorified
    // doubles the educated rate rather than replacing it.
    const greaterEducation = 1 + (10 * toNum(rawMaps?.[mapIndex]?.[2])) / 100;
    return getBarExpRateBase(rankType)
      * greaterEducation
      * glorified
      * (1 + (200 * isMapPurified(rawMaps?.[mapIndex])) / 100)
      * (1 + (intelRank * armoryBonus(72)) / 100)
      * (1 + (supportBonus * (supportCounts.get(mapIndex) ?? 0)) / 100)
      * (1 + getJellyBonus(account, 1) / 100);
  };

  // game: "ActiveKillClear" - kills/hr you clear yourself, gated behind armory 58.
  const activeKillClear = armoryBonus(58) >= 1
    ? (1 + armoryBonus(58) / 100) * xtraClearKillz
    : 0;

  // game: "RatResp" / "RatDMG" - the Verminous Rat that drops Parchments of Enchantment.
  const ratRespawn = Math.max(5, 60 / (1 + (armoryBonus(33) + armoryBonus(34)) / 100));
  const ratDamage = (10 + armoryBonus(35)) * (1 + armoryBonus(36) / 100);

  // game: "RI_chance" / "RI_mobs" - Regal Intervention (talent 229) on a Divine Intervention respawn.
  const regalChance = getHighestTalentAcrossCharacters(characters, 'REGAL_INTERVENTION', activeCharacter) / 100
    * (1 + orbletBonus(5) / 100)
    + getJellyBonus(account, 56) / 1e3;
  // The game adds 10 more mobs on a purified map by reading CurrentMap, which has no offline
  // answer, so both ends are reported instead of guessing which map the player is standing on.
  const regalMobs = Math.floor(
    getHighestTalentAcrossCharacters(characters, 'REGAL_INTERVENTION', activeCharacter, 'y')
    + getSushiBonus(account, 61)
    + getJellyBonus(account, 35));

  // game: "OrbletMultiDrop" - chance the Orb's 1-per-1000-kills drop comes out doubled.
  const orbletMultiDrop = getHighestTalentAcrossCharacters(characters, 'LIL\'_ORBLETS', activeCharacter)
    + getSushiBonus(account, 59);

  // game: "ParchmentDrop" - 1-in-N chance a Verminous Rat drops a Parchment of Enchantment.
  const parchmentDropChance = armoryBonus(37) >= 1
    ? 0.001 * (1 + (armoryBonus(38) + orbletBonus(9)
      + (isCompanionBonusActive(account, 172) ? (account?.companions?.list?.at(172)?.bonus ?? 0) : 0)
      + getJellyBonus(account, 40)) / 100)
    : 0.001;

  // game: "MarbleDrop" - the Royal Marble drop chance. The game passes floor(CurrentMap / 50), so
  // the chance worsens per world and there is no single account-wide number; every world's chance
  // is reported instead of guessing which map the player is standing on.
  // The talent is 232 AESTHETIC_POLITICS ("Monsters in outposts drop Marble {x more often"). N.js
  // caught up in 2.3.527, the patch that untangled Warbound Politics from Aesthetic Politics.
  const marbleBonuses = productGroup('Every world', [
    multiplier(sourceName('Talent', 'AESTHETIC_POLITICS'),
      Math.max(1, getHighestTalentAcrossCharacters(characters, 'AESTHETIC_POLITICS', activeCharacter))),
    additiveGroup('Marble drop rate', [
      percent(armorySource(41), armoryBonus(41)),
      percent('Sushi Station', getSushiBonus(account, 62), { link: SUSHI_BONUSES_LINK }),
      percent('Arcade (Marble Drop Rate)', toNum(getArcadeBonus(account?.arcade?.shop, 'Marble_Drop_Rate')?.bonus)),
      percent(companionLineName(172), isCompanionBonusActive(account, 172) ? (account?.companions?.list?.at(172)?.bonus ?? 0) : 0),
      // game: EtcBonuses("107"). The Legion Commander Bicorne is the only item carrying
      // "%_MARBLE_DROP", and premium helmets reach the game's total through the hat rack.
      percent('Hat Rack', getHatRackBonus(account, '%_MARBLE_DROP'))
    ]),
    multiplier('Lore boss', toNum(rawSpelunking?.[0]?.[MARBLE_LORE_CAVE]) >= 1 ? 1.5 : 1, { link: LORE_BOSSES_LINK })
  ]);
  const marbleDropMulti = evaluateBreakdownNode(marbleBonuses);
  const marbleWorldCount = Math.floor((((mapDetails as any[])?.length ?? 1) - 1) / MAPS_PER_WORLD) + 1;
  const marbleDropChance = Array.from({ length: marbleWorldCount },
    (_unused, world) => marbleDropMulti * getMarbleBaseChance(world));
  // game: the kill roll is MarbleDrop(world) * max(1, 100 - RoyalG[3][5]). RoyalG[3][5] counts every
  // marble ever dropped and only goes up, so the first marble is 99x likelier and the boost fades to
  // nothing by the 99th. The armory shelf 41 text quotes the unboosted chance, so both are kept.
  const marblesDropped = toNum(raw?.[3]?.[5]);
  const marbleEarlyBoost = Math.max(1, 100 - marblesDropped);
  // game: no marble drops at all until the Royal Marble shelf (armory 41) has a level (1 <= RoyalG[2][41])
  const marbleShelfBought = toNum(armoryLevels?.[41]) >= 1;
  const marbleDropChanceEffective = marbleDropChance.map((chance) => (marbleShelfBought ? Math.min(1, chance * marbleEarlyBoost) : 0));

  // game: the Royal Armory list (N.js MenuType2 == 106 draw loop) overwrites the raw "$" in
  // CustomLists.ArmoryUpg[id][9] with a value it hand-picks per shelf id - there is no shared
  // "$ = second bonus" formula the way research.ts's {}/$/^ pairs work, so each id is modelled
  // individually below.
  const resolveArmoryDollarToken = (index: number): string | null => {
    switch (index) {
      case 0: // Resource_Grades - game: "ResNodes_LVUPbon" is a flat constant
        return commaNotation(25);
      case 1: { // Perfect_Purification - game: "OutpostPurifyBonus"
        const purifyMulti = 200 + armoryBonus(1);
        return String(Math.round(100 * (1 + purifyMulti / 100)) / 100);
      }
      case 17: // Peacetime_Milita - exactly half the Military Rank unit's own EXP rate
        return gameFill(getBarExpRateBase(3) / 2, 'Small');
      case 41: // Royal_Marble - game: commaNotation(1 / MarbleDrop(0, 0)), so the world 1 chance
        return gameFill(1 / marbleDropChance[0], 'Comma', { whole: true });
      case 18: // Global_Decree_-_RG
        return gameFill(totalStatz[0] * armoryBonus(18), 'Comma');
      case 19: // Wonderful_Workers - game: "UnitSpecEffect"(0)
        return gameFill(50 + armoryBonus(19), 'Comma');
      case 21: // Great_Guards - game: "UnitSpecEffect"(2)
        return gameFill(25 + armoryBonus(21), 'Comma');
      case 20: case 22: case 24: case 25: case 26: {
        const rankType = RANK_TYPE_ARMORY_ID.indexOf(index);
        return gameFill(getBarExpRateBase(rankType), 'MultiplierInfo');
      }
      case 23: // Mighty_Militia
        return gameFill(militiaClearRate, 'Comma');
      case 37: // Parchment_of_Enchantment
        return gameFill(1 / parchmentDropChance, 'Comma', { whole: true });
      case 39: // Parchment_Doubleprint - game: ParchmentDouble = ArmoryUpgBonus(39)/100, the *100 here cancels that
        return gameFill(armoryBonus(39), 'Small');
      case 40: // Parchment_Recycling - game: ParchmentRecycle = min(0.75, ArmoryUpgBonus(40)/100), *100 cancels
        return gameFill(Math.min(75, armoryBonus(40)), 'Small');
      case 42: { // Support_Camps - SupportEXP and SupportCollection share one formula
        const supportMulti = gameFill(1 + supportBonus / 100, 'MultiplierInfo');
        return `${supportMulti}x_EXP_&_${supportMulti}x_Collection_Rate!`;
      }
      case 44: // Savage_Strongholds - game: "SavageCollection"
        return gameFill(5 * (1 + armoryBonus(69) / 100), 'MultiplierInfo');
      case 50:
        return gameFill(totalStatz[1] * armoryBonus(50), 'Comma');
      case 51:
        return gameFill(totalStatz[2] * armoryBonus(51), 'Comma');
      case 53: // Tip-Top_'sources - game: CommaNotation(TotalStatz(3) * ArmoryUpgBonus(53))
        return gameFill(totalStatz[3] * armoryBonus(53), 'Comma');
      case 52: // Experiential_Triumph
        return gameFill(Math.floor(Math.max(0, rgClassLevel - 1000) / 100) * armoryBonus(52), 'Comma');
      case 60: case 61: case 62: case 63: case 64: case 65: case 66: case 67:
        return militiaClearRate > 1e7
          ? gameFill(militiaClearRate, 'Big')
          : gameFill(militiaClearRate, 'Comma');
      case 68: { // Kingdom_Sovereignty - next recruit, keyed off the upgrade's OWN level (one per recruit)
        const level = toNum(armoryLevels?.[68]);
        const { role: roleByLevel, world: worldByLevel } = gameTables.royalRecruitOrder;
        if (level >= roleByLevel.length) return "None._You've_recruited_them_all!";
        const role = gameTables.royalRecruitClasses[toNum(roleByLevel[level])];
        return `${role}_for_World_${worldByLevel[level]}`;
      }
      case 71: // Trading_Rank
        return armoryBonus(71) >= 1
          ? `_@_You_now_get_+1_additional_PTS_every_${Math.round(11 - armoryBonus(71))}_Ranks`
          : '';
      case 79: { // Compounding_Outposting - the same OutpostROGbon this parser already exposes as
        // outpostStats.rogBonuses, just formatted inline for the tooltip.
        const selected = rogBonuses[selectedRogIndex];
        const multiplierText = gameFill(selected?.value ?? 1, 'MultiplierInfo');
        return `${multiplierText}x ${selected?.name ?? ''}`;
      }
      default:
        return null;
    }
  };

  const upgrades: ArmoryUpgrade[] = catalogUpgrades.map(({ entry, index }) => {
    const level = toNum(armoryLevels?.[index]);
    const bonus = level * toNum(entry?.bonusPerLevel);
    const slot = idToSlot.has(index) ? (idToSlot.get(index) as number) : -1;
    const maxLevel = toNum(entry?.maxLevel);
    // The game reads the currency off ArmoryUpg[slot][3] - the raw shelf slot, not the upgrade id -
    // for the icon, the affordability check and the deduction alike, so mirror the slot lookup.
    const currencyRow = slot >= 0 ? (armoryUpgradesCatalog as any[])?.[slot] : undefined;
    const costResourceIndex = slot >= 0 ? toNum(currencyRow?.costResourceIndex) : -1;
    return {
      ...entry,
      index,
      level,
      maxLevel,
      bonus,
      bonusPerLevel: toNum(entry?.bonusPerLevel),
      unlockTotalLevels: toNum(entry?.unlockTotalLevels),
      // The total armory levels that open this upgrade's SHELF, which is what the player is buying
      // toward: its own unlockTotalLevels only feeds the shelf count.
      shelfUnlockTotalLevels: slot >= 0 ? toNum(shelfUnlockThresholds?.[slot]) : 0,
      unlocked: slot >= 0 && slot < unlockedSlots,
      maxed: maxLevel < 999 && level >= maxLevel,
      slot,
      cost: getArmoryUpgradeCost(slot, slotToId, armoryLevels, costReduction, account),
      costResourceIndex,
      costResourceRawName: costResourceIndex >= 0 ? `RGres${costResourceIndex}` : '',
      description: applyBonusTokens(entry?.description, bonus, resolveArmoryDollarToken(index)),
      // The sentence before its fills, so the Armory's Next level row knows its unit
      rawDescription: entry?.description,
      nextLevelBonus: (level + 1) * toNum(entry?.bonusPerLevel)
    };
  });

  const royalReverenceMulti = 1 + armoryBonus(ARMORY_ROYAL_REVERENCE) / 100;
  const statueNames: any[] = (research as any)?.[RESEARCH_ROYAL_STATUE_NAMES] ?? [];
  const statueBase: any[] = (research as any)?.[RESEARCH_ROYAL_STATUE_BASE] ?? [];
  const statuePerLevel: any[] = (research as any)?.[RESEARCH_ROYAL_STATUE_PER_LEVEL] ?? [];

  const royalStatues: RoyalStatue[] = statueBase.map((_: any, index: number) => {
    const level = toNum(royalStatueLevels?.[index]);
    const baseBonus = toNum(statueBase?.[index]);
    const bonusPerLevel = toNum(statuePerLevel?.[index]);
    // game: "StatueBon" - level 0 gives nothing, level 1 gives the base, then per-level on top.
    const bonus = level === 0
      ? 0
      : royalReverenceMulti * (baseBonus + bonusPerLevel * Math.max(0, level - 1));
    const rawName = `${statueNames?.[index] ?? index}`;
    return {
      index,
      rawName,
      // game: the statue panel's } is always MultiplierInfo
      description: applyBonusTokens(rawName, bonus, null, true),
      level,
      bonus,
      baseBonus,
      bonusPerLevel,
      upgradeOdds: getRoyalStatueOdds(index, level),
      cost: 1, // game: "Statue_Cost"
      costItem: level === 0 ? `RGshard${index}` : 'RGenh',
      // game: the statue panel's "You have: N" of its cost item (its marble at Lv 0, Parchments after), chest and
      // inventories; Statue_CanAfford greys the button below the one-item cost
      owned: calcTotalItemOwned((account as any)?.storage, characters, level === 0 ? `RGshard${index}` : 'RGenh'),
      // Each statue goes with its marble (RGshard): "Leafy Marble" names the Leafy statue
      marbleName: (items as any)?.[`RGshard${index}`]?.displayName,
      named: !/^\d+$/.test(rawName)
    };
  });

  const flairUnlocked = armoryBonus(ARMORY_STATUE_FLAIR) >= 1;
  const statueFlairMaxLevel = getStatueFlairMaxLevel(account);
  const statueFlair: StatueFlair[] = liveEntries<any>(statuesCatalog as any[]).map(({ entry, index }) => {
    const level = toNum(flairLevels?.[index]);
    // game: "SF_bonus"
    const bonus = 2 * (300 * level + 100 * Math.floor(level / 2) + 200 * Math.floor(level / 3));
    const shardIndex = toNum(entry?.flairShardIndex);
    return {
      index,
      name: entry?.name ?? '',
      level,
      maxLevel: statueFlairMaxLevel,
      cost: getStatueFlairCost(index, level),
      bonus,
      expMulti: 1 + bonus / 100, // game: "StatueEXPmulti"
      shardIndex,
      costItem: `RGshard${shardIndex}`
    };
  });
  const statueFlairMarbleTotals = getStatueFlairMarbleTotals(statueFlair,
    (costItem) => calcTotalItemOwned((account as any)?.storage, characters, costItem));

  // Node -> outposts, read off the connection slots of every map that has an outpost.
  const mapsByNode = new Map<number, number[]>();
  (Array.isArray(rawMaps) ? rawMaps : []).forEach((mapRaw: any, mapIndex: number) => {
    if (!Array.isArray(mapRaw) || mapRaw.length <= 1) return;
    CONNECTION_SLOTS.forEach((slot) => {
      const link = Math.round(toNum(mapRaw?.[slot]));
      if (!(link >= 0) || link > MAX_NODE_LINK) return;
      mapsByNode.set(link, [...(mapsByNode.get(link) ?? []), mapIndex]);
    });
  });

  const resources: RoyalResource[] = liveEntries<any>(royalResourcesCatalog as any[]).map(({ entry, index }) => {
    const resourceIndex = toNum(entry?.resourceIndex);
    const nodeLevel = toNum(nodeLevels?.[index]);
    const baseMaxQuantity = toNum(entry?.baseMaxQuantity);
    const world = Math.floor(index / RESOURCE_NODES_PER_WORLD);
    const connectedMaps = mapsByNode.get(index) ?? [];
    const connectedMap = connectedMaps.length > 0 ? connectedMaps[0] : -1;
    // game: RoyalG[4] counts what CollectAll has pulled out of the node, and the same statement
    // that reaches ResNodeQTYmax writes -1 in its place. -1 is therefore "spent", not "nothing
    // collected yet": clamping it to 0 reports an exhausted node as an untouched one.
    const rawCollected = toNum(nodeQuantities?.[index]);
    const exhausted = rawCollected < 0;
    const collected = Math.max(0, rawCollected);
    const maxQuantity = getResourceNodeMax(index, baseMaxQuantity, nodeLevel);
    return {
      index,
      world: world + 1,
      connectedMaps,
      connectedMap,
      x: toNum(entry?.x),
      y: toNum(entry?.y),
      resourceIndex,
      empty: resourceIndex === -1,
      nodeLevel,
      collected,
      maxQuantity,
      stored: resourceIndex >= 0 ? toNum(resourceStorage?.[resourceIndex]) : 0,
      rawName: resourceIndex >= 0 ? `RGres${resourceIndex}` : '',
      connected: connectedMaps.length > 0,
      anchorX: toNum(entry?.x) + NODE_ANCHOR[0],
      anchorY: toNum(entry?.y) + NODE_ANCHOR[1],
      // Read from the map catalog rather than the built outposts, so the name survives even if the
      // outpost list is filtered.
      connectedMapName: connectedMap >= 0
        ? `${(mapNames as any)?.[`${connectedMap}`] ?? ''}`.replace(/_/g, ' ')
        : '',
      // An exhausted node pays out nothing until RestockRes resets it (armory 70), which also
      // levels it up when armory 0 is bought, raising its capacity 1.5x.
      exhausted,
      fillPercent: exhausted ? 1 : maxQuantity > 0 ? Math.min(1, collected / maxQuantity) : 0
    };
  });

  // Everything below is derived from the whole kingdom (support links, aggregate stats, the orblet
  // and armory catalogs), so it runs as a second pass over the outposts built above rather than
  // inside their map.
  const unitsUnlocked = Math.round(Math.min(4, 1 + [27, 28, 29]
    .reduce((sum, id) => sum + Math.min(1, armoryBonus(id)), 0))); // game: "UnitsUnlocked"
  const gedUnlocked = armoryBonus(57) >= 1; // game: "GEDunlocked"
  const barsUnlocked = RANK_BAR_UNLOCK_ARMORY_ID.map((id) => toNum(armoryLevels?.[id]) >= 1);
  // game: "MapWorldsUnlocked"
  const worldsUnlocked = Math.round(1 + [2, 3, 4, 5, 6, 7, 8].reduce((sum, id) => sum + armoryBonus(id), 0));

  // game: "TotalSupports" - a support outpost credits BOTH of its link slots, and the game does not
  // skip an unset slot, so an unlinked -1 lands harmlessly under its own key.
  const supportCounts = new Map<number, number>();
  outposts.filter(({ isSupport }) => isSupport).forEach(({ raw: mapRaw }) => {
    [8, 9].forEach((slot) => {
      const target = Math.round(toNum(mapRaw?.[slot]) - 1000);
      supportCounts.set(target, (supportCounts.get(target) ?? 0) + 1);
    });
  });

  // game: "UnitSpecEffect" - only the four indices the outpost panel itself reads.
  const unitSpecEffect = [50 + armoryBonus(19), armoryBonus(20), 25 + armoryBonus(21), armoryBonus(22)];

  // game: the CollectAll loop walks RoyalG[6 + 2*w] / RoyalG[7 + 2*w] for all 8 worlds, so a
  // deployment can point at any map, including one that is already claimed.
  const claimedMaps = new Set(outposts.map(({ mapIndex }) => mapIndex));

  // game: the deployment tick credits the bar its unit's job names - 5/6/7 are Command/Military/
  // Purity - on the map that unit is sent at, while a clearing unit (4) standing on an already
  // claimed map falls through to Peacetime Militia instead. Counted here so an outpost below can
  // price its own rank bars; the per-unit RoyalDeployment list repeats the walk further down.
  const deployedBarUnits: Record<number, number[]> = {};
  const militiaUnitsByMap: Record<number, number> = {};
  for (let unitWorld = 0; unitWorld < UNIT_WORLDS; unitWorld++) {
    const jobs = raw?.[6 + 2 * unitWorld];
    const targets = raw?.[7 + 2 * unitWorld];
    if (!Array.isArray(jobs)) continue;
    for (let slot = 0; slot < Math.min(UNITS_PER_WORLD, jobs.length); slot++) {
      const job = Math.round(toNum(jobs?.[slot]));
      const targetMap = Math.round(toNum(targets?.[slot]));
      if (!(targetMap >= 0)) continue;
      if (job >= UNIT_JOB_BAR_BASE) {
        const rankType = job - UNIT_JOB_BAR_OFFSET;
        if (rankType >= OUTPOST_RANK_NAMES.length) continue;
        const counts = deployedBarUnits[targetMap] ?? OUTPOST_RANK_NAMES.map(() => 0);
        counts[rankType] += 1;
        deployedBarUnits[targetMap] = counts;
      } else if (job === UNIT_JOB_CLEAR && claimedMaps.has(targetMap)) {
        militiaUnitsByMap[targetMap] = (militiaUnitsByMap[targetMap] ?? 0) + 1;
      }
    }
  }
  const peacetimeMilitia = armoryBonus(17) >= 1;

  const companion141 = isCompanionBonusActive(account, 141)
    ? toNum(account?.companions?.list?.at(141)?.bonus)
    : 0;
  const castleConvene = getHighestTalentAcrossCharacters(characters, 'CASTLE_CONVENE', activeCharacter);
  const royalArmoryTalent = getHighestTalentAcrossCharacters(characters, 'ROYAL_ARMORY', activeCharacter);
  const industrialPolitics = Math.max(1,
    getHighestTalentAcrossCharacters(characters, 'INDUSTRIAL_POLITICS', activeCharacter));
  // game: "OutpostResourceRate" - the account-wide half, shared by every outpost.
  const accountRateBonuses = [
    additiveGroup('Resource collection rate', [
      percent(sourceName('Orblet', orbletUpgrades.find(({ index }) => index === 1)?.name), orbletBonus(1)),
      percent('Sushi Station', getSushiBonus(account, 60), { link: SUSHI_BONUSES_LINK }),
      percent(sourceName('Bubble', 'ROYAL_RICHES'), Math.min(50, getBubbleBonus(account, 'ROYAL_RICHES'))),
      percent('Arcade (Kingdom Resources)', toNum(getArcadeBonus(account?.arcade?.shop, 'Kingdom_Resources')?.bonus)),
      // Resource Replenish also pays +1% collection rate per level - the game only started
      // applying it in 2.3.527, when its display was corrected from +5%/lv to +1%/lv.
      percent(armorySource(70), armoryBonus(70))
    ]),
    multiplier(companionLineName(141), 1 + companion141),
    multiplier(armorySource(18), 1 + (totalStatz[0] * armoryBonus(18)) / 100),
    multiplier(armorySource(50), 1 + (totalStatz[1] * armoryBonus(50)) / 100),
    multiplier(armorySource(51), 1 + (totalStatz[2] * armoryBonus(51)) / 100),
    multiplier(armorySource(52), 1 + (Math.floor(Math.max(0, rgClassLevel - 1000) / 100) * armoryBonus(52)) / 100),
    multiplier(armorySource(53), 1 + (totalStatz[3] * armoryBonus(53)) / 100),
    additiveGroup('Talents', [
      percent(sourceName('Talent', 'CASTLE_CONVENE'), castleConvene),
      percent(sourceName('Talent', 'ROYAL_ARMORY'), royalArmoryTalent)
    ]),
    multiplier(sourceName('Talent', 'INDUSTRIAL_POLITICS'), industrialPolitics),
    multiplier('Zenith Market', 1 + getZenithBonus(account, 10) / 100)
  ];
  const everyOutpostGroup = productGroup('Every outpost', accountRateBonuses);

  // game: "SavageCollection" - what a Savage Stronghold piles into its node instead of banking.
  const savageMulti = 5 * (1 + armoryBonus(69) / 100);

  const nodeAt = (nodeIndex: number) => resources.find(({ index }) => index === nodeIndex);
  const outpostNodes = (mapRaw: any, resourceRate: number, mode: number): OutpostNode[] => CONNECTION_SLOTS
    .map((slot) => Math.round(toNum(mapRaw?.[slot])))
    .filter((link) => link >= 0 && link <= MAX_NODE_LINK)
    .map((link) => nodeAt(link))
    .filter((node): node is RoyalResource => node != null && !node.empty)
    .map(({ index, resourceIndex, rawName, nodeLevel, collected, maxQuantity, fillPercent, exhausted }) => {
      // game: CollectAll prices each node at the outpost's rate times the node's own level bonus.
      const rate = resourceRate * (1 + (NODE_LEVEL_RATE_BONUS * nodeLevel) / 100);
      return {
        index,
        resourceIndex,
        rawName,
        nodeLevel,
        collected,
        maxQuantity,
        fillPercent,
        exhausted,
        // Only a Resource Depot banks: CollectAll's outer guard skips a Support Camp entirely, and a
        // Savage Stronghold pours savageMulti times what it pulls straight back into the node.
        collectionRate: mode === 0 ? rate : 0,
        drainRate: mode === 1 ? 0 : mode === 2 ? rate * savageMulti : rate
      };
    });

  const detailedOutposts: Outpost[] = outposts.map((outpost) => {
    const { mapIndex, raw: mapRaw, ranks, expandedBarracks, advancedLogistics, greaterEducation } = outpost;
    const mode = Math.round(toNum(mapRaw?.[10]));
    const outpostWorld = 1 + Math.floor(mapIndex / 50);
    const mapPosition = (mapDetails as any)?.[mapIndex]?.[2] ?? [];
    const mapX = toNum(mapPosition?.[0]) + MAP_ANCHOR[0];
    const mapY = toNum(mapPosition?.[1]) + MAP_ANCHOR[1];
    const onKingdomMap = toNum(mapPosition?.[0]) < OFF_KINGDOM_MAP;

    // game: "TotalUnitsz" - the units assigned in the packed string, plus the stationary ones the
    // outpost earns from its Command Rank (game: "PassiveUnitsz"), which occupy no slot. It rounds
    // up (2.3.531), so each type arrives one rank after the last: rank 1 a Worker, 2 a Trader,
    // 3 a Guard, 4 a Surveyor, then one more of each every 4 ranks.
    const commandRank = ranks[2];
    // game: "PassiveUnitsz"
    const passiveUnits = ROYAL_UNIT_NAMES.map((_, type) => Math.ceil(Math.max(0, commandRank - type) / 4)
      + (type === 0 ? Math.min(1, toNum(mapRaw?.[12])) : 0));
    const packed = `${mapRaw?.[11] ?? ''}`;
    const units = Array.from({ length: UNIT_SLOTS_MAX },
      (_, slot) => Math.round(toNum(packed.charAt(slot)) - UNIT_CHAR_OFFSET));
    const slotCount = getOutpostUnitSlots(expandedBarracks);
    const unitSlots = units.slice(0, slotCount);
    const unitCounts = ROYAL_UNIT_NAMES.map((_, type) =>
      units.filter((unit) => unit === type).length + passiveUnits[type]);

    const supports = supportCounts.get(mapIndex) ?? 0;

    // game: "OutpostPTSleft" - the guard is on the raw array length, so a stub outpost earns nothing.
    let ptsTotal = 0;
    if ((mapRaw?.length ?? 0) > 3) {
      ptsTotal = 2 + getJellyBonus(account, JELLY_OUTPOST_PTS_BY_WORLD[Math.min(7, Math.floor(mapIndex / 50))])
        + armoryBonus(9 + Math.floor(mapIndex / 50)) + ranks[0];
      if (armoryBonus(71) >= 1) ptsTotal += Math.floor(ranks[0] / (11 - armoryBonus(71)));
      if (toNum(mapRaw?.[12]) >= 1) ptsTotal += 10;
    }
    const levels = [expandedBarracks, advancedLogistics, greaterEducation];
    const ptsSpent = levels.reduce((sum, level, index) => sum + level * OUTPOST_UPGRADE_COSTS[index], 0);
    const ptsLeft = Math.round(ptsTotal - ptsSpent);

    // game: "OutpostResourceRate" - the per-outpost half. OutpostLV_Bonuses(1,0) is a flat 5% per
    // Advanced Logistics level; the Expanded Barracks multiplier only starts at level 7, caps at 5x.
    const thisOutpostGroup = productGroup('This outpost', [
      flat('Base rate', OUTPOST_BASE_RATE),
      multiplier('Purified', 1 + ((200 + armoryBonus(1)) * (outpost.purified ? 1 : 0)) / 100, { link: OUTPOSTS_LINK }),
      multiplier('Support Camps', 1 + (supportBonus * supports) / 100, { link: OUTPOSTS_LINK }),
      multiplier(OUTPOST_UPGRADE_NAMES[1], 1 + (5 * advancedLogistics) / 100, { link: OUTPOSTS_LINK }),
      multiplier('Command rank', 1 + (ranks[2] * armoryBonus(73)) / 100, { link: OUTPOSTS_LINK }),
      multiplier('Workers', 1 + (unitSpecEffect[0] * unitCounts[0]) / 100, { link: OUTPOSTS_LINK }),
      multiplier(OUTPOST_UPGRADE_NAMES[0], getBarracksResourceMulti(expandedBarracks), { link: OUTPOSTS_LINK })
    ], { unit: 'flat' });
    const resourceRate = evaluateBreakdownNode(thisOutpostGroup) * evaluateBreakdownNode(everyOutpostGroup);
    const resourceRateBreakdown = createBreakdown('Outpost collection rate', resourceRate, [thisOutpostGroup, everyOutpostGroup]);

    // game: "OutpostRange" - OutpostLV_Bonuses(1,1) is 250 against a soft L/(L+100) curve.
    const rangeUncapped = 80
      + orbletBonus(8)
      + 250 * (advancedLogistics / (advancedLogistics + 100))
      + unitSpecEffect[2] * unitCounts[2]
      + ranks[3] * armoryBonus(74);
    const range = Math.floor(Math.min(999, rangeUncapped));
    const slotGuards = unitSlots.filter((unit) => unit === 2).length;
    const militaryRangePerRank = armoryBonus(74);
    const baseRange = rangeUncapped - unitSpecEffect[2] * slotGuards - ranks[3] * militaryRangePerRank;
    const rangeWithoutGuards = Math.floor(Math.min(999, rangeUncapped - unitSpecEffect[2] * slotGuards));

    // game: the outpost tick pays a bar BarExpRate ONCE PER UNIT feeding it, so a bar with nothing
    // behind it never moves at all. The Trade bar runs on this outpost's own Traders and the Intel
    // bar on its Surveyors; Command/Military/Purity run on the units deployed at this map.
    const deployedBars = deployedBarUnits[mapIndex] ?? [];
    const rankUnits = OUTPOST_RANK_NAMES.map((_, type) => type === 0
      ? unitCounts[1]
      : type === 1 ? unitCounts[3] : (deployedBars[type] ?? 0));
    // game: Peacetime Militia pays an idle clearing unit half of the Military rate, and dumps it on
    // whichever bar has the highest rank. The game's scan starts at Trade and compares with a
    // strict >, so a tie goes to the earliest bar.
    const militiaUnits = peacetimeMilitia ? (militiaUnitsByMap[mapIndex] ?? 0) : 0;
    const militiaBarType = ranks.reduce((best, rank, type) => (rank > ranks[best] ? type : best), 0);

    const rankBars = OUTPOST_RANK_NAMES.map((name, type) => {
      const exp = outpost.rankExp[type];
      const rank = ranks[type];
      // game: "OutpostEXPreq" / "OutpostEXPreqPREV" - the bar runs between two adjacent thresholds.
      const required = getOutpostExpFormula(rank, type);
      const previous = rank === 0 ? 0 : getOutpostExpFormula(rank - 1, type);
      // What one more unit on this bar is worth per hour - the whole rate is this times its units.
      const expPerUnit = getBarExpRate(type, mapIndex);
      const units = rankUnits[type];
      const expPerHour = expPerUnit * units
        + (type === militiaBarType ? (getBarExpRate(3, mapIndex) / 2) * militiaUnits : 0);
      return {
        type,
        name,
        unlocked: barsUnlocked[type],
        rank,
        exp,
        required,
        previous,
        progress: required > previous
          ? Math.min(1, Math.max(0, (exp - previous) / (required - previous)))
          : 0,
        units,
        expPerUnit,
        expPerHour,
        hoursToNextRank: expPerHour > 0 ? Math.max(0, required - exp) / expPerHour : 0
      };
    });

    const upgrades = OUTPOST_UPGRADE_NAMES.map((name, index) => {
      const level = levels[index];
      const cost = OUTPOST_UPGRADE_COSTS[index];
      const barracksMulti = getBarracksResourceMulti(level);
      const effects = [
        [
          { value: `${Math.round(100 * barracksMulti) / 100}x`, label: 'Resource Collection Rate' },
          { value: `${getOutpostUnitSlots(level)}`, label: 'unit slots' }
        ],
        [
          { value: `+${Math.round(5 * level)}%`, label: 'Resource Collection Rate' },
          { value: `+${Math.floor(250 * (level / (level + 100)))}px`, label: 'connection range' }
        ],
        [
          { value: `+${Math.round(10 * level)}%`, label: 'EXP from all units here' }
        ]
      ];
      return {
        index,
        name,
        level,
        cost,
        affordable: ptsLeft >= cost,
        // Greater Education stays locked on every outpost until the armory unlocks it account-wide.
        unlocked: index !== 2 || gedUnlocked,
        effects: effects[index]
      };
    });

    // game's reach test: floor(OutpostRange) + 15 >= distance between the two anchors, and only
    // against the nodes of the outpost's own world, which is all the kingdom screen offers.
    const reachableNodes = onKingdomMap
      ? resources
        .filter((node) => node.world === outpostWorld && !node.empty && !node.connectedMaps.includes(mapIndex))
        .filter((node) => Math.floor(range) + REACH_SLACK >= Math.sqrt(
          Math.pow(mapX - node.anchorX, 2) + Math.pow(mapY - node.anchorY, 2)))
        .map(({ index }) => index)
      : [];

    // A Savage Stronghold pours savageMulti times what it collects into its own node, so its node
    // fills that much faster, while a Support Camp never touches its nodes at all.
    const connectedNodes = outpostNodes(mapRaw, resourceRate, mode);
    const militaryBar = rankBars[3];
    const nodeRankNeeds: OutpostNodeRankNeed[] = onKingdomMap
      ? resources
        .filter((node) => node.world === outpostWorld && !node.empty)
        .map((node) => {
          const distance = Math.sqrt(Math.pow(mapX - node.anchorX, 2) + Math.pow(mapY - node.anchorY, 2));
          const rankNeeded = getMilitaryRankToReach(distance, baseRange, militaryRangePerRank);
          // game: a bar at rank r has passed OutpostEXPformula(r - 1), and the thresholds are absolute.
          const expLeft = rankNeeded != null && rankNeeded > militaryBar.rank
            ? getOutpostExpFormula(rankNeeded - 1, 3) - militaryBar.exp
            : 0;
          return {
            nodeIndex: node.index,
            distance,
            inReach: range + REACH_SLACK >= distance,
            rankNeeded,
            etaHours: rankNeeded == null
              ? null
              : expLeft <= 0 ? 0 : militaryBar.expPerHour > 0 ? expLeft / militaryBar.expPerHour : null
          };
        })
        .sort((a, b) => a.distance - b.distance)
      : [];

    const freshNodeInReach = reachableNodes
      .some((nodeIndex) => resources.find(({ index }) => index === nodeIndex)?.exhausted === false);

    // game: changing a unit re-tests both links against the new range and drops any that no longer
    // reach - a Support Camp's against the other outpost's map, everything else against its node.
    const links: OutpostLink[] = mode === 1
      ? outpost.supportLinks.map((targetMap) => {
        const target = (mapDetails as any)?.[targetMap]?.[2] ?? [];
        return {
          distance: Math.sqrt(Math.pow(mapX - (toNum(target?.[0]) + MAP_ANCHOR[0]), 2)
            + Math.pow(mapY - (toNum(target?.[1]) + MAP_ANCHOR[1]), 2)),
          slack: SUPPORT_REACH_SLACK,
          live: true
        };
      })
      : connectedNodes.map(({ index, exhausted }) => {
        const node = nodeAt(index);
        return {
          distance: Math.sqrt(Math.pow(mapX - toNum(node?.anchorX), 2) + Math.pow(mapY - toNum(node?.anchorY), 2)),
          slack: REACH_SLACK,
          live: !exhausted
        };
      });

    return {
      ...outpost,
      name: `${(mapNames as any)?.[`${mapIndex}`] ?? ''}`.replace(/_/g, ' '),
      ...getMapMonster(mapIndex),
      world: outpostWorld,
      mode,
      modeName: OUTPOST_MODE_NAMES[mode] ?? OUTPOST_MODE_NAMES[0],
      units,
      unitSlots,
      unitCounts,
      passiveUnits,
      supports,
      resourceRate,
      resourceRateBreakdown,
      range,
      rangeUncapped,
      rangeWithoutGuards,
      links,
      ptsLeft,
      ptsSpent,
      ptsTotal,
      rankBars,
      upgrades,
      connectedNodes,
      mapX,
      mapY,
      onKingdomMap,
      reachableNodes,
      baseRange,
      militaryRangePerRank,
      nodeRankNeeds,
      // Set once every outpost's drain is known, below.
      hoursToNodeCap: null,
      freshNodeInReach
    };
  });

  // A unit can only be sent at a map its own world can hold an outpost on, so once every one of
  // them carries an outpost the unit has nowhere better to stand and is not worth reporting. The game
  // also only drops a unit on a map the Royal Guardian has unlocked, so a map none of them can enter
  // yet does not count. Without door data every map does.
  const unlockedMaps = (characters ?? [])
    .filter((character: any) => checkCharClass(character?.class, CLASSES.Royal_Guardian))
    .map((character: any) => getUnlockedMaps(character, characters, account))
    .filter((maps): maps is Set<number> => maps !== null);
  const isMapUnlocked = (mapIndex: number) => unlockedMaps.length === 0
    || unlockedMaps.some((maps) => maps.has(mapIndex));
  const clearableMapsByWorld: Record<number, number> = {};
  // Every map that CAN hold an outpost, claimed or not: the denominator a player checks a world
  // against to notice a bonus map (Rats Nest and friends) they never cleared.
  const slotsByWorld: Record<number, number> = {};
  Object.keys(mapDetails as any).forEach((key) => {
    const mapIndex = Number(key);
    if (!Number.isFinite(mapIndex)) return;
    if (!isOutpostSlot(mapIndex)) return;
    const mapWorld = 1 + Math.floor(mapIndex / 50);
    slotsByWorld[mapWorld] = (slotsByWorld[mapWorld] ?? 0) + 1;
    if (claimedMaps.has(mapIndex) || !isMapUnlocked(mapIndex)) return;
    clearableMapsByWorld[mapWorld] = (clearableMapsByWorld[mapWorld] ?? 0) + 1;
  });

  const deployments: RoyalDeployment[] = [];
  for (let unitWorld = 0; unitWorld < UNIT_WORLDS; unitWorld++) {
    const jobs = raw?.[6 + 2 * unitWorld];
    const targets = raw?.[7 + 2 * unitWorld];
    if (!Array.isArray(jobs)) continue;
    for (let slot = 0; slot < Math.min(UNITS_PER_WORLD, jobs.length); slot++) {
      const job = Math.round(toNum(jobs?.[slot]));
      if (job < UNIT_JOB_CLEAR) continue;
      const targetMap = Math.round(toNum(targets?.[slot]));
      const unassigned = !(targetMap >= 0);
      const targetClaimed = !unassigned && claimedMaps.has(targetMap);
      deployments.push({
        world: unitWorld + 1,
        slot,
        job,
        jobName: ROYAL_UNIT_JOB_NAMES[job] ?? `Job ${job}`,
        mapIndex: targetMap,
        mapName: unassigned
          ? ''
          : `${(mapNames as any)?.[`${targetMap}`] ?? ''}`.replace(/_/g, ' '),
        targetClaimed,
        idle: job === UNIT_JOB_CLEAR && targetClaimed,
        unassigned,
        hasClearableMap: unitWorld + 1 <= worldsUnlocked && (clearableMapsByWorld[unitWorld + 1] ?? 0) > 0
      });
    }
  }

  // game: RoyalG[3][0] runs until the kingdom map is opened, then CollectAll pays all of it in one go.
  const bankedSeconds = Math.max(0, toNum(progression?.[0]));

  // game: the collect loop pays UnitSpecEffect(4) per hour to a clearing map for every job-4 unit
  // sent at it, and only while the map has exactly one RoyalMaps entry (clearingMaps' own filter).
  const detailedClearingMaps: RoyalClearingMap[] = clearingMaps.map((clearingMap) => {
    const militiaUnits = deployments
      .filter(({ job, mapIndex }) => job === UNIT_JOB_CLEAR && mapIndex === clearingMap.mapIndex).length;
    const militiaRate = militiaUnits * militiaClearRate;
    const bankedKills = militiaRate * bankedSeconds / 3600;
    // Banked kills are already owed, so they come off what is left before the ETA.
    const remaining = Math.max(0, clearingMap.killsRequired - clearingMap.kills - bankedKills);
    return {
      ...clearingMap,
      militiaUnits,
      militiaRate,
      bankedSeconds,
      bankedKills,
      hoursToClear: remaining <= 0 ? 0 : militiaRate > 0 ? remaining / militiaRate : null
    };
  });

  // Two outposts can drain the same node, so a node's time to empty has to sum every link.
  const nodeDrain: Record<number, number> = {};
  detailedOutposts.forEach(({ connectedNodes }) => connectedNodes.forEach(({ index, drainRate }) => {
    nodeDrain[index] = (nodeDrain[index] ?? 0) + (drainRate || 0);
  }));
  const detailedResources: RoyalResource[] = resources.map((node) => {
    const drainRate = nodeDrain[node.index] ?? 0;
    const remaining = node.exhausted ? 0 : Math.max(0, node.maxQuantity - node.collected - drainRate * bankedSeconds / 3600);
    return {
      ...node,
      drainRate,
      remaining,
      hoursToEmpty: !node.exhausted && drainRate > 0 ? remaining / drainRate : null
    };
  });
  // The outposts' own copies of their nodes get the same remaining amount, and their time to run out follows it.
  const remainingByNode = new Map(detailedResources.map(({ index, remaining }) => [index, remaining]));
  detailedOutposts.forEach((outpost) => {
    outpost.connectedNodes = outpost.connectedNodes.map((node) => ({ ...node, remaining: remainingByNode.get(node.index) }));
    const nodeHours = outpost.connectedNodes
      .filter(({ exhausted, drainRate }) => !exhausted && drainRate > 0)
      .map((node) => getNodeRemaining(node) / node.drainRate);
    outpost.hoursToNodeCap = nodeHours.length > 0 ? Math.min(...nodeHours) : null;
  });

  const collectionRate = detailedOutposts.reduce((sum, { resourceRate }) => sum + resourceRate, 0);
  const collectionRateBreakdown = createBreakdown('Kingdom collection rate', collectionRate, [
    ...[...new Set(detailedOutposts.map(({ world }) => world))].sort((a, b) => a - b).map((world) => flat(`World ${world}`,
      detailedOutposts.filter((outpost) => outpost.world === world).reduce((sum, { resourceRate }) => sum + resourceRate, 0),
      { link: false })),
    // Already inside every world's rate, so listed beside the sum rather than added to it
    listGroup(everyOutpostGroup.name, accountRateBonuses,
      { formatted: formatBreakdownValue(evaluateBreakdownNode(everyOutpostGroup), 'multiplier') })
  ], { combine: 'sum' });

  return {
    unlocked,
    hasRoyalGuardian,
    deployments,
    raw,
    rawMaps,
    // The stored amount of each resource as a number: past about 1e43 the game saves some as text ("6.05e+43"), and the
    // Armory's cost line, handed the raw text, dropped its "have /" and its colour
    resourceStorage: resourceStorage.map(toNum),
    armory: {
      upgrades,
      totalLevels: armoryTotalLevels,
      unlockedSlots,
      // The total armory levels that open the next shelf, none once every shelf is open
      nextShelfAt: unlockedSlots < slotToId.length ? toNum(shelfUnlockThresholds?.[unlockedSlots]) : null,
      // Display slot -> upgrade id. 69 slots for 83 upgrades: ids 5-8, 13-16, 34, 54, 64-67 have no
      // shelf (the world 5-8 unlocks and militias), so slot index is not the upgrade id.
      slotToId
    },
    royalStatues,
    statueFlair: {
      unlocked: flairUnlocked,
      maxLevel: statueFlairMaxLevel,
      levelCap: STATUE_FLAIR_LEVEL_CAP,
      statues: statueFlair,
      marbleTotals: statueFlairMarbleTotals
    },
    orbletMarket: orbletUpgrades,
    // game: "_ItemsAndStorageOWNED.h.Orblet" - Orblet is a plain CURRENCY item held in inventories
    // and the Storage Chest, so the balance lives there rather than in RoyalG.
    orblets,
    // The handlers that belong to the Royal Guardian's own play rather than to the kingdom map.
    guardian: {
      militiaClearRate,
      activeKillClear,
      ratRespawn,
      ratDamage,
      regalChance,
      regalMobs,
      // game: "RI_mobs" adds 10 on a purified map.
      regalMobsPurified: regalMobs + 10,
      orbletMultiDrop,
      parchmentDropChance,
      // game: "MarbleDrop", one entry per world because the game keys it off the current map.
      marbleDropChance,
      marbleBaseChance: marbleDropChance.map((_chance, world) => getMarbleBaseChance(world)),
      marbleBonuses,
      marblesDropped,
      marbleEarlyBoost,
      // What a kill actually rolls against: the per-world chance with the early-marble boost.
      marbleDropChanceEffective,
      marbleShelfBought,
      royalRadius: ROYAL_RADIUS
    },
    resources: detailedResources,
    clearingMaps: detailedClearingMaps,
    outposts: detailedOutposts,
    resourcePerHour: computeResourcePerHour(detailedOutposts, RESOURCE_PER_HOUR_WINDOW_HOURS,
      armoryBonus(70) >= 1),
    outpostStats: {
      built: totalStatz[4],
      collectionRate,
      collectionRateBreakdown,
      savageMulti,
      // game: "OutpostTypesUnlocked" / "OutpostTypesAllowed" - index 0 (Resource Depot) is
      // uncapped, the other two are bought with armory 42 and 44. The game counts against the cap
      // by walking the 50 maps of ONE world (50 * floor(map / 50) + t), so both the allowance and
      // the usage are PER WORLD, not per account.
      typesUnlocked: Math.round(1 + Math.min(1, armoryBonus(42)) + Math.min(1, armoryBonus(44))),
      typesAllowed: [999, Math.round(armoryBonus(42)), Math.round(armoryBonus(44))],
      slotsByWorld,
      typesUsedByWorld: Object.fromEntries(
        [...new Set(detailedOutposts.map(({ world }) => world))].map((world) => [
          world,
          OUTPOST_MODE_NAMES.map((_, modeIndex) =>
            detailedOutposts.filter((outpost) => outpost.world === world && outpost.mode === modeIndex).length)
        ])),
      unitsUnlocked,
      unitNames: ROYAL_UNIT_NAMES,
      // game: "UnitSpecEffect"(0) - the only unit effect that touches collection, so it is also the
      // lever the "how many Workers does this node actually need" check works against.
      workerRateBonus: unitSpecEffect[0],
      // game: "UnitSpecEffect"(2) - the range each Guard adds, the only thing a Guard does.
      guardRangeBonus: unitSpecEffect[2],
      // game: "Peacetime_Milita" pays a clearing unit half rank EXP on an already claimed map;
      // without it such a unit earns nothing. "Resource_Replenish" is what refills spent nodes on
      // the daily reset, so an account without it never gets a node back.
      peacetimeMilitia: armoryBonus(17) >= 1,
      restockUnlocked: armoryBonus(70) >= 1,
      gedUnlocked,
      barsUnlocked,
      worldsUnlocked,
      totalUpgradeLevels: totalStatz[1],
      purifiedMaps: totalStatz[2],
      totalNodeLevels: totalStatz[0],
      resourceLogTotal: totalStatz[3],
      selectedRogIndex,
      rogBonuses
    }
  };
};

// game: "StatueUpgOdds"
const getRoyalStatueOdds = (index: number, level: number): number => {
  if (level === 0) return 1 / (ROYAL_STATUE_FIRST_ODDS[index] ?? 1);
  return 1 / (10 * Math.ceil(((25 + 15 * Math.pow(index, 2)) * Math.max(1, 1 + (level - 1) / 4)) / 10));
};

// What a node still holds. The save's collected amount stops at the last visit to the kingdom map, so the parser takes
// the banked collection time off too (`remaining`).
export const getNodeRemaining = ({ remaining, collected, maxQuantity }: { remaining?: number; collected: number; maxQuantity: number }): number =>
  remaining ?? Math.max(0, maxQuantity - collected);

// How many of an outpost's slot Workers could be swapped for a Trader while every node it is wired
// to still empties inside `horizonHours`. Workers are the only unit in the collection rate (game:
// "OutpostResourceRate" multiplies by UnitSpecEffect(0) * TotalUnitsz(map, 0)), so dropping k of
// them scales every drain rate by (1 + bonus*(W - k)/100) / (1 + bonus*W/100). Passive Workers are
// excluded from the answer: they occupy no slot, so they cannot be traded away.
export const getSpareWorkers = (outpost: Outpost, horizonHours: number, workerBonus: number): number => {
  const slotWorkers = (outpost?.unitSlots ?? []).filter((unit) => unit === 0).length;
  if (slotWorkers <= 0 || !(workerBonus > 0) || !(horizonHours > 0)) return 0;
  // A Support Camp drains nothing, and an outpost with no live node is the stranded case instead.
  const live = (outpost?.connectedNodes ?? [])
    .filter(({ exhausted, drainRate }) => !exhausted && drainRate > 0);
  if (live.length === 0) return 0;

  const totalWorkers = outpost?.unitCounts?.[0] ?? 0;
  const current = 1 + (workerBonus * totalWorkers) / 100;
  // The tightest node sets the floor: all of them still have to cap inside the horizon.
  const needed = Math.max(...live.map((node) => (getNodeRemaining(node) / horizonHours) / node.drainRate));
  // Already too slow to cap in time, so every Worker on it is pulling its weight. At 0 the banked time alone empties it.
  if (!(needed >= 0) || needed > 1) return 0;

  const minWorkers = Math.max(0, Math.ceil(((current * needed - 1) * 100) / workerBonus - 1e-9));
  return Math.max(0, Math.min(slotWorkers, totalWorkers - minWorkers));
};

// The other side of getSpareWorkers: how many more Workers an outpost needs so every live node it is
// wired to empties inside `horizonHours`. `nodeDrain` is each node's drain summed over every outpost
// wired to it (RoyalResource.drainRate), since a shared node empties on both drains together while
// only this outpost's share grows with its Workers. Adding k Workers scales its own share by
// (1 + bonus*(W + k)/100) / (1 + bonus*W/100). `swappable` counts the slot Traders and Surveyors that
// could become Workers; Guards are left out because dropping one can cut the very link being fed.
// Null when every live node already empties in time.
export const getMissingWorkers = (
  outpost: Outpost,
  horizonHours: number,
  workerBonus: number,
  nodeDrain: Record<number, number> = {}
): { missing: number; swappable: number; hoursToEmpty: number } | null => {
  if (!(workerBonus > 0) || !(horizonHours > 0)) return null;
  const totalWorkers = outpost?.unitCounts?.[0] ?? 0;
  const current = 1 + (workerBonus * totalWorkers) / 100;
  const slow = (outpost?.connectedNodes ?? [])
    .filter(({ exhausted, drainRate }) => !exhausted && drainRate > 0)
    .map((node) => {
      const { index, drainRate } = node;
      const remaining = getNodeRemaining(node);
      const totalDrain = Math.max(drainRate, nodeDrain[index] ?? 0);
      const deficit = remaining / horizonHours - totalDrain;
      const perWorker = (drainRate * workerBonus) / (100 * current);
      return { hoursToEmpty: remaining / totalDrain, missing: Math.ceil((deficit / perWorker) - 1e-9) };
    })
    .filter(({ missing }) => missing > 0);
  if (slow.length === 0) return null;
  const swappable = (outpost?.unitSlots ?? []).filter((unit) => unit === 1 || unit === 3).length;
  return {
    missing: Math.max(...slow.map(({ missing }) => missing)),
    swappable,
    hoursToEmpty: Math.max(...slow.map(({ hoursToEmpty }) => hoursToEmpty))
  };
};

// A node's drain once every outpost wired to it retrains all its slot Traders and Surveyors as
// Workers - the most getMissingWorkers could ever ask for, pooled. Each outpost's extra Workers
// scale only its own share of the drain, by (1 + bonus*(W + k)/100) / (1 + bonus*W/100).
export const getRetrainedNodeDrain = (nodeIndex: number, outposts: Outpost[], workerBonus: number): number =>
  (outposts ?? []).reduce((sum, outpost) => {
    const link = outpost?.connectedNodes?.find(({ index }) => index === nodeIndex);
    if (!link || !(link.drainRate > 0)) return sum;
    const workers = outpost?.unitCounts?.[0] ?? 0;
    const swappable = (outpost?.unitSlots ?? []).filter((unit) => unit === 1 || unit === 3).length;
    const bonus = workerBonus > 0 ? workerBonus : 0;
    return sum + link.drainRate * (1 + (bonus * (workers + swappable)) / 100) / (1 + (bonus * workers) / 100);
  }, 0);

// game's reach test, inverted: floor(min(999, range)) + 15 >= distance holds exactly when the range
// is at least ceil(distance - 15), so this is the lowest Military rank whose range clears that.
export const getMilitaryRankToReach = (distance: number, baseRange: number, perRank: number): number | null => {
  const needed = Math.ceil(distance - REACH_SLACK);
  if (needed > 999) return null;
  if (baseRange >= needed) return 0;
  if (!(perRank > 0)) return null;
  let rank = Math.max(0, Math.ceil((needed - baseRange) / perRank));
  // Float slop on the division, settled against the forward test itself.
  while (rank > 0 && baseRange + (rank - 1) * perRank >= needed) rank--;
  while (baseRange + rank * perRank < needed) rank++;
  return rank;
};

// How many of an outpost's slot Guards could be swapped out. A Guard only adds range, and swapping a
// unit makes the game drop every link the new range no longer reaches. `spare` Guards hold no link
// at all; `parked` ones only hold links to exhausted nodes, so swapping them drops those links and
// they have to be rewired after the restock. Passive Guards occupy no slot, so they never count.
export const getIdleGuards = (outpost: Outpost, guardBonus: number): { spare: number; parked: number } => {
  const slotGuards = (outpost?.unitSlots ?? []).filter((unit) => unit === 2).length;
  const links = outpost?.links ?? [];
  if (slotGuards <= 0 || !(guardBonus > 0) || links.length === 0) return { spare: 0, parked: 0 };
  const rangeUncapped = outpost?.rangeUncapped ?? 0;
  const mostRemovable = (needed: OutpostLink[]) => {
    let removed = 0;
    while (removed < slotGuards && needed.every(({ distance, slack }) =>
      Math.floor(Math.min(999, rangeUncapped - guardBonus * (removed + 1))) + slack >= distance)) {
      removed++;
    }
    return removed;
  };
  const spare = mostRemovable(links);
  return { spare, parked: mostRemovable(links.filter(({ live }) => live)) - spare };
};

// game: "ArmoryUpgCost" - indexed by display slot; only the level and the two per-upgrade cost
// factors come from the upgrade id behind that slot. Exported so the Upgrade Optimizer (task C2)
// can re-price a slot at a hypothetical level without duplicating this formula.
export const getArmoryUpgradeCost = (
  slot: number,
  slotToId: number[],
  armoryLevels: any[],
  costReduction: number,
  account?: any
): number => {
  if (slot < 0) return 0;
  const id = toNum(slotToId?.[slot]);
  if (toNum(armoryLevels?.[46]) < 3 && id === 46) return 2;
  if (toNum(armoryLevels?.[58]) < 1 && id === 58) return 3;
  const upgrade = (armoryUpgradesCatalog as any[])?.[id];
  // game quirk, replicated: the "first 5 / first 10 upgrades" jelly discounts look the SLOT number
  // up in the slot -> id list as if it were an id, and a slot absent from it (-1) gets them twice.
  const slotOrder: string[] = (research as any)?.[RESEARCH_ARMORY_SLOT_TO_ID] ?? [];
  const position = slotOrder.indexOf(`${slot}`);
  const jellyDiscount = Math.max(0, Math.ceil((5 - position) / 5)) * getJellyBonus(account, 11)
    + Math.max(0, Math.ceil((10 - position) / 10)) * getJellyBonus(account, 26);
  return 25 * costReduction
    * Math.pow(1.24, slot)
    * (3 + 5 * slot)
    * (1 / (1 + jellyDiscount / 100))
    * toNum(upgrade?.baseCost)
    * Math.pow(toNum(upgrade?.costScaling), toNum(armoryLevels?.[id]));
};

// These three lists are built with liveEntries(), which drops placeholder catalog rows, so array
// position is not the game's index. Look the entry up by the id it carries.
const byIndex = (entries: any[] | undefined, index: number): any =>
  entries?.find((entry: any) => entry?.index === index);

export const getArmoryUpgradeBonus = (account: Account, index: number): number =>
  byIndex((account as any)?.royalGuardian?.armory?.upgrades, index)?.bonus ?? 0;

export const getRoyalStatueBonus = (account: Account, index: number): number =>
  (account as any)?.royalGuardian?.royalStatues?.[index]?.bonus ?? 0;

// game: "OrbletMarketBonus"
export const getOrbletMarketBonus = (account: Account, index: number): number =>
  byIndex((account as any)?.royalGuardian?.orbletMarket, index)?.bonus ?? 0;

// The game wraps every call site in Math.max(1, ...), so 1 - not 0 - is the neutral value.
export const getOutpostRogBonus = (account: Account, index: number): number =>
  (account as any)?.royalGuardian?.outpostStats?.rogBonuses?.[index]?.value ?? 1;

const findOutpost = (account: Account, mapIndex: number): Outpost | undefined =>
  (account as any)?.royalGuardian?.outposts?.find((outpost: Outpost) => outpost.mapIndex === mapIndex);

export const getOutpostRank = (account: Account, mapIndex: number, type: number): number =>
  findOutpost(account, mapIndex)?.ranks?.[type] ?? 0;

export const isOutpostMapPurified = (account: Account, mapIndex: number): boolean =>
  findOutpost(account, mapIndex)?.purified ?? false;

// game: "SF_costo"
const getStatueFlairCost = (index: number, level: number): number => 10 * (index + 1) * Math.pow(5, level);

// The marbles one statue takes from a flair level up to a higher one
export const getStatueFlairCostTo = (index: number, level: number, target: number): number => {
  let total = 0;
  for (let tier = level; tier < target; tier++) total += getStatueFlairCost(index, tier);
  return total;
};

// Sums SF_costo per marble type over the statues still below each flair level.
export const getStatueFlairMarbleTotals = (statues: StatueFlair[], getOwned: (costItem: string) => number = () => 0,
                                           levelCap: number = STATUE_FLAIR_LEVEL_CAP): StatueFlairMarbleTotal[] => {
  const byShard = new Map<number, StatueFlairMarbleTotal>();
  for (const { index, level, maxLevel, shardIndex, costItem } of statues ?? []) {
    if (level >= levelCap) continue;
    const row = byShard.get(shardIndex) ?? {
      shardIndex,
      costItem,
      name: (items as any)?.[costItem]?.displayName ?? costItem,
      // game: "SF_weOwn" reads _ItemsAndStorageOWNED, the same chest + inventory balance as Orblets.
      owned: getOwned(costItem),
      statuesLeft: 0,
      tiers: Array(levelCap).fill(0)
    };
    if (level < maxLevel) row.statuesLeft++;
    for (let tier = level; tier < levelCap; tier++) row.tiers[tier] += getStatueFlairCostTo(index, level, tier + 1);
    byShard.set(shardIndex, row);
  }
  return [...byShard.values()].sort((a, b) => a.shardIndex - b.shardIndex);
};

export const getStatueFlairExpMulti = (account: Account, statueIndex: number): number =>
  byIndex((account as any)?.royalGuardian?.statueFlair?.statues, statueIndex)?.expMulti ?? 1;

export const getStatueFlairLevel = (account: Account, statueIndex: number): number =>
  byIndex((account as any)?.royalGuardian?.statueFlair?.statues, statueIndex)?.level ?? 0;

// Thin alias kept for the Upgrade Optimizer (task C2) and the Royal Guardian UI - the shared
// formula now lives in misc.ts as getAllMasterclassCostRedux. forceLegendTalent is threaded
// straight through (see getOptimizedArmoryUpgrades below) - it toggles whether
// accountOptions[480] < getLegendTalentBonus(account, 23) holds for the step being priced, exactly
// as it does for Grimoire/Compass/Tesseract's own getUpgradeCost.
export const getArmoryCostReduction = (account: Account, forceLegendTalent?: any): number =>
  getAllMasterclassCostRedux(account, forceLegendTalent);

// Total resource to take one armory upgrade from its current level to targetLevel, re-pricing
// every step with getArmoryUpgradeCost so the id 46/58 flat prices and the jelly slot quirk hold.
// Only this upgrade's level moves: buying it does not touch any other price on the shelf.
export const getArmoryTotalUpgradeCost = (account: Account, upgrade: ArmoryUpgrade, targetLevel: number, forceLegendTalent?: boolean): number => {
  const armory = (account as any)?.royalGuardian?.armory;
  if (!armory || !(upgrade?.slot >= 0)) return 0;
  const armoryLevels: number[] = [];
  (armory.upgrades ?? []).forEach((entry: ArmoryUpgrade) => { armoryLevels[entry.index] = entry.level; });
  const costReduction = getArmoryCostReduction(account, forceLegendTalent);
  const cap = upgrade.maxLevel < 999 ? upgrade.maxLevel : Infinity;
  const end = Math.min(targetLevel, cap);
  let total = 0;
  for (let level = upgrade.level; level < end; level++) {
    armoryLevels[upgrade.index] = level;
    total += getArmoryUpgradeCost(upgrade.slot, armory.slotToId, armoryLevels, costReduction, account);
  }
  return total;
};

// The armory has no per-stat categories the way Grimoire/Compass/Tesseract do - its 69 shelf
// upgrades feed statues, outposts, minehead currency etc. with no common stat to rank by. The
// generic optimizer's "all" category (buy the cheapest available upgrade next) is the only mode
// that makes sense here, so this map stays empty and the UI is locked to 'all'.
export const ARMORY_UPGRADE_CATEGORIES = {};

export const getOptimizedArmoryUpgrades = (character: any, account: Account, category = 'all', maxUpgrades = 20, options: any = {}) => {
  const slotToId: number[] = (account as any)?.royalGuardian?.armory?.slotToId ?? [];
  // The 14 catalog ids with no shelf slot never appear in getUpgrades (below), but they still
  // count toward ArmoryUpgTotal/unlock gating. Their contribution is constant during the walk -
  // only slotted upgrades are ever bought here - so it is captured once as a baseline instead of
  // re-summing the full 83-row catalog on every step.
  const initialUpgrades: any[] = (account as any)?.royalGuardian?.armory?.upgrades ?? [];
  const initialSlottedTotal = initialUpgrades
    .filter((upgrade: any) => upgrade.slot >= 0)
    .reduce((sum: number, upgrade: any) => sum + toNum(upgrade.level), 0);
  const baselineOtherLevels = toNum((account as any)?.royalGuardian?.armory?.totalLevels) - initialSlottedTotal;
  // game: "ArmoryUpgUNLOCKED" gates by SHELF POSITION, not by a per-upgrade threshold - it counts
  // how many of the full 83-row catalog clear the running total, and that count is how many
  // leading shelf slots are open (research[43] is authored in ascending-threshold order). Static
  // per catalog row, so read once from the initial parse rather than recomputed per step.
  const unlockThresholds = initialUpgrades.map((upgrade: any) => toNum(upgrade.unlockTotalLevels));

  return getOptimizedGenericUpgrades({
    character,
    account,
    category,
    maxUpgrades,
    categoryInfo: (ARMORY_UPGRADE_CATEGORIES as Record<string, any>)[category],
    getUpgrades: (acc: any) => ((acc as any)?.royalGuardian?.armory?.upgrades ?? [])
      // Only the 69 shelved ids are purchasable; the rest have cost 0 and no shelf to buy from.
      .filter((upgrade: any) => upgrade.slot >= 0)
      // getOptimizedGenericUpgrades reads the max level off `x4`, the field name every other
      // masterclass catalog happens to use. `999 > col4` in the game means uncapped.
      .map((upgrade: any) => ({ ...upgrade, x4: upgrade.maxLevel < 999 ? upgrade.maxLevel : Infinity })),
    getResources: (acc: any) => (acc as any)?.royalGuardian?.raw?.[1] ?? [],
    // No per-stat categories exist (see ARMORY_UPGRADE_CATEGORIES), so this is never read.
    getCurrentStats: () => ({}),
    // Re-price the slot at the simulated level. forceLegendTalent is threaded straight into
    // getArmoryCostReduction, exactly like Grimoire/Compass/Tesseract's own getUpgradeCost thread
    // it into getMasterclassCostReduction - it is what lets reductionsRemaining decay across a
    // multi-step simulated buy sequence instead of pinning every step to the account's current
    // legend-talent state. The armory only ever applies AllMasterclassCostRedux (never
    // First3MC_CostRedux, which forceLegendTalent has no effect on either way - see
    // getArmoryCostReduction), so this recomputes only that one factor per call.
    getUpgradeCost: (upgrade: any, index: any, { upgrades, forceLegendTalent }: any) => {
      const armoryLevels: number[] = [];
      (upgrades ?? []).forEach((u: any) => { armoryLevels[u.index] = u.level; });
      const costReduction = getArmoryCostReduction(account, forceLegendTalent);
      return getArmoryUpgradeCost(upgrade.slot, slotToId, armoryLevels, costReduction, account);
    },
    updateResourcesAfterUpgrade: (resources: any, upgrade: any, resourceNames: any, cost: any) => {
      if (resources[upgrade.costResourceIndex] !== undefined) resources[upgrade.costResourceIndex] -= cost;
    },
    resourceNames: ROYAL_RESOURCE_NAMES,
    getUnlockedIndices: (upgrades: any) => {
      const simulatedTotal = upgrades.reduce((sum: number, upgrade: any) => sum + toNum(upgrade?.level), 0);
      const total = baselineOtherLevels + simulatedTotal;
      const unlockedSlotsCount = Math.min(
        unlockThresholds.filter((threshold) => threshold <= total).length,
        slotToId.length
      );
      return new Set(upgrades
        .filter((upgrade: any) => toNum(upgrade?.slot) < unlockedSlotsCount)
        .map((upgrade: any) => upgrade.index));
    },
    extraArgs: options
  });
};

// RGres{n}.png is the game's own icon for each currency; no text name exists anywhere in the
// data (see task C2 report). Labelled positionally so the optimizer's resource list has
// *something* to key its display off of.
// The game reads the currency off ArmoryUpg[slot][3], and there are only as many shelves as the
// slot order lists, so catalog rows past the last shelf (69-82) never charge anything: their
// costResourceIndex is a placeholder 9 that no node produces and that has a blank icon. Keying off
// the shelves instead leaves exactly the 27 currencies the kingdom's nodes actually pay out.
const ARMORY_SHELF_COUNT = ((research as any)?.[RESEARCH_ARMORY_SLOT_TO_ID] ?? []).length;

export const ROYAL_RESOURCE_NAMES: Record<number, string> = Object.fromEntries(
  Array.from(new Set(liveEntries<any>(armoryUpgradesCatalog as any[])
    .filter(({ index }) => index < ARMORY_SHELF_COUNT)
    .map(({ entry }) => toNum(entry?.costResourceIndex))))
    .sort((a, b) => a - b)
    .map((index) => [index, `Resource ${index}`])
);
