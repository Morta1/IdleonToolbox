// Site side of z-processing's live parity spec `mining-expansion`. See sailing.js for the contract.
import { getSkillExpMulti } from '@parsers/character';

const byIndex = list => Object.fromEntries((list || []).map((v, i) => [i, v]));
const upgrades = account => account.oreMunchers?.munchers?.flatMap(muncher => muncher.upgrades);

export const checks = {
  upgradeBonus: ({ account }) => byIndex(upgrades(account)?.map(upgrade => upgrade.totalBonus)),

  upgradeCost: ({ account }) => byIndex(upgrades(account)?.map(upgrade => upgrade.cost)),

  expRequired: ({ account }) => byIndex(account.oreMunchers?.munchers?.map(muncher => muncher.expRequired)),

  expPerHour: ({ account }) => ({ EXP_perHR: account.oreMunchers?.expPerHour }),

  miningExp: ({ account, characters, meta }) => ({
    MiningEXPmulti: getSkillExpMulti('mining', characters[meta.active], characters, account)?.value,
  }),
};

// Shown next to a key in the report's differences.
export const names = {
  upgradeBonus: ({ account }) => byIndex(upgrades(account)?.map(upgrade => upgrade.name)),
  upgradeCost: ({ account }) => byIndex(upgrades(account)?.map(upgrade => upgrade.name)),
};
