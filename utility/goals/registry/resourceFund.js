import { items } from '@website-data';
import { getResourceFund } from '@parsers/world-1/resourceFund';
import { cleanUnderscore } from '@utility/helpers';
import { bonusLabel, effectName, effectValue } from '@utility/resourceFund';
import { GOAL_ROUTES } from '../routes';

const oreName = (rawName) => cleanUnderscore(items?.[rawName]?.displayName ?? rawName);
const bonusId = (tab, kind) => `bonus-${tab}-${kind}`;

// The tabs the game has not opened yet have no upgrades to buy
const rowsOf = (fund) => (fund?.tabs ?? []).filter(({ locked }) => !locked)
  .flatMap(({ name: tabName, index: tab, upgrades }) => upgrades.map((upgrade) => ({ ...upgrade, tab, tabName })));

const catalog = rowsOf(getResourceFund({}, {}));

// Named as funds: on the dashboard a bare "Copper Ore" would read as an item goal
export default {
  system: 'resourceFund',
  label: 'Resource Fund upgrades',
  entryLabel: 'Resource Fund upgrade',
  scope: 'account',
  route: GOAL_ROUTES.resourceFund,
  groups: [{
    label: 'Tab',
    of: (row) => row.tabName,
    names: Object.fromEntries(catalog.map(({ tabName }) => [tabName, `${tabName} Fund`]))
  }, {
    label: 'Ore',
    of: (row) => row.rawName,
    names: Object.fromEntries(catalog.map(({ rawName }) => [rawName, `${oreName(rawName).replace(/ Ore$/, '')} Fund`]))
  }, {
    label: 'Bonus',
    of: (row) => bonusId(row.tab, row.kind),
    names: Object.fromEntries(catalog.map(({ tab, tabName, kind, effect }) => [bonusId(tab, kind), `${tabName} Fund: ${bonusLabel(effect, tabName).replace(/ %$/, '')}`]))
  }],
  list: ({ account }) => rowsOf(account?.resourceFund),
  key: (row) => `${row.tab}-${row.index}`,
  name: (row) => cleanUnderscore(row.name),
  entryTag: (row) => `${effectValue(row.effect, row.bonus)} ${effectName(row.effect, row.tabName)}`,
  icon: (row) => `data/${row.rawName}`,
  metrics: {
    bought: {
      label: 'Bought',
      value: (row) => (row.bought ? 1 : 0),
      boolean: true,
      verb: 'buy',
      cost: {
        label: 'ore',
        icon: (n, row) => `data/${row.rawName}`,
        have: (ctx, row) => row.owned,
        price: (row) => row.cost,
        // ten upgrades share an ore, so a goal over several adds up what each ore still has to pay
        total: { label: 'Ores needed', game: 'Big', key: (row) => row.rawName, name: (row) => oreName(row.rawName) }
      }
    }
  }
};
