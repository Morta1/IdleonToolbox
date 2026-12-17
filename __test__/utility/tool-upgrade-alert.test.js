import '../../polyfills';
import { describe, expect, it } from 'vitest';
import { hasAvailableToolUpgrade } from '@utility/dashboard/characters';
import { getToolRecipeLocks } from '@parsers/items';
import { toolRecipes } from '@website-data';

// Every recipe open and crafted but the given ones, in the save's own [tab][slot] layout
const save = (tabsOwned, lockedTools = []) => {
  const status = [];
  Object.entries(toolRecipes).forEach(([rawName, [tab, slot]]) => {
    (status[tab] ??= [])[slot] = lockedTools.includes(rawName) ? -1 : 1;
  });
  return { CYAnvilTabsOwned: tabsOwned, AnvilCraftStatus: JSON.stringify(status) };
};
const pickaxeAlert = (miningLevel, equipped, idleonData) => hasAvailableToolUpgrade(
  { skillsInfo: { mining: { level: miningLevel } }, tools: [{ rawName: equipped }] },
  { toolRecipeLocks: getToolRecipeLocks(idleonData) }
).map(({ rawName, lock }) => ({ rawName, lock }));

describe('better tool alert', () => {
  it('passes over a tool nothing in the game opens yet', () => {
    expect(pickaxeAlert(130, 'EquipmentTools15', save(7, ['EquipmentTools17'])))
      .toEqual([{ rawName: 'EquipmentTools16', lock: undefined }]);
    expect(pickaxeAlert(130, 'EquipmentTools16', save(7, ['EquipmentTools17']))).toEqual([]);
  });

  it('shows that tool once the save has its recipe open', () => {
    expect(pickaxeAlert(130, 'EquipmentTools16', save(7))).toEqual([{ rawName: 'EquipmentTools17', lock: undefined }]);
  });

  it('says what a tool the account can still open needs first', () => {
    expect(pickaxeAlert(110, 'EquipmentTools15', save(6))).toEqual([{ rawName: 'EquipmentTools16', lock: { anvilTab: 7 } }]);
    expect(pickaxeAlert(55, 'EquipmentTools11', save(4, ['EquipmentTools8'])))
      .toEqual([{ rawName: 'EquipmentTools8', lock: { recipe: 'tasks' } }]);
  });

  it('never offers a worse tool than the equipped one', () => {
    expect(pickaxeAlert(130, 'EquipmentTools17', save(7, ['EquipmentTools17']))).toEqual([]);
  });
});
