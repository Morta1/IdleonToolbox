import { resourceFund as resourceFundData } from '@website-data';
import type { Account, IdleonData } from '../types';
import { saveField } from '@parsers/saveField';
import { calculateItemTotalAmount } from '@parsers/items';

export const FUND_TAB = { mining: 0, choppin: 1, fishing: 2, catching: 3, class: 4 } as const;
const TAB_NAMES = ['Mining', 'Choppin', 'Fishing', 'Catching', 'Class'];
// A click on these only opens a popup in the game: they come with their own skill expansions
const LOCKED_TABS: number[] = [FUND_TAB.choppin, FUND_TAB.fishing, FUND_TAB.catching];

// Indices into each tab's bonus list (ResourceFundInfo)
export const FUND_MINING = {
  baseEfficiency: 0, efficiencyPct: 1, efficiencyMulti: 2, oreCapacity: 3,
  forgeSpeed: 4, forgeCapacity: 5, expPct: 6, afkPct: 7
} as const;
export const FUND_CLASS = { baseDamage: 0, damagePct: 1 } as const;

// The totals only need the bought flags, so parsers that run before the storage can read them (getStaticData)
// game: "ResFund_BonTOT"
export const getResourceFundTotals = (idleonData: IdleonData): number[][] => {
  const raw = saveField(idleonData, 'ResFund');
  return (resourceFundData as any[]).map(({ bonuses, upgrades }, tab) => {
    const totals = bonuses.map(() => 0);
    upgrades.forEach(({ kind, bonus }: any, index: number) => {
      if (Number(raw?.[tab]?.[index]) === 1) totals[kind] += bonus;
    });
    return totals;
  });
};

export const getResourceFundBonus = (account: any, tab: number, kind: number): number =>
  account?.resourceFundTotals?.[tab]?.[kind] ?? 0;

export const getResourceFund = (idleonData: IdleonData, account: Account) => {
  const raw = saveField(idleonData, 'ResFund');
  const storage = (account as any)?.storage?.list ?? [];
  const tabs = (resourceFundData as any[]).map(({ bonuses, upgrades }, tab) => {
    const locked = LOCKED_TABS.includes(tab);
    const list = upgrades.map((upgrade: any, index: number) => {
      const bought = Number(raw?.[tab]?.[index]) === 1;
      const owned = calculateItemTotalAmount(storage, upgrade.rawName, true, true) ?? 0;
      return {
        ...upgrade,
        index,
        bought,
        owned,
        effect: bonuses[upgrade.kind],
        affordable: !locked && !bought && owned >= upgrade.cost
      };
    });
    return {
      name: TAB_NAMES[tab],
      index: tab,
      locked,
      bought: list.filter((upgrade: any) => upgrade.bought).length,
      upgrades: list,
      totals: bonuses.map((effect: string, kind: number) => ({
        effect,
        kind,
        value: getResourceFundBonus(account, tab, kind),
        max: upgrades.reduce((sum: number, upgrade: any) => upgrade.kind === kind ? sum + upgrade.bonus : sum, 0)
      })).filter(({ max }: any) => max > 0)
    };
  });
  return { tabs };
};
