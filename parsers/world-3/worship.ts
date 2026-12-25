import { getStampNode, getStampsBonusByEffect } from '@parsers/world-1/stamps';
import { round } from '@utility/helpers';
import { getCardBonusByEffect } from '@parsers/cards';
import { getCharacterByHighestTalent, getTalentBonus, getTalentBonusIfActive, mainStatMap, getBestActiveCharacter, getHighestTalentAcrossCharacters, ownTalentLine } from '@parsers/talents';
import { getPostOfficeBonus } from '@parsers/world-3/postoffice';
import { getActiveBubbleBonus, getBubbleBonus } from '@parsers/world-2/alchemy';
import { gameTables, mapNames, randomList, totems } from '@website-data';
import { isJadeBonusUnlocked } from '@parsers/world-6/sneaking';
import { isSuperbitUnlocked } from '@parsers/world-5/gaming';
import { getArmorSetBonus } from '@parsers/world-3/armorSmithy';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getUpgradeVaultBonus } from '@parsers/misc/upgradeVault';
import { getSkillExpMulti } from '@parsers/character';
import { additiveGroup, createBreakdown, evaluateBreakdown, flat, multiplier, percent, productGroup } from '@parsers/breakdown';
import type { StatBreakdown } from '@parsers/breakdown';
import { saveField } from '@parsers/saveField';

// Upgrade vault "Critters 'n Souls"
const CRITTERS_N_SOULS_VAULT_INDEX = 50;
// WorshipStuff("ExpRewards") = floor(base * (totem + 1)^2 * WorshipEXPmulti * WaveMultiplier^0.9), base from
// gameTables.worshipExpRewards
const WAVE_EXP_POWER = 0.9;
const getTotemBaseExp = (index: number) => gameTables.worshipExpRewards.base * Math.pow(index + 1, 2);


export const getTotems = (idleonData: any) => {
  const totemInfoRaw = saveField(idleonData, 'TotemInfo') || idleonData?.TotemInfo;
  const totemsNames = randomList?.[10];
  return totems?.map((totemInfo, index) => {
    // The map each totem stands on: CustomMaps WorshipMapType, read as totem to map
    const mapIndex = gameTables.worshipMapType?.[index];
    const maxWave = totemInfoRaw?.[0]?.[index] ?? 0;
    const waveMulti = (0 === maxWave ? 0 : Math.pow((5 + maxWave) / 10, 2.6))
    // Before the worshipping character's WorshipEXPmulti: getTotemExpReward applies it
    const expReward = Math.floor(getTotemBaseExp(index) * Math.pow(waveMulti, WAVE_EXP_POWER)) || 0;
    const map = mapNames?.[mapIndex];
    const totemName = totemsNames?.[index];
    return {
      ...totemInfo,
      name: totemName,
      maxWave,
      waveMulti,
      expReward,
      map
    }
  })
}

// game: WorshipStuff("ExpRewards"), the worship EXP one wave gives. skillstats2("WorshipEXPmulti") belongs to
// the character fighting the wave, the logged-in one.
export const getTotemExpReward = (totem: any, index: number, character: any, characters: any[], account: any): {
  value: number,
  breakdown: StatBreakdown
} => {
  // Logged out there is no character, and the reward is shown before any multi
  const expMulti = character ? getSkillExpMulti('worship', character, characters, account) : undefined;
  const tree = [
    flat('Totem', getTotemBaseExp(index)),
    multiplier('Wave multiplier', Math.pow(totem?.waveMulti ?? 0, WAVE_EXP_POWER)),
    expMulti
      ? productGroup('Worship EXP multi', expMulti.breakdown.tree, { min: expMulti.breakdown.min })
      : multiplier('Worship EXP multi', 1)
  ];
  const value = evaluateBreakdown(createBreakdown('Worship EXP per wave', 0, tree, { round: 'floor' }));
  return { value, breakdown: createBreakdown('Worship EXP per wave', value, tree, { round: 'floor' }) };
}

export const getTotalizerBonuses = (account: any) => {
  const totalizerUnlocked = isSuperbitUnlocked(account, 'MSA_Totalizer');
  const totalWaves = Math.floor((account?.towers?.totalWaves ?? 0) / 10);
  // game: GamingStatType("MSA_Bonus", 6/7/8) - the jade emporium expanders pay 1.75x, 2x and 1.5x of the waves.

  return {
    damage: { name: 'DMG', value: (totalizerUnlocked && totalizerUnlocked?.bonus) || 0 },
    sailing: { name: 'SPD', value: (totalizerUnlocked && isSuperbitUnlocked(account, 'MSA_Sailing')?.bonus) || 0 },
    classExp: {
      name: 'Class XP',
      value: (totalizerUnlocked && isSuperbitUnlocked(account, 'MSA_Class_EXP')?.bonus) || 0
    },
    cookingSpeed: {
      name: 'Meal Spd',
      value: (totalizerUnlocked && isSuperbitUnlocked(account, 'MSA_Mealing')?.bonus) || 0
    },
    bit: { name: 'Bit', value: (totalizerUnlocked && isSuperbitUnlocked(account, 'MSA_Big_Bits')?.bonus) || 0 },
    skillExp: {
      name: 'Skill XP',
      value: (totalizerUnlocked && isSuperbitUnlocked(account, 'MSA_Skill_EXP')?.bonus) || 0
    },
    farmingExp: {
      name: 'Farming XP',
      value: (totalizerUnlocked && isJadeBonusUnlocked(account, 'MSA_Expander_I')) ? 1.75 * totalWaves : 0
    },
    jadeCoin: {
      name: 'Jade Coin',
      value: (totalizerUnlocked && isJadeBonusUnlocked(account, 'MSA_Expander_II')) ? 2 * totalWaves : 0
    },
    essence: {
      name: 'Essence',
      value: (totalizerUnlocked && isJadeBonusUnlocked(account, 'MSA_Expander_III')) ? 1.5 * totalWaves : 0
    },
    spelunkingPow: {
      name: 'Spelunking Pow',
      value: (totalizerUnlocked && isSuperbitUnlocked(account, 'MSA_Spelunking')?.bonus) || 0
    },
    researchExp: {
      name: 'Research Exp',
      value: (totalizerUnlocked && isSuperbitUnlocked(account, 'MSA_Research')?.bonus) || 0
    }
  };
}

// TalentCalc(57) counts the best combined Trapping + Worship level among the beginner line
// (CharacterClass below 6) above this floor
const BEGINNER_LINE_CLASS_LIMIT = 6;
const SPECIES_EPOCH_LEVEL_FLOOR = 100;

// game: TalentCalc(57) = getbonus2(1, 57, -1) * max(0, best Trapping + Worship level - 100)
export const getSpeciesEpochBonus = (characters: any) => {
  const bestCombinedLevel = characters?.reduce((best: number, character: any) => character?.classIndex < BEGINNER_LINE_CLASS_LIMIT
    ? Math.max(best, (character?.skillsInfo?.trapping?.level || 0) + (character?.skillsInfo?.worship?.level || 0))
    : best, 0) ?? 0;
  const talentBonus = getHighestTalentAcrossCharacters(characters, 'SPECIES_EPOCH', getBestActiveCharacter(characters));
  return talentBonus * Math.max(0, bestCombinedLevel - SPECIES_EPOCH_LEVEL_FLOOR);
}

// game: the account-wide factors of WorshipStuff("SoulRewards"). The set and Ring of Greed sit in the
// food effect's sum; the talent, arcade and vault are separate multipliers.
export const getSoulsBonuses = (account: any, characters: any) => ({
  foodGroup: getArmorSetBonus(account, 'DEMENTIA_SET') + (account?.bubba?.bonuses?.soulGain?.bonus || 0),
  speciesEpoch: getSpeciesEpochBonus(characters),
  arcade: getArcadeBonus(account?.arcade?.shop, 'Worship_Souls')?.bonus || 0,
  vault: getUpgradeVaultBonus(account?.upgradeVault?.upgrades, CRITTERS_N_SOULS_VAULT_INDEX)
});

// game: WorshipStuff("SoulRewards")
export const getSoulsReward = ({ waveMulti, minEfficiency, efficiency, foodEffect, bonuses }: any) => {
  const efficiencyBonus = efficiency >= minEfficiency
    ? Math.floor(100 * Math.pow(efficiency / (10 * minEfficiency), .25))
    : 0;
  return Math.floor(5 * (1 + efficiencyBonus / 100) * waveMulti
    * (1 + (Number(foodEffect || 0) + (bonuses?.foodGroup || 0)) / 100)
    * (1 + (bonuses?.speciesEpoch || 0) / 100)
    * (1 + (bonuses?.arcade || 0) / 100)
    * (1 + (bonuses?.vault || 0) / 100));
}

// game: the worship max charge's terms, shared by the value and its breakdown
const maxChargeTerms = (character: any, account: any) => {
  const mainStat = mainStatMap?.[character?.class];
  const skullSpeed = character?.tools?.[5]?.rawName !== 'Blank' ? character?.tools?.[5]?.lvReqToCraft : 0;
  return {
    cardBonus: getCardBonusByEffect(account?.cards, 'Max_Charge'),
    postOfficeBonus: getPostOfficeBonus(character?.postOffice, 'Crate_of_the_Creator', 1),
    wizardTalentBonus: getTalentBonusIfActive(character?.activeBuffs, 'CHARGE_SYPHON', 'y'),
    stampBonus: getStampsBonusByEffect(account, 'Max_Charge', character),
    bubbleBonus: getBubbleBonus(account, 'GOSPEL_LEADER', false, mainStat === 'wisdom'),
    worshipTens: Math.floor(character?.skillsInfo?.worship?.level / 10),
    activeBubbleBonus: getActiveBubbleBonus(character?.equippedBubbles, 'CALL_ME_POPE', account),
    skullSpeed
  };
};

const MIN_MAX_CHARGE = 50;

export const getMaxCharge = (character: any, account: any) => {
  const { cardBonus, postOfficeBonus, wizardTalentBonus, stampBonus, bubbleBonus, worshipTens, activeBubbleBonus,
    skullSpeed } = maxChargeTerms(character, account);
  return Math.floor(Math.max(MIN_MAX_CHARGE, cardBonus
    + postOfficeBonus + (wizardTalentBonus + (stampBonus
      + bubbleBonus
      * worshipTens) + Math.round(skullSpeed) * Math.max(activeBubbleBonus, 1))))
};

// Where a character's max charge comes from: a sum, the skull's part times Call Me Pope while it is equipped
export const getMaxChargeBreakdown = (character: any, account: any) => {
  const { cardBonus, postOfficeBonus, wizardTalentBonus, stampBonus, bubbleBonus, worshipTens, activeBubbleBonus,
    skullSpeed } = maxChargeTerms(character, account);
  const value = getMaxCharge(character, account);
  return createBreakdown('Max charge', value, [
    flat('Skull', Math.round(skullSpeed) * Math.max(activeBubbleBonus, 1),
      activeBubbleBonus > 1 ? { note: `${Math.round(skullSpeed)} x Call Me Pope ${round(activeBubbleBonus)}` } : undefined),
    flat('Gospel Leader (Bubble)', bubbleBonus * worshipTens, { note: `per 10 worship levels (${worshipTens})` }),
    getStampNode(account, { effect: 'Max_Charge' }, stampBonus, character, 'flat'),
    flat('Cards', cardBonus),
    flat('Crate of the Creator (Post Office)', postOfficeBonus),
    ownTalentLine(character, 'CHARGE_SYPHON', flat('Charge Syphon (Talent)', wizardTalentBonus))
  ], { combine: 'sum' });
};

// game: an empty skull slot still reads ItemDefinitionsGET["Blank"], whose Speed is 3 (and lvReqToCraft 0)
const BLANK_SKULL_SPEED = 3;

// The charge rate's terms: the skull and worship level set its base, the rest multiply it
const chargeRateTerms = (character: any, account: any) => {
  const skull = character?.tools?.[5];
  const skullSpeed = skull?.rawName && skull?.rawName !== 'Blank' ? skull?.Speed : BLANK_SKULL_SPEED;
  const level = character?.skillsInfo?.worship?.level;
  const base = skullSpeed < 3
    ? 6 / Math.max(5.7 + Math.pow(4 - skullSpeed, 2.2) - (.9 * Math.pow(level, .5) /
      (Math.pow(level, .5) + 250) + .6 * level / (level + 40)), .57)
    : (6 / Math.max(5.7 - (0.2 * Math.pow(skullSpeed, 1.3) + ((0.9 * Math.pow(level, 0.5)) /
      (Math.pow(level, 0.5) + 250) + (0.6 * level) / (level + 40))), 0.57));
  return {
    base,
    activeBubbleBonus: getActiveBubbleBonus(character?.equippedBubbles, 'CALL_ME_POPE', account),
    cardBonus: getCardBonusByEffect(account?.cards, 'Charge_Rate'),
    stampBonus: getStampsBonusByEffect(account, 'Charge_Rate_per_Hour', character),
    wizardTalentBonus: getTalentBonus(character?.flatTalents, 'NEARBY_OUTLET')
  };
};

export const getChargeRate = (character: any, account: any) => {
  const { base, activeBubbleBonus, cardBonus, stampBonus, wizardTalentBonus } = chargeRateTerms(character, account);
  return base * Math.max(activeBubbleBonus, 1) * (1 + (cardBonus + stampBonus) / 100) * Math.max(wizardTalentBonus, 1);
};

// Where a character's charge rate comes from, per day as its card reads it
export const getChargeRateBreakdown = (character: any, account: any) => {
  const { base, activeBubbleBonus, cardBonus, stampBonus, wizardTalentBonus } = chargeRateTerms(character, account);
  const value = 24 * getChargeRate(character, account);
  return createBreakdown('Charge rate per day', value, [
    flat('Base (skull and worship level)', 24 * base),
    productGroup('Multipliers', [
      multiplier('Call Me Pope (Bubble)', Math.max(activeBubbleBonus, 1)),
      additiveGroup('Cards and stamps', [
        percent('Cards', cardBonus),
        getStampNode(account, { effect: 'Charge_Rate_per_Hour' }, stampBonus, character)
      ]),
      ownTalentLine(character, 'NEARBY_OUTLET', multiplier('Nearby Outlet (Talent)', Math.max(wizardTalentBonus, 1)))
    ])
  ]);
};

export const getPlayerWorship = (character: any, account: any, playerCharge: any) => {
  const maxCharge = getMaxCharge(character, account)
  const chargeRate = getChargeRate(character, account);
  // Up to the save's clock, not now: an old profile's charge reads what it was, and a timer takes the save's age off
  const afkFor = Math.max(0, (account?.timeAway?.GlobalTime ?? 0) * 1000 - character.afkTime);
  const estimatedCharge = Math.min(parseInt(playerCharge) + chargeRate * (afkFor / 1000 / 3600), maxCharge);
  return {
    maxCharge: round(maxCharge),
    chargeRate: round(chargeRate),
    currentCharge: round(estimatedCharge)
  };
};

export const getClosestWorshiper = (characters: any) => {
  return characters?.reduce((closestWorshiper: any, character: any) => {
    const timeLeft = (character?.worship?.maxCharge - character?.worship?.currentCharge) / character?.worship?.chargeRate * 1000 * 3600;
    if (Number.isFinite(timeLeft) && timeLeft < closestWorshiper?.timeLeft) {
      return { character: character?.name, timeLeft };
    }
    return closestWorshiper;
  }, { character: null, timeLeft: Infinity })
}

export const getChargeWithSyphon = (characters: any) => {
  const totalCharge = characters?.reduce((res: any, { worship }: any) => res + (worship?.currentCharge || 0), 0);
  const totalChargeRate = characters?.reduce((res: any, { worship }: any) => res + (worship?.chargeRate || 0), 0);
  const bestChargeSyphon = getHighestTalentAcrossCharacters(characters, 'CHARGE_SYPHON', getBestActiveCharacter(characters), 'y') || 0;
  const bestWizard = getCharacterByHighestTalent(characters, null, 'CHARGE_SYPHON', 'y');

  return {
    bestWizard,
    totalCharge,
    bestChargeSyphon,
    totalChargeRate,
    timeToOverCharge: new Date().getTime() + ((((bestWizard?.worship?.maxCharge || 0) + bestChargeSyphon) - totalCharge) / totalChargeRate * 1000 * 3600)
  }
}