import { formatNum, notateNumber } from '@utility/helpers';
import {
  DEFAULT_ROOT_COMBINE,
  evaluateBreakdownNode,
  formatBreakdownValue,
  getBreakdownNodeUnit,
  isBreakdownGroup,
  isInactiveBreakdownNode,
  listGroup
} from '@parsers/breakdown';
import type { BreakdownCombine, BreakdownLine, BreakdownLink, BreakdownNode, BreakdownUnit, StatBreakdown } from '@parsers/breakdown';
import { breakdownLinkFor } from '@utility/breakdownSourceLinks';

// The older breakdown shape: flat categories of sources, one level of sub-sections
interface LegacySource {
  name: string;
  value: number;
  formatted?: string;
}

interface LegacyCategory {
  name: string;
  sources?: LegacySource[];
  subSections?: { name: string, sources: LegacySource[] }[];
}

export interface LegacyBreakdown {
  statName: string;
  totalValue: number | string;
  categories: LegacyCategory[];
  label?: string;
}

export type AnyBreakdown = StatBreakdown | LegacyBreakdown;

// Legacy lines keep the pin keys they were saved under before trees existed, and a tree's lines the ones they have with
// other classes' talents in place
type PinnedLine = BreakdownLine & { pinKey?: string };

export interface ViewNode {
  key: string;
  pinKey: string;
  name: string;
  display: string;
  inactive: boolean;
  depth: number;
  note?: string;
  combine?: BreakdownCombine;
  power?: number;
  // Share of the total and gain per GAIN_STEP percent (breakdownInsights), when the drawer shows them
  share?: number;
  gain?: number;
  // The gain is how much faster a time gets (the group divides it), not how much the total grows
  faster?: boolean;
  // The page a line's bonus comes from (utility/breakdownSourceLinks.js)
  link?: BreakdownLink;
  children?: ViewNode[];
}

interface ViewOptions {
  valueNotation: string;
  skipNotation?: boolean;
  // What a list's lines count as ("11 characters"); sources when the caller names nothing
  countNoun?: string;
  query: string;
  showInactive: boolean;
  pinned: Set<string>;
  // Every line where its breakdown lists it, pinned or not, so the order is the same on every account
  fixedOrder?: boolean;
  // How the top level combines (the breakdown root); legacy breakdowns are lists
  rootCombine?: BreakdownCombine;
  shares?: Map<BreakdownNode, number>;
  gains?: Map<BreakdownNode, number>;
  faster?: Set<BreakdownNode>;
}

export const isLegacyBreakdown = (data: AnyBreakdown): data is LegacyBreakdown => !('tree' in data);

const isOtherClassNode = (node: BreakdownNode): boolean => isBreakdownGroup(node)
  ? node.children.length > 0 && node.children.every(isOtherClassNode)
  : !!node.otherClass && isInactiveBreakdownNode(node);

const hasOtherClassNodes = (nodes: BreakdownNode[]): boolean =>
  nodes.some((node) => isOtherClassNode(node) || (isBreakdownGroup(node) && hasOtherClassNodes(node.children)));

// Talents the character's class can never learn go, and a group of nothing else goes with them. Pin keys count a line's
// place among its siblings, so the lines that stay carry the key they had before.
const dropOtherClassNodes = (nodes: BreakdownNode[], parentKey = ''): BreakdownNode[] =>
  nodes.flatMap((node, index): BreakdownNode[] => {
    if (isOtherClassNode(node)) return [];
    const key = `${parentKey}/${index}:${node.name}`;
    if (isBreakdownGroup(node)) return [{ ...node, children: dropOtherClassNodes(node.children, key) }];
    return [{ pinKey: key, ...node } as PinnedLine];
  });

export const toBreakdownTree = (data: AnyBreakdown, valueNotation: string, skipNotation?: boolean): BreakdownNode[] => {
  if (!isLegacyBreakdown(data)) {
    const tree = data.tree.filter(Boolean);
    return hasOtherClassNodes(tree) ? dropOtherClassNodes(tree) : tree;
  }
  const line = (source: LegacySource, pinKey: string): PinnedLine => ({
    name: source.name,
    value: source.value,
    formatted: source.formatted ?? String(skipNotation ? source.value : notateNumber(source.value, valueNotation)),
    pinKey
  });
  return (data.categories ?? []).map((category, categoryIndex) => listGroup(category.name, [
    ...(category.sources ?? []).map((source) => line(source, `${categoryIndex}-${source.name}`)),
    ...(category.subSections ?? []).map((subSection, subIndex) => listGroup(subSection.name,
      subSection.sources.map((source) => line(source, `${categoryIndex}-${subIndex}-${source.name}`))))
  ]));
}

export const countLines = (node: BreakdownNode): number =>
  isBreakdownGroup(node) ? node.children.reduce((total, child) => total + countLines(child), 0) : 1;

const displayOf = (node: BreakdownNode, { valueNotation, skipNotation, countNoun = 'sources' }: ViewOptions) => {
  if (isBreakdownGroup(node)) {
    if (node.formatted) return node.formatted;
    if (node.combine === 'list') {
      const count = countLines(node);
      return `${count} ${count === 1 ? countNoun.replace(/s$/, '') : countNoun}`;
    }
    return formatBreakdownValue(evaluateBreakdownNode(node), getBreakdownNodeUnit(node));
  }
  if (node.formatted) return node.formatted;
  if (node.unit) return formatBreakdownValue(node.value, node.unit);
  return String(skipNotation ? node.value : notateNumber(node.value, valueNotation));
}

// The unit a tree's total can claim for sure: a product of multipliers, or an additive group of percents and
// multipliers, is a multiplier too (Growth Speed 154Kx). A min or a divide keeps its first node's unit, the value
// being capped or divided, as a group of either does (Crop Value under its cap). A total with an amount among its
// factors, a sum or a list stays a bare number, as the root has no unit of its own to say otherwise.
const rootUnit = (data: StatBreakdown): BreakdownUnit | undefined => {
  const combine = data.combine ?? DEFAULT_ROOT_COMBINE;
  const units = data.tree.filter(Boolean)
    .filter((node) => !(isBreakdownGroup(node) && node.combine === 'list'))
    .map(getBreakdownNodeUnit);
  if (!units.length) return undefined;
  if (combine === 'product') return units.every((unit) => unit === 'multiplier') ? 'multiplier' : undefined;
  if (combine === 'additive') return units.every((unit) => unit === 'percent' || unit === 'multiplier') ? 'multiplier' : undefined;
  if (combine === 'min' || combine === 'divide') return units[0];
  return undefined;
}

// The header's total read like the rows under it: a tree's number as its groups print theirs, with their unit
// when the root is sure of it, an older breakdown's as its lines do. A multiplier reads as the tile that opens it
// (the mult kind: 1.90x, 154Kx), so the number a player tapped is the number the drawer names. A text total is
// already written for display.
export const formatTotal = (data: AnyBreakdown, valueNotation: string, skipNotation?: boolean): string => {
  const total = data.totalValue;
  if (typeof total !== 'number') return total ?? '';
  if (isLegacyBreakdown(data)) return String(skipNotation ? total : notateNumber(total, valueNotation));
  const unit = rootUnit(data);
  return unit === 'multiplier' ? formatNum(total, 'mult') : formatBreakdownValue(total, unit);
}

const matches = (node: BreakdownNode, query: string): boolean =>
  node.name.toLowerCase().includes(query)
  || (isBreakdownGroup(node) && node.children.some((child) => matches(child, query)));

// The one visible entry of a combining group, or undefined. A sub-group only stands in for its parent when it
// carries the same value and unit, so the row it replaces reads the same.
const singleEntry = (node: BreakdownNode & { children: BreakdownNode[] }, showInactive: boolean) => {
  if ((node as { combine?: BreakdownCombine }).combine === 'list') return undefined;
  const visible = node.children.filter(Boolean).filter((child) => showInactive || !isInactiveBreakdownNode(child));
  if (visible.length !== 1) return undefined;
  const [entry] = visible;
  if (!isBreakdownGroup(entry)) return entry;
  const sameValue = evaluateBreakdownNode(entry) === evaluateBreakdownNode(node)
    && getBreakdownNodeUnit(entry) === getBreakdownNodeUnit(node);
  return sameValue ? entry : undefined;
}

// Lists keep their order, and so do groups whose children have roles: a divide's first child is what
// gets divided, a min's last is usually the cap
const ORDERED_COMBINES = new Set<BreakdownCombine>(['list', 'divide', 'min']);

const sortsBySize = (nodes: BreakdownNode[], parent: BreakdownNode | undefined, rootCombine?: BreakdownCombine): boolean => {
  if (parent) return isBreakdownGroup(parent) && !ORDERED_COMBINES.has(parent.combine);
  return !!rootCombine && !ORDERED_COMBINES.has(rootCombine)
    && new Set(nodes.filter(Boolean).map(getBreakdownNodeUnit)).size === 1;
}

// Whether any level of the breakdown is sorted by size, so the drawer has an order to offer
export const hasSortedNodes = (nodes: BreakdownNode[], rootCombine?: BreakdownCombine, parent?: BreakdownNode): boolean =>
  (nodes.filter(Boolean).length > 1 && sortsBySize(nodes, parent, rootCombine))
  || nodes.filter(Boolean).some((node) => isBreakdownGroup(node) && hasSortedNodes(node.children, undefined, node));

/**
 * The visible tree: search and inactive lines filtered out, each group's lines sorted by size (pinned
 * first). List, divide and min groups keep their order, and so does a top level that mixes units (a base
 * amount before its multipliers). fixedOrder keeps every level in order.
 */
const buildViewNodes = (nodes: BreakdownNode[], options: ViewOptions, parentKey = '', depth = 0,
                        parent?: BreakdownNode): ViewNode[] => {
  const query = options.query.trim().toLowerCase();
  const views = nodes.map((node, index) => ({ node, index }))
    .filter(({ node }) => options.showInactive || !isInactiveBreakdownNode(node))
    .filter(({ node }) => !query || matches(node, query))
    .map(({ node, index }) => {
      const key = `${parentKey}/${index}:${node.name}`;
      const pinKey = (node as PinnedLine).pinKey ?? key;
      const nameMatches = !!query && node.name.toLowerCase().includes(query);
      const link: BreakdownLink | undefined = isBreakdownGroup(node) ? undefined : breakdownLinkFor(node);
      const view: ViewNode = {
        key,
        pinKey,
        name: node.name,
        display: displayOf(node, options),
        inactive: isInactiveBreakdownNode(node),
        depth,
        ...(node.note ? { note: node.note } : {}),
        ...(link ? { link } : {}),
        ...(options.shares?.has(node) ? { share: options.shares.get(node) } : {}),
        ...(options.gains?.has(node) ? { gain: options.gains.get(node) } : {}),
        ...(options.gains?.has(node) && options.faster?.has(node) ? { faster: true } : {})
      };
      const size = isBreakdownGroup(node) || !node.unit ? evaluateBreakdownNode(node) : node.value;
      if (isBreakdownGroup(node)) {
        const childOptions = nameMatches ? { ...options, query: '' } : options;
        const single = singleEntry(node, options.showInactive);
        if (single) {
          // A group with one entry shows as that entry, carrying the group's value (its cap, rounding or unit)
          const [entry] = buildViewNodes([single], childOptions, key, depth, node);
          if (entry) {
            const reads = isBreakdownGroup(single)
              || (getBreakdownNodeUnit(single) === getBreakdownNodeUnit(node) && evaluateBreakdownNode(single) === size);
            const merged = reads ? entry : { ...entry, display: view.display, inactive: view.inactive };
            return {
              view: { ...merged, note: entry.note ?? view.note, share: view.share ?? entry.share, gain: view.gain ?? entry.gain,
                faster: view.gain !== undefined ? view.faster : entry.faster },
              size
            };
          }
        }
        Object.assign(view, { combine: node.combine, power: node.power });
        // A group that matches by name shows all of its lines
        view.children = buildViewNodes(node.children, childOptions, key, depth + 1, node);
      }
      return { view, size };
    });
  if (options.fixedOrder) return views.map(({ view }) => view);
  const sortBySize = sortsBySize(nodes, parent, options.rootCombine);
  return views
    .sort((a, b) => {
      const pinnedDiff = Number(options.pinned.has(b.view.pinKey)) - Number(options.pinned.has(a.view.pinKey));
      if (pinnedDiff || !sortBySize) return pinnedDiff;
      return b.size - a.size;
    })
    .map(({ view }) => view);
}

// Unnamed groups (NUMBERED_GROUP) read Group 1, Group 2... top to bottom across the whole breakdown, and the
// ones inside a numbered group continue its number: Group 1.1, 1.2. Named groups in between don't count as a
// level. The numbers come from the unsearched tree, so a search keeps them.
const groupNumbers = (views: ViewNode[], prefix = '', counter = { next: 1 },
                      numbers = new Map<string, string>()) => {
  views.forEach((view) => {
    if (!view.children) return;
    if (view.name) {
      groupNumbers(view.children, prefix, counter, numbers);
      return;
    }
    const number = `${prefix}${counter.next++}`;
    numbers.set(view.key, `Group ${number}`);
    groupNumbers(view.children, `${number}.`, { next: 1 }, numbers);
  });
  return numbers;
}

const applyGroupNumbers = (views: ViewNode[], numbers: Map<string, string>): ViewNode[] => views.map((view) => ({
  ...view,
  name: numbers.get(view.key) ?? view.name,
  ...(view.children ? { children: applyGroupNumbers(view.children, numbers) } : {})
}));

export const buildView = (nodes: BreakdownNode[], options: ViewOptions): ViewNode[] => {
  const views = buildViewNodes(nodes, options);
  const unsearched = options.query.trim() ? buildViewNodes(nodes, { ...options, query: '' }) : views;
  return applyGroupNumbers(views, groupNumbers(unsearched));
}

export const hasInactiveNodes = (nodes: BreakdownNode[]): boolean =>
  nodes.some((node) => isInactiveBreakdownNode(node) || (isBreakdownGroup(node) && hasInactiveNodes(node.children)));

export const collectGroupKeys = (views: ViewNode[]): string[] =>
  views.flatMap((view) => view.children ? [view.key, ...collectGroupKeys(view.children)] : []);

export const defaultExpandedKeys = (data: AnyBreakdown, views: ViewNode[]) => {
  const groups = views.filter((view) => view.children);
  // Legacy breakdowns opened only their first category
  return new Set((isLegacyBreakdown(data) ? groups.slice(0, 1) : groups).map((view) => view.key));
}

// Every visible row, all groups open: what copy as text and copy as image export
export const flattenView = (views: ViewNode[]): ViewNode[] =>
  views.flatMap((view) => [view, ...(view.children ? flattenView(view.children) : [])]);

