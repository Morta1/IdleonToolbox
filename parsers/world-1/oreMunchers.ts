import { items, mapNames, oreMunchers as oreMunchersData } from '@website-data';
import type { Account, IdleonData } from '../types';
import { saveField } from '@parsers/saveField';
import { ORE_MUNCHER_MAPS } from '@parsers/parseMaps';
import { calculateItemTotalAmount } from '@parsers/items';
import { companionLineName, getCompanionBonus, getEventShopBonus } from '@parsers/misc';
import { getResearchGridBonus } from '@parsers/world-7/research';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { additiveGroup, createBreakdown, multiplier, NUMBERED_GROUP, percent, productGroup, sourceName } from '@parsers/breakdown';
import { notateNumber } from '@utility/helpers';

export const isOreMuncherMap = (mapIndex: any) => ORE_MUNCHER_MAPS.includes(Number(mapIndex));

const UPGRADES_PER_MUNCHER = 5;
// The game draws each name as art: every muncher is called after one of its two ores
const NAME_ORES = [1, 3, 6, 8, 10, 12, 14];
const MUNCHER_EXP_COMPANION = 179;
const MUNCHER_EXP_ARCADE = 76;
const MUNCHER_EXP_GRID = 210;
const MUNCHER_EXP_UPGRADES = [0, 2, 4, 6];
const FEED_COST_UPGRADES = [3, 5];
const FEED_COST_EVENT_SHOP = 70;

// Read by the parsers of the systems a muncher boosts, several of which run before the costs below are known, so the
// levels come straight from the save (getStaticData)
export const getOreMuncherSave = (idleonData: IdleonData) => {
  const research = saveField(idleonData, 'Research');
  return { progress: research?.[19] ?? [], levels: research?.[20] ?? [] };
};

// game: "OreMunch:UpgBonus"
export const getOreMuncherBonus = (account: any, muncher: number, upgrade: number): number => {
  const level = Number(account?.oreMuncherSave?.levels?.[UPGRADES_PER_MUNCHER * muncher + upgrade]) || 0;
  return ((oreMunchersData as any)?.[muncher]?.[upgrade]?.bonus ?? 0) * level;
};

// A muncher bonus as the multiplier every call site but one uses: 1 + UpgBonus / 100
export const getOreMuncherMulti = (account: any, muncher: number, upgrade: number): number =>
  1 + getOreMuncherBonus(account, muncher, upgrade) / 100;

// game: "RankREQ_forBonus"
const getRankRequired = (upgrade: number) => [0, 0, 5, 15, 25][upgrade] ?? 0;

// game: "OreMunch:ExpReq"
const getExpRequired = (rank: number) => Math.pow(rank, 2) + (5 * Math.pow(1.12, rank) + 3 * rank);

// EXP still needed to reach a rank: rank-ups keep the leftover EXP, so the steps add up
const getExpToRank = (rank: number, exp: number, target: number) => {
  let need = -exp;
  for (let step = rank; step < target; step++) need += getExpRequired(step);
  return Math.max(0, need);
};

// game: "CostType"
const getOreIndex = (muncher: number, upgrade: number) => Math.round(2 * muncher + 1 + Math.floor(upgrade / 3));

// The upgrades that give a bonus, each with the icon of the ore it costs: the dashboard alert's skip list
export const getOreMuncherUpgradeIcons = (): Record<string, string> => Object.fromEntries((oreMunchersData as any[])
  .flatMap((upgrades, muncher) => upgrades
    .map((upgrade: any, index: number) => [upgrade, `data/Ore${getOreIndex(muncher, index)}`])
    .filter(([upgrade]: any) => upgrade?.bonus > 0)
    .map(([upgrade, icon]: any) => [upgrade.name, icon])));

// game: "TotalCostRedux"
const getFeedCostMulti = (account: any, rank: number) => {
  const perRank = 1 + getOreMuncherBonus(account, 1, 1);
  return Math.max(0.001, FEED_COST_UPGRADES.reduce((multi, muncher) => multi / getOreMuncherMulti(account, muncher, 1),
    1 / (1 + rank * perRank / 100)) / (1 + 2 * getEventShopBonus(account, FEED_COST_EVENT_SHOP)));
};

// game: "EXP_perHR"
const getExpPerHour = (account: any) => {
  const companion = getCompanionBonus(account, MUNCHER_EXP_COMPANION);
  const arcade = getArcadeBonus(account?.arcade?.shop, MUNCHER_EXP_ARCADE)?.bonus ?? 0;
  const grid = getResearchGridBonus(account, MUNCHER_EXP_GRID, 0);
  const upgrades = MUNCHER_EXP_UPGRADES.map((muncher) => ({
    name: (oreMunchersData as any)?.[muncher]?.[1]?.name?.replace(/_/g, ' '),
    value: getOreMuncherBonus(account, muncher, 1)
  }));
  const value = (1 + companion / 100) * (1 + arcade / 100) * (1 + grid / 100)
    * (1 + upgrades.reduce((sum, upgrade) => sum + upgrade.value, 0) / 100);
  return {
    value,
    breakdown: createBreakdown('Muncher EXP / AFK hour', notateNumber(value, 'MultiplierInfo'), [
      productGroup(NUMBERED_GROUP, [
        multiplier(companionLineName(MUNCHER_EXP_COMPANION), 1 + companion / 100),
        multiplier('Arcade', 1 + arcade / 100),
        multiplier('Research grid', 1 + grid / 100)
      ]),
      additiveGroup(NUMBERED_GROUP, upgrades.map(({ name, value: bonus }) => percent(sourceName('Ore muncher', name), bonus)))
    ])
  };
};

export const getOreMunchers = (account: Account) => {
  const { progress = [], levels = [] } = (account as any)?.oreMuncherSave ?? {};
  const storage = (account as any)?.storage?.list ?? [];
  const expPerHour = getExpPerHour(account);
  const munchers = (oreMunchersData as any[]).map((upgrades, muncher) => {
    const rank = Number(progress?.[2 * muncher]) || 0;
    const exp = Number(progress?.[2 * muncher + 1]) || 0;
    const expRequired = getExpRequired(rank);
    const costMulti = getFeedCostMulti(account, rank);
    return {
      index: muncher,
      name: `${String((items as any)?.[`Ore${NAME_ORES[muncher]}`]?.displayName ?? '').replace('_Ore', '')} Ore Muncher`,
      icon: `Ore${NAME_ORES[muncher]}`,
      mapIndex: ORE_MUNCHER_MAPS[muncher],
      mapName: (mapNames as any)?.[ORE_MUNCHER_MAPS[muncher]],
      rank,
      exp,
      expRequired,
      hoursToRank: Math.max(0, expRequired - exp) / expPerHour.value,
      costReduction: 100 * (1 - costMulti),
      upgrades: upgrades.map((upgrade: any, index: number) => {
        const level = Number(levels?.[UPGRADES_PER_MUNCHER * muncher + index]) || 0;
        const ore = `Ore${getOreIndex(muncher, index)}`;
        // game: "OreMunch:CostQTY"
        const cost = costMulti * upgrade.baseCost * Math.pow(upgrade.costGrowth, level);
        const owned = calculateItemTotalAmount(storage, ore, true, true) ?? 0;
        const rankRequired = getRankRequired(index);
        const unlocked = rank >= rankRequired;
        // The slots the game has not given a bonus yet ("Munch munch munch... hmmm?")
        const hasBonus = upgrade.bonus > 0;
        const totalBonus = getOreMuncherBonus(account, muncher, index);
        return {
          ...upgrade,
          index,
          level,
          ore,
          cost,
          owned,
          rankRequired,
          unlocked,
          hoursToUnlock: unlocked ? 0 : getExpToRank(rank, exp, rankRequired) / expPerHour.value,
          hasBonus,
          totalBonus,
          // game: the upgrade panel fills "$" with the result the bonus feeds, not the bonus
          shownValue: muncher === 0 && index === 1 ? expPerHour.value : muncher === 1 && index === 1 ? 1 + totalBonus : totalBonus,
          // game: "CanWeAfford"
          affordable: unlocked && owned >= cost
        };
      })
    };
  });
  return {
    munchers,
    expPerHour: expPerHour.value,
    expPerHourBreakdown: expPerHour.breakdown,
    costReductionPerRank: 1 + getOreMuncherBonus(account, 1, 1)
  };
};
