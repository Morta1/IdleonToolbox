import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getDailyGiftBonus, GIFT_BONUS } from '@parsers/dailyGifts';
import { FUND_MINING, FUND_TAB, getResourceFundBonus } from '@parsers/world-1/resourceFund';
import { getOreMuncherMulti } from '@parsers/world-1/oreMunchers';
import { getActiveBubbleBonus, getBubbleBonus, getVialsBonusByStat } from '@parsers/world-2/alchemy';
import { getStarSignBonus } from '@parsers/starSigns';
import { getCookingEffParts, getMealsBonusByEffectOrStat } from '@parsers/world-4/cooking';
import { getPostOfficeBonus } from '@parsers/world-3/postoffice';
import {
  CLASSES,
  getCharacterByHighestTalent,
  getHighestTalentByClass, getMaestroHand, ownTalentLine,
  getTalentBonus,
  getTalentBonusIfActive,
  mainStatMap
} from '@parsers/talents';
import {
  calcTotalQuestCompleted,
  getEventShopBonus,
  getFriendBonus,
  getGoldenFoodMultiplier,
  getMinigameScore,
  getSkillMasteryBonusByIndex,
  getSkillCardBonus,
  companionLineName, isCompanionBonusActive,
  isMasteryBonusUnlocked
} from '@parsers/misc';
import { getVoteBonus } from '@parsers/world-2/voteBallot';
import { getArmorSetBonus } from '@parsers/world-3/armorSmithy';
import { getMonumentBonus } from '@parsers/world-5/caverns/bravery';
import { bonuses, items, oreMunchers } from '@website-data';
import { calculateItemTotalAmount, getStatsFromGear } from '@parsers/items';
import { getJewelBonus, getLabBonus, getLabEfficiencyParts } from '@parsers/world-4/lab';
import { getCardBonusByEffect, getCardLevel, getEquippedCardBonus } from '@parsers/cards';
import { getPaletteBonus } from '@parsers/world-5/gaming';
import { getPrayerBonusAndCurse } from '@parsers/world-3/prayers';
import { getGuildBonusBonus } from '@parsers/guild';
import { TOOLS } from '@utility/consts';
import { getStatueBonus } from '@parsers/world-1/statues';
import { getStampLineName, getStampNode, getStampsBonusByEffect, getStampsBonusByStat } from '@parsers/world-1/stamps';
import { getShinyBonus } from '@parsers/world-4/breeding';
import { getEtcObolsBonus, getMenagerieObolMulti } from '@parsers/world-7/menagerie';
import { getObolsBonus } from '@parsers/obols';
import { isArtifactAcquired } from '@parsers/world-5/sailing';
import { getAtomBonus } from '@parsers/world-3/atomCollider';
import { cleanUnderscore, lavaLog, notateNumber, titleCaseName } from '@utility/helpers';
import {
  additiveGroup,
  createBreakdown,
  evaluateBreakdownNode,
  flat,
  multiplier,
  NUMBERED_GROUP,
  percent,
  productGroup,
  sourceName,
  sumGroup
} from '@parsers/breakdown';
import type { BreakdownCombine, BreakdownLine, BreakdownNode } from '@parsers/breakdown';

// Base + base efficiency * bonuses: the bonuses sit under the boosted efficiency group
const BASE_PLUS_SCALED_POWER: BreakdownCombine = 'sum';

interface EfficiencyParts {
  value: number;
  tree: BreakdownNode[];
  combine?: BreakdownCombine;
}

// Group names every skill's efficiency drawer shares, cooking, lab and spelunking included. skill is the word
// the game uses, lowercase: 'choppin', 'lab'. The boosted efficiency and its multipliers are numbered: neither
// is a value the game names
export const efficiencyGroupNames = (skill: string) => {
  const Skill = skill.charAt(0).toUpperCase() + skill.slice(1);
  return {
    power: `${Skill} power`,
    base: `Base ${skill} efficiency`,
    boosted: NUMBERED_GROUP,
    bonuses: NUMBERED_GROUP
  };
}
import { getAchievementStatus } from '@parsers/achievements';
import { getBribeBonus } from '@parsers/world-1/bribes';
import { getKangarooBonus } from '@parsers/world-2/kangaroo';
import { getSpelunkingEfficiencyParts } from '@parsers/world-7/spelunking';
import { getTrappingStuff } from '@parsers/character';
import { getSchematicBonus } from '@parsers/world-5/caverns/the-well';
import { getWinnerBonus } from '@parsers/world-6/summoning';
import { getCharacterFamilyBonus } from './family';
import { OPT } from '@parsers/accountOptions';

export const allProwess = (character: any, account: any) => {
  const mainStat = mainStatMap?.[character?.class];
  const prowessBubble = getBubbleBonus(account, 'PROWESESSARY', false, false);
  const starSignProwess = getStarSignBonus(character, account, 'All_Skill_Prowess');
  const skillProwessMeals = getMealsBonusByEffectOrStat(account, null, 'Sprow');
  return Math.max(0, Math.min(.1, (prowessBubble - 1) / 10 + (.001 * (starSignProwess) + 5e-4 * skillProwessMeals)));
}

// The range of Nobisect's skill efficiency scaling: the most for the least efficient character.
export const NOBISECT_SCALING = { min: 0.1, max: 1.8 };

export const getNobisectBonus = (character: any, account: any, characters: any, playerInfo: any) => {
  const mainStat = mainStatMap?.[character?.class];
  const { strength, wisdom, agility } = character?.stats || {};
  const strBubbleBonus = getBubbleBonus(account, 'HEARTY_DIGGY', false, mainStat === 'strength');
  const wisBubbleBonus = getBubbleBonus(account, 'HOCUS_CHOPPUS', false, mainStat === 'wisdom');
  const base = Math.max(1, getAllEff(character, characters, account)
    + Math.pow(((strBubbleBonus * lavaLog(playerInfo?.maxHp))
      + (wisBubbleBonus * lavaLog(playerInfo?.maxMp))) / 100, 2)
    + Math.pow((strength
      + (wisdom
        + agility)) / 3, 0.5) / 7);
  const nubisect = account?.divinity?.deities?.[2];
  return (nubisect?.level ?? 0)
    * (nubisect?.blessingMultiplier ?? 0)
    * Math.min(NOBISECT_SCALING.max, Math.max(NOBISECT_SCALING.min, 4
      * Math.pow(((base + 1e4)
        / Math.max(10 * base + 10, 1)) * 0.01, 2)));
}

// game: "AllBaseSkillEff", a plain sum
export const getAllBaseSkillEffBreakdown = (character: any, account: any, characters: any, playerInfo: any) => {
  const shinyBonus = getShinyBonus(account?.breeding?.pets, 'Base_Efficiency_for_All_Skills')
  const stampBonus = getStampsBonusByEffect(account, 'All_Skill_Efficiency', character);
  const blessingBonus = getNobisectBonus(character, account, characters, playerInfo);
  const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Myriad_Crate', 1);
  const chipBonus = account?.lab?.playersChips?.[character?.playerId]?.find((chip: any) => chip.index === 11)?.baseVal ?? 0;
  const talentBonus = getTalentBonus(character?.flatStarTalents, 'SUPERSOURCE');
  const spelunkerObolMulti = getLabBonus(account?.lab?.labBonuses, 8); // gem multi
  const jewelBonus = getJewelBonus(account?.lab?.jewels, 12, spelunkerObolMulti);

  return sumGroup('Base efficiency for all skills', [
    flat('Shiny', shinyBonus),
    getStampNode(account, { effect: 'All_Skill_Efficiency' }, stampBonus, character, 'flat'),
    flat('Nobisect blessing', blessingBonus),
    flat('Post office', postOfficeBonus),
    flat('Chip', chipBonus),
    flat('Supersource talent', talentBonus),
    flat('Jewel', jewelBonus)
  ]);
}

export const getAllBaseSkillEff = (character: any, account: any, characters: any, playerInfo: any) =>
  evaluateBreakdownNode(getAllBaseSkillEffBreakdown(character, account, characters, playerInfo));

// game: SkillStats("AllEfficiencies"), the product of these groups
export const getAllEffBreakdown = (character: any, characters: any, account: any) => {
  // FamBonusQTYs[42], as the played character sees it
  const familyEffBonus = getCharacterFamilyBonus(character, CLASSES.Hunter);
  const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, '6SkillEff');
  const { value: effFromEquipment } = getStatsFromGear(character, 48, account);
  const effFromObols = getEtcObolsBonus(character, account, 48);
  const artifactBonus = isArtifactAcquired(account?.sailing?.artifacts, 'Frost_Relic')?.bonus ?? 0;
  const talentBonus = getTalentBonus(character?.flatStarTalents, 'STUDIOUS_QUESTER');
  // game: ArbitraryCode("TotalQuestsComplete") - unique quests done across the account (TomeQTY[4])
  const totalQuests = Number(calcTotalQuestCompleted(characters)) || 0;
  const mealBonus = getMealsBonusByEffectOrStat(account, null, 'Seff');
  const tomeBonus = account?.tome?.bonuses?.[1]?.bonus ?? 0;
  const chipBonus = account?.lab?.playersChips?.[character?.playerId]?.find((chip: any) => chip.index === 11)?.baseVal ?? 0;
  // game: 3 * CardLv("Crystal4")
  const cardBonus = getCardLevel(account?.cards, 'Crystal4');
  const multitoolBonus = getTalentBonus(character?.flatStarTalents, 'ANCIENT_MULTITOOL');
  const paletteBonus = getPaletteBonus(account, 10) ?? 0;
  const friendBonus = getFriendBonus(account, 2) ?? 0;
  const option422 = Number(account?.accountOptions?.[OPT.hoopsSkillEfficiencyBonus]) || 0;
  const masteryBonus = getSkillMasteryBonusByIndex(account?.totalSkillsLevels, account?.rift, 2)
  const schematicBonus = getSchematicBonus({ holesObject: account?.hole?.holesObject, t: 49, i: 15 });
  const chaoticTrollBonus = getEquippedCardBonus(character?.cards, 'Z11' as any);
  const companionBonus = isCompanionBonusActive(account, 5) ? account?.companions?.list?.at(5)?.bonus : 0;
  const winnerBonus = getWinnerBonus(account, '<x Skill Effncy.');

  const cardSetBonus = character?.cards?.cardSet?.rawName === 'CardSet2' ? character?.cards?.cardSet?.bonus : 0;
  const prayerBonus = getPrayerBonusAndCurse(character?.activePrayers, 'Skilled_Dimwit', account)?.bonus;
  const prayerCurse = getPrayerBonusAndCurse(character?.activePrayers, 'Balance_of_Proficiency', account)?.curse;
  const secondTalentBonus = getTalentBonusIfActive(character?.activeBuffs, 'MAESTRO_TRANSFUSION');
  let guildBonus = 0;
  if (account?.guild?.guildBonuses?.length > 0) {
    guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 6);
  }

  return productGroup('All skill efficiency', [
    additiveGroup(NUMBERED_GROUP, [
      percent('Family', familyEffBonus),
      percent('Gear', effFromEquipment),
      percent('Obols', effFromObols),
      percent('Vial', vialBonus),
      percent('Frost Relic artifact', artifactBonus),
      percent('Studious Quester talent', Math.min(0.1 * totalQuests, talentBonus))
    ]),
    additiveGroup(NUMBERED_GROUP, [
      percent('Meal', mealBonus),
      percent('Ancient Multitool talent', multitoolBonus),
      percent('Tome', tomeBonus),
      percent('Palette', paletteBonus),
      percent('Chip', chipBonus),
      percent('Card', 3 * cardBonus),
      percent('Friend', friendBonus),
      percent('Skill mastery', masteryBonus),
      percent('Schematic', schematicBonus),
      percent('Account bonus', option422),
      percent('Island shimmer', (account?.accountOptions?.[OPT.shimmerSkillEffLevel] ?? 0) * account?.islands?.allShimmerBonus)
    ]),
    additiveGroup(NUMBERED_GROUP, [
      percent('Chaotic Troll card', chaoticTrollBonus),
      percent(companionLineName(5), companionBonus)
    ]),
    additiveGroup('Summoning bonuses', [percent('Summoning', winnerBonus)]),
    additiveGroup(NUMBERED_GROUP, [
      percent('Guild', guildBonus),
      percent('Card set', cardSetBonus),
      percent('Prayer', prayerBonus)
    ]),
    multiplier('Maestro Transfusion, prayer curse (min 0.01)', Math.max(1 - (secondTalentBonus + prayerCurse) / 100, 0.01))
  ]);
}

export const getAllEff = (character: any, characters: any, account: any) =>
  evaluateBreakdownNode(getAllEffBreakdown(character, characters, account));

const bubbleLabel = (bubbleName: string) => `${titleCaseName(cleanUnderscore(bubbleName))} bubble`;

interface SkillPowerOptions {
  tool: number;
  // The tool line's label, e.g. "Pickaxe (Tool Proficiency, Stronk Tools)"
  toolLabel: string;
  toolMultiplier: number;
  flatBase: number;
  statueIndex: number;
  // Slab bubble (power per 100 slab items) and endgame bubble (power per 10 class levels past 500)
  slabBubble: string;
  endgameBubble: string;
  classBubbleMultiplier: boolean;
  extraLines?: BreakdownLine[];
}

// The stat name the game files a tool's power under, which is also how it files the obols that grant it
const TOOL_POWER_STATS: Record<number, string> = {
  [TOOLS.PICKAXE]: 'Mining_Power',
  [TOOLS.HATCHET]: 'Choppin_Power',
  [TOOLS.ROD]: 'Fishing_Power',
  [TOOLS.NET]: 'Catching_Power',
  [TOOLS.TRAP]: 'Trapping_Power',
  [TOOLS.SKULL]: 'Worship_Power'
};

// game: the start of every gathering skill's SkillStats: the tool's Weapon_Power scaled by its bubble, a flat
// amount, then TotalStats("<Skill>_Power"), which adds the tool again, the obols, a statue and the slab and
// endgame bubbles.
const getSkillPowerLines = (character: any, account: any, options: SkillPowerOptions): BreakdownLine[] => {
  const effFromTool = character?.tools?.[options.tool]?.Weapon_Power || 0;
  const slabItems = Math.floor((account?.looty?.rawLootedItems ?? 0) / 100);
  const endgameLevels = Math.max(1, Math.floor((character?.level - 500) / 10));
  return [
    flat(options.toolLabel, effFromTool * options.toolMultiplier),
    flat('Base', options.flatBase),
    flat('Tool', effFromTool),
    flat('Obols', getObolsBonus(character?.obols, TOOL_POWER_STATS[options.tool]) * getMenagerieObolMulti(account)),
    flat('Statue', getStatueBonus(account, options.statueIndex, character?.flatTalents)),
    flat(bubbleLabel(options.slabBubble), getBubbleBonus(account, options.slabBubble, false, options.classBubbleMultiplier) * slabItems),
    flat(bubbleLabel(options.endgameBubble), getBubbleBonus(account, options.endgameBubble, false, options.classBubbleMultiplier) * endgameLevels),
    ...(options.extraLines ?? [])
  ];
}

// The ore cards that multiply mining efficiency, with the share each card level adds
const EFFICIENCY_ORE_CARDS: [string, number][] = [
  ['Ore1', 0.25], ['Ore3', 0.5], ['Ore6', 0.75], ['Ore7', 1], ['Ore11', 1.5], ['Ore13', 2]
];
const MINING_EFF_ARCADE = 75;

const getMiningExpansionGroup = (character: any, account: any) => {
  const { value: effMultiGear } = getStatsFromGear(character, 110, account);
  const { value: extraEffGear } = getStatsFromGear(character, 112, account);
  return productGroup('Mining expansion', [
    multiplier('Resource fund', 1 + getResourceFundBonus(account, FUND_TAB.mining, FUND_MINING.efficiencyMulti) / 100),
    multiplier('Gear (Mining Eff multi)', 1 + effMultiGear / 100),
    multiplier('Gear (Extra Mining Eff)', 1 + extraEffGear / 100),
    ...EFFICIENCY_ORE_CARDS.map(([rawName, perLevel]) =>
      multiplier(sourceName('Card', (items as any)?.[rawName]?.displayName), 1 + perLevel * getCardLevel(account?.cards, rawName))),
    multiplier('Arcade', 1 + (getArcadeBonus(account?.arcade?.shop, MINING_EFF_ARCADE)?.bonus ?? 0) / 100),
    productGroup('Ore munchers', [1, 3, 5, 6].map((muncher) =>
      multiplier(sourceName('Ore muncher', (oreMunchers as any)?.[muncher]?.[0]?.name), getOreMuncherMulti(account, muncher, 0)))),
    multiplier('Daily gifts', 1 + getDailyGiftBonus(account, 0, GIFT_BONUS.miningEfficiency) / 100)
  ]);
};

// 12 + base power * every multiplier
// game: "MiningEfficiency"
const getMiningEffParts = (character: any, characters: any, account: any, playerInfo: any) => {
  const mainStat = mainStatMap?.[character?.class];
  const talentBonus = getTalentBonus(character?.flatTalents, 'TOOL_PROFICIENCY');
  const bubbleBonus = getBubbleBonus(account, 'STRONK_TOOLS', false, mainStat === 'strength');
  const miningLevel = character?.skillsInfo?.mining?.level;
  const miningPowerLines = getSkillPowerLines(character, account, {
    tool: TOOLS.PICKAXE,
    toolLabel: 'Pickaxe (Tool Proficiency, Stronk Tools)',
    toolMultiplier: (1 + talentBonus * (miningLevel / 10) / 100) * (1 + bubbleBonus / 100),
    flatBase: 4,
    statueIndex: 2,
    slabBubble: 'SLABI_OREFISH',
    endgameBubble: 'ENDGAME_EFF_I',
    classBubbleMultiplier: mainStat === 'strength'
  });
  const names = efficiencyGroupNames('mining');
  const baseMiningEff = evaluateBreakdownNode(sumGroup(names.power, miningPowerLines));

  const secondTalentBonus = getTalentBonus(character?.flatTalents, 'SKILL_STRENGTHEN');
  const stampBonus = getStampsBonusByEffect(account, 'Base_Mining', character);
  const allBaseSkillEff = getAllBaseSkillEff(character, account, characters, playerInfo);
  const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Dwarven_Supplies', 0);
  const rightHandBonus = getMaestroHand(character, 'mining', characters, account, 'RIGHT_HAND_OF_ACTION');
  const goldenFoodMulti = getGoldenFoodMultiplier('Golden_Peanut', character, account, characters);
  const thirdTalentBonus = getTalentBonus(character?.flatTalents, 'BRUTE_EFFICIENCY');
  const { value: etcFromGear } = getStatsFromGear(character, 10, account);
  const etcFromObols = getEtcObolsBonus(character, account, 10);
  const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.mining?.rank, 1);
  const cardBonus = getSkillCardBonus(character, account, 'mining', 'Total_Mining_Efficiency');
  const voteBonus = getVoteBonus(account, 7);
  const copperSetBonus = getArmorSetBonus(account, 'COPPER_SET');
  const monumentBonus = getMonumentBonus({ holesObject: account?.hole?.holesObject, t: 0, i: 0 });
  const starSignBonus = getStarSignBonus(character, account, 'Mining_Efficency');
  const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, 'MinEff');
  const thirdBubbleBonus = getBubbleBonus(account, 'HEARTY_DIGGY', false, mainStat === 'strength');
  const fourthTalentBonus = getTalentBonus(character?.flatTalents, 'COPPER_COLLECTOR');
  const atomBonus = getAtomBonus(account, 'Helium_-_Talent_Power_Stacker');
  const copperOwned = calculateItemTotalAmount(account?.storage?.list, 'Copper_Ore', true);
  const allEfficiencies = getAllEff(character, characters, account);
  const fundBaseEff = getResourceFundBonus(account, FUND_TAB.mining, FUND_MINING.baseEfficiency);
  const fundEffPct = getResourceFundBonus(account, FUND_TAB.mining, FUND_MINING.efficiencyPct);
  const miningExpansion = getMiningExpansionGroup(character, account);
  // Summoning("EventShopOwned", 68) since 2.3.564
  const eventShopMulti = Math.max(1, 1 + getEventShopBonus(account, 68));

  const value = 12 + (Math.pow(baseMiningEff, 1.3)
      + (Math.pow(character?.stats?.strength + 1, .6)
        * (1 + secondTalentBonus / 100)
        + (stampBonus
          + allBaseSkillEff + fundBaseEff)))
    * (1 + miningLevel / 200)
    * eventShopMulti
    * (1 + (postOfficeBonus
      + rightHandBonus) / 100)
    * (1 + Math.pow(character?.stats?.strength / 100, .35)
      * (1 + secondTalentBonus / 100))
    * goldenFoodMulti
    * (1 + (thirdTalentBonus
      + ((etcFromGear + etcFromObols)
        + (10 * masteryBonus + (voteBonus + copperSetBonus + fundEffPct)))) / 100)
    * (1 + (cardBonus
      + (starSignBonus
        + (vialBonus + monumentBonus))) / 100)
    * (1 + baseMiningEff / 100)
    * evaluateBreakdownNode(miningExpansion)
    * 1 // BIG PICK
    * (1 + thirdBubbleBonus * lavaLog(playerInfo?.maxHp) / 100)
    * (1 + fourthTalentBonus
      * (atomBonus
        + lavaLog(copperOwned)) / 100)
    * allEfficiencies;

  const tree = [
    flat('Base', 12, { note: 'Every character starts at 12' }),
    productGroup(names.boosted, [
      sumGroup(names.base, [
        sumGroup(names.power, miningPowerLines, { power: 1.3, note: 'Mining power also multiplies below' }),
        flat('Strength', Math.pow(character?.stats?.strength + 1, .6) * (1 + secondTalentBonus / 100)),
        getStampNode(account, { effect: 'Base_Mining' }, stampBonus, character, 'flat'),
        getAllBaseSkillEffBreakdown(character, account, characters, playerInfo),
        flat('Resource fund', fundBaseEff)
      ]),
      productGroup(names.bonuses, [
        multiplier('Mining level', 1 + miningLevel / 200),
        multiplier('Event Shop', eventShopMulti),
        multiplier('Strength', 1 + Math.pow(character?.stats?.strength / 100, .35) * (1 + secondTalentBonus / 100)),
        multiplier('Golden food', goldenFoodMulti),
        multiplier('Mining power', 1 + baseMiningEff / 100),
        multiplier('Hearty Diggy bubble', 1 + thirdBubbleBonus * lavaLog(playerInfo?.maxHp) / 100),
        ownTalentLine(character, 'COPPER_COLLECTOR', multiplier('Copper Collector talent', 1 + fourthTalentBonus * (atomBonus + lavaLog(copperOwned)) / 100)),
        miningExpansion,
        getAllEffBreakdown(character, characters, account),
        additiveGroup(NUMBERED_GROUP, [
          percent('Post office', postOfficeBonus),
          percent('Right Hand of Action', rightHandBonus)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          ownTalentLine(character, 'BRUTE_EFFICIENCY', percent('Brute Efficiency talent', thirdTalentBonus)),
          percent('Resource fund', fundEffPct),
          percent('Gear', etcFromGear),
          percent('Obols', etcFromObols),
          percent('Skill mastery', 10 * masteryBonus),
          percent('Vote', voteBonus),
          percent('Copper set', copperSetBonus)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Card', cardBonus),
          percent('Star sign', starSignBonus),
          percent('Vial', vialBonus),
          percent('Monument', monumentBonus)
        ])
      ])
    ])
  ];
  return { value, tree, combine: BASE_PLUS_SCALED_POWER };
}

export const getMiningEff = (character: any, characters: any, account: any, playerInfo: any) =>
  getMiningEffParts(character, characters, account, playerInfo).value;

// game: SkillStats("ChoppinEfficiency"): 8 + base power * every multiplier
const getChoppingEffParts = (character: any, characters: any, account: any, playerInfo: any) => {
  const isWisdom = mainStatMap?.[character?.class] === 'wisdom';
  const talents = character?.flatTalents;
  const level = character?.skillsInfo?.chopping?.level;
  const powerLines = getSkillPowerLines(character, account, {
    tool: TOOLS.HATCHET,
    toolLabel: 'Hatchet (Le Brain Tools)',
    toolMultiplier: 1 + getBubbleBonus(account, 'LE_BRAIN_TOOLS', false, isWisdom) / 100,
    flatBase: 4,
    statueIndex: 6,
    slabBubble: 'SLABE_LOGSOUL',
    endgameBubble: 'ENDGAME_EFF_III',
    classBubbleMultiplier: isWisdom
  });
  const names = efficiencyGroupNames('choppin');
  const power = evaluateBreakdownNode(sumGroup(names.power, powerLines));
  const wisdom = character?.stats?.wisdom;
  const deforesting = getTalentBonus(talents, 'DEFORESTING_ALL_DOUBT');
  const skillWiz = getTalentBonus(talents, 'SKILL_WIZ');
  const leaves = calculateItemTotalAmount(account?.storage?.list, 'Leaf1', true, true);
  const { value: gear } = getStatsFromGear(character, 11, account);

  const tree = [
    flat('Base', 8, { note: 'Every character starts at 8' }),
    productGroup(names.boosted, [
      sumGroup(names.base, [
        sumGroup(names.power, powerLines, { power: 1.3, note: 'Choppin power also multiplies below' }),
        flat('Wisdom', Math.pow((wisdom + 2) * (1 + deforesting / 100) * (1 + skillWiz / 100), 0.6)),
        getStampNode(account, { stat: 'BaseChopEff' }, getStampsBonusByStat(account, 'BaseChopEff', character), character, 'flat'),
        getAllBaseSkillEffBreakdown(character, account, characters, playerInfo)
      ]),
      productGroup(names.bonuses, [
        multiplier('Choppin level', 1 + level / 200),
        multiplier('Wisdom', 1 + Math.pow(wisdom * (1 + deforesting / 100) / 100, 0.35) * (1 + skillWiz / 100)),
        multiplier('Choppin power', 1 + power / 100),
        ownTalentLine(character, 'LEAF_THIEF', multiplier('Leaf Thief talent', 1 + getTalentBonus(talents, 'LEAF_THIEF') * lavaLog(leaves) / 100)),
        getAllEffBreakdown(character, characters, account),
        additiveGroup(NUMBERED_GROUP, [
          percent('Post office', getPostOfficeBonus(character?.postOffice, 'Taped_Up_Timber', 0)),
          percent('Right Hand of Action', getMaestroHand(character, 'chopping', characters, account, 'RIGHT_HAND_OF_ACTION')),
          percent('Star sign', getStarSignBonus(character, account, 'Chop_Efficiency'))
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Hocus Choppus bubble', getBubbleBonus(account, 'HOCUS_CHOPPUS', false, isWisdom) * lavaLog(playerInfo?.maxMp)),
          percent('Monument', getMonumentBonus({ holesObject: account?.hole?.holesObject, t: 2, i: 0 }))
        ]),
        additiveGroup(NUMBERED_GROUP, [
          ownTalentLine(character, 'SMART_EFFICIENCY', percent('Smart Efficiency talent', getTalentBonus(talents, 'SMART_EFFICIENCY'))),
          percent('Gear', gear),
          percent('Obols', getEtcObolsBonus(character, account, 11)),
          percent('Skill mastery', 10 * isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.chopping?.rank, 1)),
          percent('Vote', getVoteBonus(account, 9)),
          percent('Copper set', getArmorSetBonus(account, 'COPPER_SET'))
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Card', getSkillCardBonus(character, account, 'chopping', 'Total_Choppin_Efficiency')),
          percent('Vial', getVialsBonusByStat(account?.alchemy?.vials, 'ChopEff')),
          percent('Achievement', 10 * getAchievementStatus(account?.achievements, 352))
        ])
      ])
    ])
  ];
  const value = evaluateBreakdownNode(tree[0]) + evaluateBreakdownNode(tree[1]);
  return { value, tree, combine: BASE_PLUS_SCALED_POWER };
}

// game: SkillStats("FishingEfficiency"): base power * every multiplier
const getFishingEffParts = (character: any, characters: any, account: any, playerInfo: any) => {
  const isStrength = mainStatMap?.[character?.class] === 'strength';
  const talents = character?.flatTalents;
  const level = character?.skillsInfo?.fishing?.level;
  const powerLines = getSkillPowerLines(character, account, {
    tool: TOOLS.ROD,
    toolLabel: 'Fishing rod (Stronk Tools)',
    toolMultiplier: 1 + getBubbleBonus(account, 'STRONK_TOOLS', false, isStrength) / 100,
    flatBase: 3,
    statueIndex: 8,
    slabBubble: 'SLABI_OREFISH',
    endgameBubble: 'ENDGAME_EFF_I',
    classBubbleMultiplier: isStrength,
    extraLines: [
      flat('Fishing toolkit', (character?.fishingKit?.bait?.pow ?? 0) + (character?.fishingKit?.line?.pow ?? 0)),
      // game: min(fishing minigame highscore, getbonus2(2, 116))
      ownTalentLine(character, "BOBBIN'_BOBBERS", flat("Bobbin' Bobbers talent", Math.min(getMinigameScore(account, 'fishing'), getTalentBonus(talents, "BOBBIN'_BOBBERS", true))))
    ]
  });
  const names = efficiencyGroupNames('fishing');
  const power = evaluateBreakdownNode(sumGroup(names.power, powerLines));
  const strength = character?.stats?.strength;
  const skillStrengthen = getTalentBonus(talents, 'SKILL_STRENGTHEN');
  // game: 1 + (STR / 100)^0.35 * (1 + sum / 100), split into each source's share of the multiplier
  const strengthPower = Math.pow(strength / 100, 0.35);
  const strengthShare = (name: string, bonus: number) => percent(name, strengthPower * bonus);
  const { value: gear } = getStatsFromGear(character, 19, account);

  const tree = [
    sumGroup(names.base, [
      sumGroup(names.power, powerLines, { power: 1.3, note: 'Fishing power also multiplies below' }),
      flat('Strength', Math.pow(strength, 0.6) * (1 + skillStrengthen / 100)),
      getStampNode(account, { stat: 'BaseFishEff' }, getStampsBonusByStat(account, 'BaseFishEff', character), character, 'flat'),
      getAllBaseSkillEffBreakdown(character, account, characters, playerInfo)
    ]),
    productGroup(names.bonuses, [
      multiplier('Fishing level', 1 + level / 200),
      additiveGroup('Strength', [
        percent('Strength', 100 * strengthPower),
        ownTalentLine(character, 'SKILL_STRENGTHEN', strengthShare('Skill Strengthen talent', skillStrengthen)),
        strengthShare('Skill mastery', 10 * isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.fishing?.rank, 1)),
        strengthShare('Vote', getVoteBonus(account, 8)),
        strengthShare('Platinum set', getArmorSetBonus(account, 'PLATINUM_SET')),
        strengthShare('Fishermaster bribe', 15 * getBribeBonus(account?.bribes, 'Fishermaster')),
        strengthShare(getStampLineName(account, { stat: 'FishEffPerLv' }), getStampsBonusByStat(account, 'FishEffPerLv', character) * level)
      ]),
      multiplier('Fishing power', 1 + power / 100),
      multiplier('Golden food', getGoldenFoodMultiplier('Golden_Ribs', character, account, characters)),
      ownTalentLine(character, 'BRUTE_EFFICIENCY', multiplier('Brute Efficiency talent', 1 + getTalentBonus(talents, 'BRUTE_EFFICIENCY') / 100)),
      multiplier('Star sign', 1 + getStarSignBonus(character, account, 'Fishin_Efficency') / 100),
      getAllEffBreakdown(character, characters, account),
      additiveGroup(NUMBERED_GROUP, [
        percent('Post office', getPostOfficeBonus(character?.postOffice, 'Sealed_Fishheads', 0)),
        percent('Right Hand of Action', getMaestroHand(character, 'fishing', characters, account, 'RIGHT_HAND_OF_ACTION'))
      ]),
      additiveGroup(NUMBERED_GROUP, [
        percent('Card', getSkillCardBonus(character, account, 'fishing', 'Total_Fishing_Efficiency')),
        percent('Vial', getVialsBonusByStat(account?.alchemy?.vials, 'FishEff')),
        percent('Gear', gear),
        percent('Obols', getEtcObolsBonus(character, account, 19)),
        percent('Kangaroo', getKangarooBonus(account?.kangaroo?.bonuses, 'Fishing Eff') ?? 0)
      ])
    ])
  ];
  const value = evaluateBreakdownNode(tree[0]) * evaluateBreakdownNode(tree[1]);
  return { value, tree };
}

// game: SkillStats("CatchingEfficiency"): base power * every multiplier
const getCatchingEffParts = (character: any, characters: any, account: any, playerInfo: any) => {
  const isAgility = mainStatMap?.[character?.class] === 'agility';
  const talents = character?.flatTalents;
  const level = character?.skillsInfo?.catching?.level;
  const powerLines = getSkillPowerLines(character, account, {
    tool: TOOLS.NET,
    toolLabel: 'Net (Sanic Tools)',
    toolMultiplier: 1 + getBubbleBonus(account, 'SANIC_TOOLS', false, isAgility) / 100,
    flatBase: 3,
    statueIndex: 9,
    slabBubble: 'SLABO_CRITTERBUG',
    endgameBubble: 'ENDGAME_EFF_II',
    classBubbleMultiplier: isAgility
  });
  const names = efficiencyGroupNames('catching');
  const power = evaluateBreakdownNode(sumGroup(names.power, powerLines));
  const agility = character?.stats?.agility * (1 + getTalentBonus(talents, 'BRIAR_PATCH_RUNNER') / 100);
  const ambidexterity = getTalentBonus(talents, 'SKILL_AMBIDEXTERITY');
  const oakLogs = calculateItemTotalAmount(account?.storage?.list, 'OakTree', true, true);
  const { value: gear } = getStatsFromGear(character, 18, account);

  const tree = [
    sumGroup(names.base, [
      sumGroup(names.power, powerLines, { power: 1.3, note: 'Catching power also multiplies below' }),
      flat('Agility', Math.pow(agility, 0.6) * (1 + ambidexterity / 100)),
      getStampNode(account, { stat: 'BaseCatchEff' }, getStampsBonusByStat(account, 'BaseCatchEff', character), character, 'flat'),
      getAllBaseSkillEffBreakdown(character, account, characters, playerInfo)
    ]),
    productGroup(names.bonuses, [
      multiplier('Catching level', 1 + level / 200),
      multiplier('Agility', 1 + Math.pow(agility / 100, 0.35) * (1 + ambidexterity / 100)),
      multiplier('Catching power', 1 + (power + Math.min(5, 5 * getAchievementStatus(account?.achievements, 74))) / 100, {
        note: 'Includes up to +5 from an achievement'
      }),
      ownTalentLine(character, "TELEKI'NET'IC_LOGS", multiplier("Teleki'net'ic Logs talent", 1 + getTalentBonus(talents, "TELEKI'NET'IC_LOGS")
        * (getAtomBonus(account, 'Helium_-_Talent_Power_Stacker') + lavaLog(oakLogs)) / 100)),
      ownTalentLine(character, 'ELUSIVE_EFFICIENCY', multiplier('Elusive Efficiency talent', 1 + getTalentBonus(talents, 'ELUSIVE_EFFICIENCY') / 100)),
      getAllEffBreakdown(character, characters, account),
      additiveGroup(NUMBERED_GROUP, [
        percent('Card', getSkillCardBonus(character, account, 'catching', 'Total_Catching_Efficiency')),
        percent('Vial', getVialsBonusByStat(account?.alchemy?.vials, 'CatchEff')),
        percent('Monument', getMonumentBonus({ holesObject: account?.hole?.holesObject, t: 1, i: 0 })),
        percent('Skill mastery', 10 * isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.catching?.rank, 1)),
        percent('Vote', getVoteBonus(account, 10)),
        percent('Platinum set', getArmorSetBonus(account, 'PLATINUM_SET')),
        percent('Gear', gear),
        percent('Obols', getEtcObolsBonus(character, account, 18)),
        percent('Achievement', 10 * getAchievementStatus(account?.achievements, 351))
      ]),
      additiveGroup(NUMBERED_GROUP, [
        percent('Post office', getPostOfficeBonus(character?.postOffice, 'Bug_Hunting_Supplies', 0)),
        percent('Right Hand of Action', getMaestroHand(character, 'catching', characters, account, 'RIGHT_HAND_OF_ACTION')),
        percent('Star sign', getStarSignBonus(character, account, 'Catch_Efficiency'))
      ])
    ])
  ];
  const value = evaluateBreakdownNode(tree[0]) * evaluateBreakdownNode(tree[1]);
  return { value, tree };
}

// game: skillstats2("TrappingEfficiency"): (10 + boosted trapping power) * every multiplier
const getTrappingEffParts = (character: any, characters: any, account: any, playerInfo: any) => {
  const isAgility = mainStatMap?.[character?.class] === 'agility';
  const talents = character?.flatTalents;
  const level = character?.skillsInfo?.trapping?.level;
  const powerLines = getSkillPowerLines(character, account, {
    tool: TOOLS.TRAP,
    toolLabel: 'Trap (Sanic Tools)',
    toolMultiplier: 1 + getBubbleBonus(account, 'SANIC_TOOLS', false, isAgility) / 100,
    flatBase: 4,
    statueIndex: 15,
    slabBubble: 'SLABO_CRITTERBUG',
    endgameBubble: 'ENDGAME_EFF_II',
    classBubbleMultiplier: isAgility
  });
  const critters = calculateItemTotalAmount(account?.storage?.list, 'Critter1', true, true);
  const names = efficiencyGroupNames('trapping');
  const tree = [
    sumGroup(names.base, [
      flat('Base', 10, { note: 'Every character starts at 10' }),
      productGroup(NUMBERED_GROUP, [
        sumGroup('Base trapping power', [
          sumGroup(names.power, powerLines, { power: 1.3 }),
          flat('Agility', Math.pow(character?.stats?.agility + 1, 0.6) * (1 + getTalentBonus(talents, 'SKILL_AMBIDEXTERITY') / 100)),
          getStampNode(account, { stat: 'TrappingEff' }, getStampsBonusByStat(account, 'TrappingEff', character), character, 'flat'),
          getAllBaseSkillEffBreakdown(character, account, characters, playerInfo)
        ]),
        multiplier('Trapping level', 1 + level / 100),
        multiplier('Right Hand of Action', 1 + getMaestroHand(character, 'trapping', characters, account, 'RIGHT_HAND_OF_ACTION') / 100),
        getAllEffBreakdown(character, characters, account)
      ], { unit: 'flat' })
    ]),
    productGroup(names.bonuses, [
      additiveGroup(NUMBERED_GROUP, [
        percent('Call Me Ash bubble', getActiveBubbleBonus(character?.equippedBubbles, 'CALL_ME_ASH', account)),
        percent('Skill mastery', 10 * isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.trapping?.rank, 1))
      ]),
      ownTalentLine(character, 'INVASIVE_SPECIES', multiplier('Invasive Species talent', 1 + getTalentBonus(talents, 'INVASIVE_SPECIES')
        * (getAtomBonus(account, 'Helium_-_Talent_Power_Stacker') + lavaLog(critters)) / 100)),
      additiveGroup(NUMBERED_GROUP, [
        ownTalentLine(character, 'ELUSIVE_EFFICIENCY', percent('Elusive Efficiency talent', getTalentBonus(talents, 'ELUSIVE_EFFICIENCY'))),
        percent('Card', getSkillCardBonus(character, account, 'trapping', 'Trapping_Efficiency')),
        percent('Star sign', getStarSignBonus(character, account, 'Trap_Efficiency')),
        percent('Post office', getPostOfficeBonus(character?.postOffice, 'Trapping_Lockbox', 0)),
        percent('Pen Pals', getTrappingStuff('TrapMGbonus', 1, account) + getTrappingStuff('TrapMGbonus', 6, account))
      ])
    ])
  ];
  return { value: evaluateBreakdownNode(tree[0]) * evaluateBreakdownNode(tree[1]), tree };
}

// game: skillstats2("WorshipEfficiency"): 10 + base power * every multiplier
const getWorshipEffParts = (character: any, characters: any, account: any, playerInfo: any) => {
  const isWisdom = mainStatMap?.[character?.class] === 'wisdom';
  const talents = character?.flatTalents;
  const level = character?.skillsInfo?.worship?.level;
  const powerLines = getSkillPowerLines(character, account, {
    tool: TOOLS.SKULL,
    toolLabel: 'Skull (Le Brain Tools)',
    toolMultiplier: 1 + getBubbleBonus(account, 'LE_BRAIN_TOOLS', false, isWisdom) / 100,
    flatBase: 4,
    statueIndex: 16,
    slabBubble: 'SLABE_LOGSOUL',
    endgameBubble: 'ENDGAME_EFF_III',
    classBubbleMultiplier: isWisdom
  });
  const souls = calculateItemTotalAmount(account?.storage?.list, 'Soul1', true, true);
  const names = efficiencyGroupNames('worship');
  const tree = [
    flat('Base', 10, { note: 'Every character starts at 10' }),
    productGroup(names.boosted, [
      sumGroup(names.base, [
        sumGroup(names.power, powerLines, { power: 1.3 }),
        flat('Wisdom', Math.pow(character?.stats?.wisdom + 1, 0.6) * (1 + getTalentBonus(talents, 'SKILL_WIZ') / 100)),
        getStampNode(account, { stat: 'WorshipEff' }, getStampsBonusByStat(account, 'WorshipEff', character), character, 'flat'),
        getAllBaseSkillEffBreakdown(character, account, characters, playerInfo)
      ]),
      productGroup(names.bonuses, [
        multiplier('Worship level', 1 + level / 200),
        getAllEffBreakdown(character, characters, account),
        ownTalentLine(character, 'SOOOULS', multiplier('Sooouls talent', 1 + getTalentBonus(talents, 'SOOOULS')
          * (getAtomBonus(account, 'Helium_-_Talent_Power_Stacker') + lavaLog(souls)) / 100)),
        additiveGroup(NUMBERED_GROUP, [
          // game: 10 * getbonus2(1, 445) * RiftStuff("RiftSkillBonus,8", 1) - the talent only counts with the mastery
          ownTalentLine(character, 'SMART_EFFICIENCY', percent('Smart Efficiency with skill mastery', 10 * getTalentBonus(talents, 'SMART_EFFICIENCY')
            * isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.worship?.rank, 1))),
          percent('Post office', getPostOfficeBonus(character?.postOffice, 'Crate_of_the_Creator', 0)),
          percent('Right Hand of Action', getMaestroHand(character, 'worship', characters, account, 'RIGHT_HAND_OF_ACTION')),
          percent('Star sign', getStarSignBonus(character, account, 'Worship_Efficiency'))
        ])
      ])
    ])
  ];
  const value = evaluateBreakdownNode(tree[0]) + evaluateBreakdownNode(tree[1]);
  return { value, tree, combine: BASE_PLUS_SCALED_POWER };
}

const skillEfficiencyParts: Record<string, {
  statName: string,
  getParts: (character: any, characters: any, account: any, playerInfo: any) => EfficiencyParts
}> = {
  mining: { statName: 'Mining Efficiency', getParts: getMiningEffParts },
  chopping: { statName: 'Choppin Efficiency', getParts: getChoppingEffParts },
  fishing: { statName: 'Fishing Efficiency', getParts: getFishingEffParts },
  catching: { statName: 'Catching Efficiency', getParts: getCatchingEffParts },
  trapping: { statName: 'Trapping Efficiency', getParts: getTrappingEffParts },
  worship: { statName: 'Worship Efficiency', getParts: getWorshipEffParts },
  // cooking.ts, lab.ts and spelunking.ts import this module, so their parts are looked up at call time
  cooking: { statName: 'Cooking Efficiency', getParts: (...args) => getCookingEffParts(...args) },
  laboratory: { statName: 'Lab Efficiency', getParts: (...args) => getLabEfficiencyParts(...args) },
  spelunking: { statName: 'Spelunking Efficiency', getParts: (character, characters, account) =>
      getSpelunkingEfficiencyParts(character, characters, account) }
};

// The efficiency tab of a skill's drawer; undefined for skills whose efficiency is not computed yet
export const getSkillEfficiency = (skillName: string, character: any, characters: any, account: any, playerInfo: any) => {
  const skill = skillEfficiencyParts[skillName];
  if (!skill) return undefined;
  const { value, tree, combine } = skill.getParts(character, characters, account, playerInfo);
  const formattedValue = String(notateNumber(value));
  return { value, formattedValue, breakdown: createBreakdown(skill.statName, formattedValue, tree, { label: 'Efficiency', combine }) };
}
