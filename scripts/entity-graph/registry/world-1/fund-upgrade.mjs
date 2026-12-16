// UPKEEP: the fund's tabs in table order. A tab with no name here only opens a "coming later" popup in the game.
const TABS = { 0: 'Mining', 4: 'Class' };

// "+{%_Mining_EXP_Gain" is the bonus, "+}x_Mining_Efficiency" the same bonus as a multiplier.
const bonusText = (effect, bonus) => String(effect ?? '').replace('+}', String(1 + bonus / 100)).replace('{', String(bonus));

export default {
  kind: 'fundupgrade',
  section: (data) => (data.resourceFund || []).flatMap(({ bonuses, upgrades }, tab) => upgrades
    .map((entry, slot) => ({ ...entry, tab, slot, effect: bonuses[entry.kind] }))),
  key: ({ tab, slot }) => `ResourceFund${tab}_${slot}`,
  skip: ({ tab }) => (TABS[tab] ? false : 'the tab is not open in the game yet'),
  icon: ({ rawName }) => `/data/${rawName}.png`,
  fallbackIcon: '/data/Pigbank.png',
  describe: ({ effect, bonus }) => bonusText(effect, bonus),
  costs: ({ rawName, cost }) => [{ item: rawName, qty: cost }],
  fields: ({ tab, cost }) => [
    { label: 'Tab', value: TABS[tab] },
    { label: 'Cost', value: cost, format: 'amount' }
  ]
};
