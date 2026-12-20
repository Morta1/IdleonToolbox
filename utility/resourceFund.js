import { cleanUnderscore, formatNum, notateNumber } from '@utility/helpers';

// "+{%_Mining_EXP_Gain" and "+}x_Mining_Efficiency": "{" is the bonus, "}" the same bonus as a multiplier
const isMulti = (effect) => effect.includes('}');
// The tab already says the skill: "Mining EXP Gain" is "EXP Gain", "Carry Capacity for Ores" is "Carry Capacity"
export const effectName = (effect, tabName) => cleanUnderscore(effect).replace(/^\+?[{}][%x]? /, '')
  .replace(`${tabName} `, '').replace(/ for \w+$| Rate$/, '');
export const effectValue = (effect, value) => isMulti(effect) ? `${notateNumber(1 + value / 100, 'MultiplierInfo')}x`
  : `+${formatNum(value)}${effect.includes('%') ? '%' : ''}`;
export const bonusLabel = (effect, tabName) => `${effectName(effect, tabName)}${isMulti(effect) ? ' multi' : effect.includes('%') ? ' %' : ''}`;
