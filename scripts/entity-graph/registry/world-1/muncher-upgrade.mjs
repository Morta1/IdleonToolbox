import { linked } from '../../../../utility/wiki/field-links.mjs';

// UPKEEP: one map per muncher in table order, the OreMunch map list (parsers/parseMaps.ts ORE_MUNCHER_MAPS).
const MAPS = [3, 25, 33, 34, 35, 44, 45];
// UPKEEP: the rank each of a muncher's five upgrades opens at (RankREQ_forBonus).
const RANKS = [0, 0, 5, 15, 25];

// game: "CostType" - a muncher's first three upgrades eat its first ore, the last two its second.
const oreOf = ({ muncher, slot }) => `Ore${2 * muncher + 1 + Math.floor(slot / 3)}`;

export default {
  kind: 'muncherupgrade',
  section: (data) => (data.oreMunchers || []).flatMap((upgrades, muncher) => upgrades.map((entry, slot) => ({ ...entry, muncher, slot }))),
  key: ({ muncher, slot }) => `OreMuncher${muncher}_${slot}`,
  // UPKEEP: the slots the game has no bonus for yet carry a joke text and a bonus of 0.
  skip: (entry) => (Number(entry.bonus) > 0 ? false : 'placeholder: no bonus yet'),
  icon: (entry) => `/data/${oreOf(entry)}.png`,
  fallbackIcon: '/afk_targets/Ore_Muncher.png',
  // `$` is the bonus as it stands, the way `{` is; the panel reads one token per figure.
  describe: ({ description }) => description,
  effect: ({ bonus }) => ({
    levelLabel: 'Upgrade level',
    noMax: true,
    terms: [
      { token: '{', formula: 'linear', args: { perLevel: bonus } },
      { token: '$', formula: 'linear', args: { perLevel: bonus } },
      { token: '}', formula: 'growth', args: { func: 'bigBase', x1: 1, x2: bonus / 100 } }
    ]
  }),
  // game: "OreMunch:CostQTY"
  cost: (entry, index, data) => ({
    formula: 'pow',
    args: { base: entry.baseCost, rate: entry.costGrowth },
    currency: String(data.items?.[oreOf(entry)]?.displayName ?? '').replace(/_/g, ' '),
    currencyIcon: `/data/${oreOf(entry)}.png`,
    note: 'Before the muncher\'s rank and the feed cost upgrades.'
  }),
  costs: (entry) => [{ item: oreOf(entry), qty: entry.baseCost }],
  fields: ({ muncher, slot }, index, data) => [
    linked({ label: 'Map', value: String(data.mapNames?.[MAPS[muncher]] ?? '').replace(/_/g, ' ') }, 'locatedIn', `map:${MAPS[muncher]}`),
    ...(RANKS[slot] > 0 ? [{ label: 'Muncher rank needed', value: RANKS[slot] }] : [])
  ]
};
