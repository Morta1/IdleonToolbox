import { flat, multiplier, percent, sourceName } from '@parsers/breakdown';
import type { BreakdownLine } from '@parsers/breakdown';
import { ownTalentLine } from '@parsers/talents';
import { cleanUpgradeName } from '@utility/goals/registry/names';

// The lines a Masterclass form's stat breakdowns share (Wraith, Tempest, Arcanist): an upgrade under its game name, linked
// to its page's Upgrades tab, and a talent of the form's own class. bonusOf: the upgrade's bonus by index
export const formLines = (character: any, upgrades: any, url: string, bonusOf: (index: number) => number) => {
  const link = { url, tab: 'Upgrades' };
  const upgradeLine = (line: typeof flat) => (index: number, value: number = bonusOf(index)): BreakdownLine =>
    line(cleanUpgradeName(upgrades?.[index]?.name ?? 'Upgrade'), value, { link });
  const talentLine = (line: typeof flat) => (talentName: string, value: number): BreakdownLine =>
    ownTalentLine(character, talentName, line(sourceName('Talent', talentName), value));
  return {
    flatUpgrade: upgradeLine(flat),
    percentUpgrade: upgradeLine(percent),
    multiUpgrade: upgradeLine(multiplier),
    percentTalent: talentLine(percent),
    multiTalent: talentLine(multiplier)
  };
};
