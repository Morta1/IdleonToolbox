import { evaluateBreakdownNode, getBreakdownNodeUnit, isBreakdownGroup } from '@parsers/breakdown';
import type { BreakdownCombine, BreakdownGroup, BreakdownNode } from '@parsers/breakdown';
import { formatNum } from '@utility/helpers';

// Upgrade impact asks what this many more percent in a group adds to the total
export const GAIN_STEP = 10;

const isListNode = (node: BreakdownNode) => isBreakdownGroup(node) && node.combine === 'list';

const rootOf = (tree: BreakdownNode[], combine: BreakdownCombine): BreakdownGroup =>
  ({ name: '', combine, children: tree.filter(Boolean) });

// The children a group combines, in order: a divide's first one is what it divides
const operandsOf = (node: BreakdownGroup) => node.children.filter(Boolean).filter((child) => !isListNode(child));

const isFactor = (node: BreakdownNode) => getBreakdownNodeUnit(node) === 'multiplier' && evaluateBreakdownNode(node) > 0;

// The points a child adds to an additive group: percent as is, a multiplier as its increase
const additivePoints = (node: BreakdownNode) => getBreakdownNodeUnit(node) === 'multiplier'
  ? 100 * (evaluateBreakdownNode(node) - 1)
  : evaluateBreakdownNode(node);

/**
 * Each node's share of the total, in percent. A product splits its share by ln(factor), so the shares of
 * stacked multipliers add up to their group's share, and a divide splits it the same way over what it
 * divides by; additive groups and sums split it by value. What the total's own product multiplies or a divide
 * divides gets no share, unless every factor is ×1 and a single amount group is left to carry it. A product that
 * is one amount among others (Boosted stamina beside a merit) gives its base the part it makes unmultiplied, and
 * its multipliers only what they add to it. Lists get no
 * share; a min passes its share to the child it picked. A min root gets none: it picks one value, so a share of 100%
 * says nothing.
 */
export const computeShares = (tree: BreakdownNode[], rootCombine: BreakdownCombine) => {
  const shares = new Map<BreakdownNode, number>();
  const split = (children: BreakdownNode[], weights: number[], budget: number, isAmount = true) => {
    // Over a net total a penalty pushes every bonus past 100% (Damage's softcap) or flips every sign once it
    // outweighs them, so any penalty splits by size: bonuses stay positive, penalties negative, none past 100%
    const scale = weights.some((weight) => weight < 0)
      ? weights.reduce((sum, weight) => sum + Math.abs(weight), 0)
      : weights.reduce((sum, weight) => sum + weight, 0);
    if (!Number.isFinite(scale) || scale < 1e-12) return false;
    children.forEach((child, index) => assign(child, budget * weights[index] / scale, isAmount));
    return true;
  };
  const splitWithBase = (nodes: BreakdownNode[], budget: number) => {
    const bases = nodes.filter((child) => getBreakdownNodeUnit(child) !== 'multiplier');
    const factors = nodes.filter(isFactor);
    if (bases.length !== 1 || factors.length !== nodes.length - 1) return false;
    const logs = factors.map((child) => Math.log(evaluateBreakdownNode(child)));
    const logTotal = logs.reduce((sum, log) => sum + log, 0);
    // What the multipliers add, over the base: near ×1 in all, each one adds about its own ln
    const perLog = Math.abs(logTotal) < 1e-12 ? 1 : Math.expm1(logTotal) / logTotal;
    return split([bases[0], ...factors], [1, ...logs.map((log) => log * perLog)], budget);
  };
  // Over the multipliers, or handed to the one amount group when no multiplier takes any of it
  const splitByFactor = (nodes: BreakdownNode[], budget: number, isAmount: boolean) => {
    const factors = nodes.filter(isFactor);
    if (split(factors, factors.map((child) => Math.log(evaluateBreakdownNode(child))), budget, false)) return;
    const amounts = nodes.filter((child) => isBreakdownGroup(child) && !factors.includes(child));
    if (amounts.length === 1) assign(amounts[0], budget, isAmount);
  };
  // isAmount: the budget is a part of an amount, not of what a multiplier does to it
  const assign = (node: BreakdownNode, budget: number, isAmount: boolean) => {
    if (!Number.isFinite(budget)) return;
    shares.set(node, budget);
    if (!isBreakdownGroup(node)) return;
    const children = operandsOf(node);
    if (node.combine === 'product') {
      if (!isAmount || !splitWithBase(children, budget)) splitByFactor(children, budget, true);
    } else if (node.combine === 'divide') {
      splitByFactor(children.slice(1), budget, false);
    } else if (node.combine === 'additive') {
      split(children, children.map(additivePoints), budget);
    } else if (node.combine === 'sum') {
      split(children, children.map(evaluateBreakdownNode), budget);
    } else if (node.combine === 'min' && children.length) {
      const value = evaluateBreakdownNode(node);
      const picked = children.find((child) => evaluateBreakdownNode(child) === value);
      if (picked) assign(picked, budget, isAmount);
    }
  };
  const root = rootOf(tree, rootCombine);
  if (rootCombine === 'list' || rootCombine === 'min') return shares;
  assign(root, 100, false);
  shares.delete(root);
  // The base a top level of multipliers multiplies has no share of the total, so its lines split the base
  findBaseGroups(tree, rootCombine).forEach((base) => {
    assign(base, 100, true);
    shares.delete(base);
  });
  return shares;
}

/**
 * The amount groups a top-level product multiplies (Base damage, Base HP), when its multipliers carry the
 * whole share of the total. Their lines show their share of that base instead.
 */
export const findBaseGroups = (tree: BreakdownNode[], rootCombine: BreakdownCombine) => {
  if (rootCombine !== 'product') return [];
  const children = operandsOf(rootOf(tree, rootCombine));
  const factors = children.filter(isFactor);
  if (!factors.some((factor) => Math.abs(Math.log(evaluateBreakdownNode(factor))) > 1e-12)) return [];
  return children.filter((child) => isBreakdownGroup(child) && !factors.includes(child));
}

/**
 * The nodes a divide divides by, an odd number of divides deep: more of them makes the total smaller, so
 * their impact reads as speed, the way a cycle time drops when refinery speed goes up.
 */
export const findDivisorNodes = (tree: BreakdownNode[], rootCombine: BreakdownCombine) => {
  const divisors = new Set<BreakdownNode>();
  const visit = (node: BreakdownNode, inverted: boolean) => {
    if (inverted) divisors.add(node);
    if (!isBreakdownGroup(node)) return;
    operandsOf(node).forEach((child, index) => visit(child, inverted !== (node.combine === 'divide' && index > 0)));
  };
  operandsOf(rootOf(tree, rootCombine)).forEach((child, index) => visit(child, rootCombine === 'divide' && index > 0));
  return divisors;
}

const isPercentSum = (node: BreakdownNode) => isBreakdownGroup(node) && node.combine === 'sum'
  && getBreakdownNodeUnit(node) === 'percent' && !node.power;
const takesPercent = (node: BreakdownNode) => isBreakdownGroup(node) && (node.combine === 'additive' || isPercentSum(node));

/**
 * What GAIN_STEP more percent in a group adds to the total, in percent: the tree re-evaluated with one more
 * line in that group, so caps, mins and powers above it count. Inside a divisor it is how much faster the
 * total gets instead.
 */
const gainOf = (root: BreakdownGroup, target: BreakdownNode, faster: boolean) => {
  const extra: BreakdownNode = { name: '', value: GAIN_STEP, unit: 'percent' };
  const withExtra = (node: BreakdownNode): BreakdownNode => {
    if (!isBreakdownGroup(node)) return node;
    const children = node.children.filter(Boolean).map(withExtra);
    return { ...node, children: node === target ? [...children, extra] : children };
  };
  const before = evaluateBreakdownNode(root);
  const after = evaluateBreakdownNode(withExtra(root));
  if (!before || !after) return NaN;
  return 100 * ((faster ? before / after : after / before) - 1);
}

/**
 * The upgrade impact of each group that takes percent. Only the outermost one gets a number, since a percent
 * group inside it gains exactly the same, and nothing inside what a divide divides does: more of it only
 * makes the total worse.
 */
export const computeGains = (tree: BreakdownNode[], rootCombine: BreakdownCombine) => {
  const gains = new Map<BreakdownNode, number>();
  if (rootCombine === 'list') return gains;
  const root = rootOf(tree, rootCombine);
  const divisors = findDivisorNodes(tree, rootCombine);
  const visit = (node: BreakdownNode, insidePercent: boolean, inDividend: boolean) => {
    if (!isBreakdownGroup(node) || node.combine === 'list') return;
    const takes = takesPercent(node);
    if (takes && !insidePercent && !inDividend) {
      const gain = gainOf(root, node, divisors.has(node));
      if (Number.isFinite(gain)) gains.set(node, gain);
    }
    operandsOf(node).forEach((child, index) =>
      visit(child, insidePercent || takes, inDividend || (node.combine === 'divide' && index === 0)));
  };
  operandsOf(root).forEach((child, index) =>
    visit(child, takesPercent(root), rootCombine === 'divide' && index === 0));
  return gains;
}

// The same impact for a breakdown whose top level is itself the percent group, which has no row of its own
export const computeRootGain = (tree: BreakdownNode[], rootCombine: BreakdownCombine) => {
  const root = rootOf(tree, rootCombine);
  if (!takesPercent(root)) return undefined;
  const gain = gainOf(root, root, false);
  return Number.isFinite(gain) ? gain : undefined;
}

export const formatShare = (share: number) => {
  const size = Math.abs(share);
  const sign = share < 0 ? '-' : '';
  if (size === 0) return '0%';
  if (size < 0.1) return `${sign}<0.1%`;
  // Rounding would show 100% for a share that leaves room for others
  if (size > 99.9 && size < 100 - 1e-9) return `${sign}>99.9%`;
  return `${sign}${formatNum(size, 'pct')}`;
}

export const formatGain = (gain: number) => {
  if (gain <= 0) return '+0%';
  if (gain < 0.01) return '+<0.01%';
  return formatNum(gain, 'pct', { signed: true, precise: true });
}
