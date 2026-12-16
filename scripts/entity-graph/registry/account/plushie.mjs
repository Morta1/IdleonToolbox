// UPKEEP: the game's rarity numbers, best first, and the gift sets it gives out so far (SetsAvailable).
const RARITIES = ['Legendary', 'Epic', 'Rare', 'Common'];
const SETS = ['Mining'];

// "+{_$_(Daily)" fills `{` with the amount and `$` with the bonus it adds to; every bonus but the base one is a percent.
// Moonmoon's levels name no bonus and read as written.
const levelText = ({ description, bonusIndex, amount }, bonuses) => {
  const bonus = bonuses?.[bonusIndex];
  const text = bonus
    ? description.replace('{', `${amount}${bonus.kind === 'base' ? '' : '%'}`).replace('$', bonus.name).replace('_(Daily)', '_every_day_you_claim_a_gift')
    : description;
  return text.replace(/_/g, ' ');
};

export default {
  kind: 'plushie',
  section: (data) => data.dailyGifts?.plushies,
  key: (entry, index) => `Plushie${index}`,
  skip: ({ set }) => (SETS[set] ? false : 'the set is not in the game yet'),
  icon: (entry, index) => `/data/DG_Plushie${index}.png`,
  fallbackIcon: '/data/DG_Gift0.png',
  describe: ({ set }) => `Found in the ${SETS[set]} Gifts of the Daily Gifts calendar.`,
  fields: ({ set, rarity, levels }, index, data) => [
    { label: 'Rarity', value: RARITIES[rarity] },
    ...levels.map((level, at) => ({ label: `Level ${at + 1}`, value: levelText(level, data.dailyGifts.sets[set]?.bonuses) }))
  ]
};
