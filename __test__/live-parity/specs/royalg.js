// Site side of z-processing's live parity spec `royalg` (analysis/liveparity/specs/royalg.js there).
// See ./sailing.js for the shape.

const byIndex = (list, value) => Object.fromEntries((list || []).map((v, i) => [v?.index ?? i, value(v)]));

export const checks = {
  statueBonus: ({ account }) => byIndex(account.royalGuardian?.royalStatues, s => s.bonus),
  statueOdds: ({ account }) => byIndex(account.royalGuardian?.royalStatues, s => s.upgradeOdds),
  flairBonus: ({ account }) => byIndex(account.royalGuardian?.statueFlair?.statues, s => s.bonus),
  flairExp: ({ account }) => byIndex(account.royalGuardian?.statueFlair?.statues, s => s.expMulti),
  flairCost: ({ account }) => byIndex(account.royalGuardian?.statueFlair?.statues, s => s.cost),
  flairMax: ({ account }) => ({ SF_maxLV: account.royalGuardian?.statueFlair?.maxLevel }),
  armoryBonus: ({ account }) => byIndex(account.royalGuardian?.armory?.upgrades, u => u.bonus),
  // Keyed by shelf slot: upgrades without a shelf (slot -1) have no cost in the game either.
  armoryCost: ({ account }) => Object.fromEntries((account.royalGuardian?.armory?.upgrades || [])
    .filter(u => u.slot >= 0).map(u => [u.slot, u.cost])),
  armoryShelves: ({ account }) => ({ ArmoryUpgUNLOCKED: account.royalGuardian?.armory?.unlockedSlots }),
  guardian: ({ account }) => ({
    RatResp: account.royalGuardian?.guardian?.ratRespawn,
    RatDMG: account.royalGuardian?.guardian?.ratDamage,
    ParchmentDrop: account.royalGuardian?.guardian?.parchmentDropChance,
  }),
  marbleDrop: ({ account }) => Object.fromEntries((account.royalGuardian?.guardian?.marbleDropChance || []).map((v, i) => [i, v])),
};

export const names = {
  statueBonus: ({ account }) => byIndex(account.royalGuardian?.royalStatues, s => s.rawName),
  flairBonus: ({ account }) => byIndex(account.royalGuardian?.statueFlair?.statues, s => s.name),
  armoryBonus: ({ account }) => byIndex(account.royalGuardian?.armory?.upgrades, u => u.name ?? u.rawName),
};
