import { createBreakdown, evaluateBreakdownNode, flat, multiplier, percent, productGroup, sourceName, sumGroup } from '@parsers/breakdown';
import type { BreakdownNode } from '@parsers/breakdown';
import { isCharacterCog } from '@parsers/world-3/constructionOptimizer';
import { getConstructionExpMulti, getPlayerConstructionSpeedParts } from '@parsers/character';
import { isActiveCharacter } from '@parsers/talents';
import { isCompanionBonusActive } from '@parsers/misc';
import { getMenagerieConstBuildBonus } from '@parsers/world-7/menagerie';
import { getOutpostRogBonus } from '@parsers/class-specific/royalGuardian';
import { getResearchGridBonus } from '@parsers/world-7/research';
import { getCardLevel } from '@parsers/cards';

const MECHANICAL_MOUSE_COMPANION = 157;
const TINY_COGS_GRID = 89;
// Pirate Underling card: +10% flaggy rate a level
const FLAGGY_CARD_PER_LEVEL = 10;
// Old saves hold cogs rounded a little differently: a gap this small is not worth a line
const STALE_TOLERANCE = 1e-3;

// game: WorkbenchStuff("ExtraBuildSPDmulti"), baked into every character cog's build rate
const buildMultiLines = (account: any) => {
  const companion = isCompanionBonusActive(account, MECHANICAL_MOUSE_COMPANION)
    ? account?.companions?.list?.at(MECHANICAL_MOUSE_COMPANION)?.bonus ?? 0
    : 0;
  return [
    multiplier('Small cogs', 1 + (account?.construction?.smallCogTotals?.build ?? 0) / 100),
    multiplier('Mechanical Mouse (Companion)', 1 + companion / 100),
    multiplier('Yellow Jelly', 1 + getMenagerieConstBuildBonus(account, 0) / 100),
    multiplier('Royal Guardian outpost', Math.max(1, getOutpostRogBonus(account, 0)))
  ];
};

// game: WorkbenchStuff("ExtraFlaggyRatemulti"), baked into every character cog's flaggy rate
const flaggyMultiLines = (account: any) => [
  multiplier('Small cogs', 1 + (account?.construction?.smallCogTotals?.flaggy ?? 0) / 100),
  multiplier('Tiny Cogs (Research)', 1 + getResearchGridBonus(account, TINY_COGS_GRID, 0) / 100),
  multiplier('Yellow Jelly', 1 + getMenagerieConstBuildBonus(account, 2) / 100),
  multiplier('Pirate Underling (Card)', 1 + FLAGGY_CARD_PER_LEVEL * getCardLevel(account?.cards, 'w7b3') / 100)
];

// The game rewrites a character cog's numbers on its own schedule, so a save can hold a cog from before the
// character's last upgrade. The line keeps the board's number; this factor is the gap to the recomputed one.
const sinceUpdate = (board: number, recomputed: number) => recomputed > 0 && Math.abs(board / recomputed - 1) > STALE_TOLERANCE
  ? [multiplier('Since the last board update', board / recomputed,
    { note: 'The game updates a character cog when it refreshes the board, so this cog still has the rate from before then' })]
  : [];

// The game rounds a character's Player XP rate down below 1M
const roundedDown = (board: number, exact: number) => exact > 0 && board < exact
  ? [multiplier('Rounded down', board / exact)]
  : [];

// A character's line multiplies factors onto an amount, so it reads as an amount
const amountGroup = (name: string, children: BreakdownNode[]) => productGroup(name, children, { unit: 'flat' });

const boostLine = (percentValue: number) => multiplier('Nearby cog boosts', 1 + percentValue / 100);

const sortDesc = (nodes: BreakdownNode[]) => nodes.sort((a, b) => evaluateBreakdownNode(b) - evaluateBreakdownNode(a));

// The board totals as breakdowns: each character cog opens into where its rate comes from, every other cog is
// one line, then the factor the game puts on the sum. board is evaluateBoard's (boosts applied, boostPercent per
// slot); baseBoard holds the same cogs unboosted. Build and flaggy rates count from 0, as scorePlacement does.
export const getConstructionBreakdowns = (board: any[], account: any, characters: any[]) => {
  const construction = account?.construction ?? {};
  const slots = (board ?? []).filter((slot: any) => slot?.cog);
  const characterSlots = slots.filter((slot: any) => isCharacterCog(slot.cog));
  const others = slots.filter((slot: any) => !isCharacterCog(slot.cog));
  const statOf = (slot: any, key: string, floor = false) => {
    const value = Number(slot?.cog?.stats?.[key]?.value) || 0;
    return floor ? Math.max(value, 0) : value;
  };
  const characterOf = (slot: any) => characters?.find((character: any) => character?.name === slot.cog.name.slice(7));
  const buildMulti = buildMultiLines(account);
  const flaggyMulti = flaggyMultiLines(account);
  const product = (lines: BreakdownNode[]) => lines.reduce((total, node) => total * evaluateBreakdownNode(node), 1);

  const buildLine = (slot: any) => {
    const character = characterOf(slot);
    const boost = slot.boostPercent?.build ?? 0;
    if (!character) return flat(slot.cog.name.slice(7), statOf(slot, 'a', true));
    const speed = getPlayerConstructionSpeedParts(character, account, characters);
    const unboosted = statOf(slot, 'a') / (1 + boost / 100);
    return amountGroup(character.name, [
      amountGroup('Build speed', speed.tree),
      productGroup('Board multiplier', buildMulti),
      ...sinceUpdate(unboosted, speed.value * product(buildMulti)),
      boostLine(boost)
    ]);
  };

  const flaggyLine = (slot: any) => {
    const character = characterOf(slot);
    const boost = slot.boostPercent?.flaggy ?? 0;
    if (!character) return flat(slot.cog.name.slice(7), statOf(slot, 'c', true));
    const fromSpeed = Math.pow(character.constructionSpeed ?? 0, 0.85) / 1.5;
    const unboosted = statOf(slot, 'c') / (1 + boost / 100);
    return amountGroup(character.name, [
      flat('From build speed', fromSpeed),
      productGroup('Board multiplier', flaggyMulti),
      ...sinceUpdate(unboosted, fromSpeed * product(flaggyMulti)),
      boostLine(boost)
    ]);
  };

  const expLine = (slot: any) => {
    const character = characterOf(slot);
    if (!character) return flat(slot.cog.name.slice(7), statOf(slot, 'b'));
    const level = character?.skillsInfo?.construction?.level ?? 0;
    const multi = getConstructionExpMulti(character, account, isActiveCharacter(character, characters));
    const multiNode = multi.options?.combine === 'sum' ? sumGroup('Construction EXP multi', multi.tree) : productGroup('Construction EXP multi', multi.tree);
    return amountGroup(character.name, [
      sumGroup('Base EXP', [
        flat('From build speed', Math.pow(character.constructionSpeed ?? 0, 0.7) / 2),
        flat('Construction level', 2 + 6 * level)
      ]),
      multiNode,
      boostLine(slot.boostPercent?.playerExp ?? 0),
      multiplier('Player XP bonus', slot.expMulti ?? 1),
      ...roundedDown(statOf(slot, 'b'), (character.constructionExpPerHour ?? 0) * (1 + (slot.boostPercent?.playerExp ?? 0) / 100) * (slot.expMulti ?? 1))
    ]);
  };

  const otherCogs = (key: string, floor = false) => flat('Other cogs', others.reduce((sum: number, slot: any) => sum + statOf(slot, key, floor), 0));
  const charactersGroup = (toLine: (slot: any) => BreakdownNode) => characterSlots.length
    ? [sumGroup('Characters', sortDesc(characterSlots.map(toLine)), { unit: 'flat' })]
    : [];
  const expBonus = slots.reduce((sum: number, slot: any) => sum + statOf(slot, 'd'), 0);

  return {
    totalBuildRate: createBreakdown('Build rate', 0, [...charactersGroup(buildLine), otherCogs('a', true)], { combine: 'sum' }),
    totalPlayerExpRate: createBreakdown('Player XP rate', 0, charactersGroup(expLine), { combine: 'sum' }),
    totalFlaggyRate: createBreakdown('Flaggy rate', 0, [
      sumGroup('Board', [...charactersGroup(flaggyLine), otherCogs('c', true)], { unit: 'flat' }),
      multiplier(sourceName('Gem shop', 'FLUORESCENT_FLAGGIES'), construction?.boardMultipliers?.flaggy ?? 1)
    ]),
    totalExpRate: createBreakdown('Player XP bonus', 0, [
      percent('Cogs', expBonus),
      multiplier('Small cogs', construction?.boardMultipliers?.exp ?? 1)
    ])
  };
};
