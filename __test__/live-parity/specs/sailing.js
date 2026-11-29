// Site side of z-processing's live parity spec `sailing` (analysis/liveparity/specs/sailing.js there):
// one function per check id, returning { key: value } with the keys the game side compares.
// `ctx` is { account, characters, meta }; meta.active is the logged-in character's slot.
// A key left out is counted as "site left out" in the report, never as a match.

const byIndex = list => Object.fromEntries((list || []).map((v, i) => [i, v]));

export const checks = {
  // Unowned artifacts show their tier-1 text on the site, not a bonus. Crystal Steak's `bonus` is the
  // per-100-stat rate; the game's value is the logged-in character's total. Deathskull's `bonus` is its
  // tier while the game's ArtifactBonus is 1: its consumers are the podium check.
  artifactBonus: ({ account, meta }) => Object.fromEntries((account.sailing?.artifacts || [])
    .map((a, i) => [i, a])
    .filter(([, a]) => a.acquired > 0 && a.name !== 'Deathskull')
    .map(([i, a]) => [i, a.name === 'Crystal_Steak' ? a.additionalData?.[meta.active]?.bonus : a.bonus])),

  podiums: ({ account }) => ({
    PodiumsOwned: account.gallery?.podiumsOwned,
    PodiumsOwned_Lv2: account.gallery?.lv2PodiumsOwned,
    PodiumsOwned_Lv3: account.gallery?.lv3PodiumsOwned,
    PodiumsOwned_Lv4: account.gallery?.lv4PodiumsOwned,
  }),

  lootMulti: ({ account }) => ({ LootMulti: account.sailing?.lootMulti?.value }),

  minTravel: ({ account }) => ({ Minimumtraveltime: account.sailing?.minimumTravelTime }),

  boatValue: ({ account }) => byIndex(account.sailing?.boats?.map(b => b.loot?.value)),

  boatSpeed: ({ account }) => byIndex(account.sailing?.boats?.map(b => b.speed?.value)),

  boatSpeedRaw: ({ account }) => byIndex(account.sailing?.boats?.map(b => b.speed?.raw)),

  // The game floors the multi at 1.
  boatArtiMulti: ({ account }) => byIndex(account.sailing?.boats?.map(b => (b.artifactChance ? Math.max(1, b.artifactChance.rawValue) : undefined))),
};

// Shown next to a key in the report's differences.
export const names = {
  artifactBonus: ({ account }) => byIndex(account.sailing?.artifacts?.map(a => a.name)),
};
