import { growth } from '@utility/helpers';
import { isTalentBannedForAllLevels } from '@utility/talentBans';
import { classes, classPromotions, talents } from '@website-data';
import { getAchievementStatus } from './achievements';
import { companionLineName, isCompanionBonusActive } from './misc';
import { getCharacterMinorDivinityBonus, GOD_INDEX } from './world-5/divinity';
import { getEquinoxBonus } from './world-3/equinox';
import { getStampsBonusByEffect } from '@parsers/world-1/stamps';
import { getGuildBonusBonus } from '@parsers/guild';
import { getDungeonFlurboStatBonus } from '@parsers/dungeons';
import { getCardLevel } from '@parsers/cards';
import { getSigilBonus } from '@parsers/world-2/alchemy';
import { getShinyBonus } from '@parsers/world-4/breeding';
import { getBribeBonus } from '@parsers/world-1/bribes';
import { getIsland } from '@parsers/world-2/islands';
import { getGrimoireBonus } from '@parsers/class-specific/grimoire';
import { getUpgradeVaultBonus } from '@parsers/misc/upgradeVault';
import { skillIndexMap } from '@parsers/parseMaps';
import { getArmorSetBonus } from '@parsers/world-3/armorSmithy';
import { getPostOfficeBonus } from '@parsers/world-3/postoffice';
import { getTesseractBonus } from '@parsers/class-specific/tesseract';
import { isSuperbitUnlocked } from '@parsers/world-5/gaming';
import { getLegendTalentBonus } from './world-7/legendTalents';
import { getZenithBonus } from './world-1/statues';
import { createBreakdown, flat, listGroup } from '@parsers/breakdown';
import type { BreakdownLine } from '@parsers/breakdown';


export const getTalentBonus = (talents: any = [], talentName?: any, yBonus?: any, useMaxLevel?: any, addedLevels?: any, useMaxAndAddedLevels?: any, forceTalent = false) => {
  if (!talents || !Array.isArray(talents)) return 0;
  const talent = talents?.find(({ name }) => name === talentName);
  if (!talent) return 0;
  // GetTalentNumber answers 0 for an unlearned talent (SkillLevels <= 0), not growth() at level 0, which
  // would be x1 for bigBase, intervalAdd, reduce and decayMulti talents
  if (!(talent?.level > 0) && !forceTalent) return 0;
  let level = useMaxLevel ? talent?.maxLevel : talent?.level;
  if (useMaxAndAddedLevels && (forceTalent || (talent?.level > talent?.maxLevel))) {
    level = talent?.maxLevel + addedLevels;
  }
  else {
    level = addedLevels ? level - addedLevels : level;
  }
  if (yBonus) {
    return growth(talent?.funcY, level, talent?.y1, talent?.y2, false) ?? 0;
  }
  return growth(talent?.funcX, level, talent?.x1, talent?.x2, false) ?? 0;
}

export const getTalentBonusIfActive = (activeBuffs: any, tName: any, variant = 'x') => {
  return activeBuffs?.reduce((res: any, {
    name,
    funcX,
    level,
    x1,
    x2,
    funcY,
    y1,
    y2
  } : any = {}) => name === tName ? variant === 'x'
    ? growth(funcX, level, x1, x2, false)
    : growth(funcY, level, y1, y2, false) : res, 0) ?? 0;
}

// game: ArbitraryCode("AtkCooldownDEC") outside a dungeon. Casting an attack talent stores
// ceil(cooldown / this) as its cooldown.
export const getAttackCooldownDivisor = (character: any) => 1
  + (getTalentBonus(character?.flatTalents, 'WOAH,_THAT_WAS_FAST!')
    + getPostOfficeBonus(character?.postOffice, 'Magician_Starterpack', 2)) / 100;

// Seconds between casts of a talent, after the cooldown reduction
export const getTalentCooldown = (character: any, talentName: string) => {
  const talent = character?.flatTalents?.find(({ name }: any) => name === talentName);
  return Math.ceil((Number(talent?.cooldown) || 0) / getAttackCooldownDivisor(character));
}

import { CLASSES, talentPagesMap, getBaseClass } from './classDefinitions';
import { getCharacterFamilyBonus } from './family';
import { OPT } from '@parsers/accountOptions';

// Re-exported so the many modules importing these from talents.ts keep working. Modules that
// need ONLY these should import from ./classDefinitions instead, to avoid pulling this file
// and its 18 parser imports into their bundle.
export { CLASSES, talentPagesMap, getBaseClass };

// { 0: 'strength', 1: 'agility', 2: 'wisdom', 3: 'luck', 4: 'level' }
export const mainStatMap = {
  [CLASSES.Beginner]: 'luck',
  [CLASSES.Journeyman]: 'luck',
  [CLASSES.Maestro]: 'luck',
  [CLASSES.Voidwalker]: 'luck',

  [CLASSES.Warrior]: 'strength',
  [CLASSES.Barbarian]: 'strength',
  [CLASSES.Blood_Berserker]: 'strength',
  [CLASSES.Death_Bringer]: 'strength',
  [CLASSES.Squire]: 'strength',
  [CLASSES.Divine_Knight]: 'strength',
  [CLASSES.Royal_Guardian]: 'strength',

  [CLASSES.Archer]: 'agility',
  [CLASSES.Bowman]: 'agility',
  [CLASSES.Siege_Breaker]: 'agility',
  [CLASSES.Hunter]: 'agility',
  [CLASSES.Beast_Master]: 'agility',
  [CLASSES.Wind_Walker]: 'agility',

  [CLASSES.Mage]: 'wisdom',
  [CLASSES.Shaman]: 'wisdom',
  [CLASSES.Bubonic_Conjuror]: 'wisdom',
  [CLASSES.Arcane_Cultist]: 'wisdom',
  [CLASSES.Wizard]: 'wisdom',
  [CLASSES.Elemental_Sorcerer]: 'wisdom'
};

export const starTalentsPages = ['Special Talent 1', 'Special Talent 2',
  'Special Talent 3', 'Special Talent 4', 'Special Talent 5'];

export const createTalentPage = (className: any, pages: any, talentsObject: any, maxTalentsObject: any, mergeArray?: any) => {
  if (!pages) return { flat: [], talents: {} };
  return pages.reduce((res: any, className: any, index: any) => {
    const orderedTalents = Object.entries((talents as Record<string, any>)?.[className] || {})?.map(([, talentDetails]: [string, any]) => {
      return {
        talentId: talentDetails.skillIndex,
        ...talentDetails,
        level: talentsObject[talentDetails.skillIndex] || 0,
        maxLevel: maxTalentsObject[talentDetails.skillIndex] || -1
      }
    });
    if (mergeArray) {
      return {
        ...res,
        talents: { ...res?.talents, orderedTalents: [...(res?.talents?.orderedTalents || []), ...orderedTalents] },
        flat: [...(res?.flat || []), ...orderedTalents]
      }
    }
    return {
      ...res,
      flat: [...(res?.flat || []), ...orderedTalents],
      talents: { ...res?.talents, [index]: { name: className, id: classes?.indexOf(className), orderedTalents } }
    }
  }, { flat: [], talents: {} })
}

export const getActiveBuffs = (activeBuffs: any, talents: any) => {
  return activeBuffs?.map(([talentId]: any) => talents?.find(({ talentId: tId }: any) => talentId === tId))?.filter((talent: any) => talent);
}

// game: talent ids 225-239 are the Royal Guardian page. AllTalentLV/AllTalentLVz swap their 9999
// cap for ArmoryUpgBonus(55) (Talent Reattainment) on those ids, so without that upgrade an RG
// talent gets zero added levels no matter how large the account-wide bonus is. BUILT_DIFFERENT is
// id 203 and sits outside the range, so it keeps the uncapped bonus like any other talent.
const RG_TALENT_FIRST_INDEX = 225;
const RG_TALENT_LAST_INDEX = 239;

// game: "AllTalentLV" - the range check behind that cap.
export const isRoyalGuardianTalent = (skillIndex: any) => {
  const index = Number(skillIndex);
  return index >= RG_TALENT_FIRST_INDEX && index <= RG_TALENT_LAST_INDEX;
};

// The game's cap is a Math.min against the summed added levels, and the super talent term is added
// AFTER it - Math.floor(Math.min(cap, sum) + AllTalMaxSUPERdn) - so a super RG talent still gets its
// full super bonus on top of the capped added levels.
export const capRoyalGuardianAddedLevels = (skillIndex: any, addedLevels: number, cap: any) =>
  isRoyalGuardianTalent(skillIndex) && Number.isFinite(cap)
    ? Math.min(addedLevels, cap)
    : addedLevels;

// game (2.3.525+): getbonus2 calls AllTalentLVz with "<talentId>|<characterIndex>". Until 2.3.523 it
// handed over the talent's LEVEL instead, which made the ban list and the Royal Guardian cap key off
// whatever number the level happened to be; that mix-up is gone, so both are keyed by the talent id
// now. The added-levels sum still comes off the character being played (the game reads Lv0/Dream/
// Divinity of the live character), while AllTalWhichPlayer - and with it the super talent lookup - is
// the character the loop is on.
// anyPreset false = AllTalentLV (GetTalentNumber of one character), which searches only the selected preset.
export const getAllTalentAddedLevels = (talentId: number, activeCharacter: any, ownerCharacter?: any, anyPreset = true) => {
  if (isTalentBannedForAllLevels(talentId)) return 0;
  const addedLevels = capRoyalGuardianAddedLevels(
    talentId,
    activeCharacter?.addedLevels ?? 0,
    activeCharacter?.rgTalentAddedLevelsCap
  );
  // AllTalentLVz checks both preset arrays (Spelunk[20 + s] and Spelunk[20 + s + 12]), so a super
  // talent counts here whichever preset it was bought on - unlike applyTalentAddedLevels, which is
  // showing one preset and therefore filters by it.
  const superTalentOwner = ownerCharacter ?? activeCharacter;
  const info = superTalentOwner?.superTalentsInfo;
  if (!anyPreset) {
    const isSelectedSuper = info?.talents?.some(({ talentIndex }: any) => talentIndex === talentId);
    return isSelectedSuper ? addedLevels + (info?.bonus ?? 0) : addedLevels;
  }
  return info?.anyPresetTalentIndexes?.includes(talentId) ? addedLevels + (info?.anyPresetBonus ?? 0) : addedLevels;
};

// getbonus2 reads the added levels off whichever character is being played, so an account-wide
// bonus has no single value. The save never names that character, but PTimeAway identifies it:
// the played character's stamp tracks the clock while every other one stays frozen at the moment
// it was left, so the newest stamp is the one that was active when the save was taken.
// Characters that have never been played carry no stamp; if that's all of them, fall back to the
// highest added levels, which is the ceiling of the range.
export const getBestActiveCharacter = (characters: any) => {
  const mostRecent = characters?.reduce((best: any, character: any) => (
    Number.isFinite(character?.afkTime) && character.afkTime > 0 && character.afkTime > (best?.afkTime ?? 0)
      ? character
      : best
  ), null);
  return mostRecent ?? characters?.reduce((best: any, character: any) => (
    (character?.addedLevels ?? 0) > (best?.addedLevels ?? -1) ? character : best
  ), null);
};

// The game's `UserInfo[0] == GetPlayersUsernames[i]` check: is this the character being played
export const isActiveCharacter = (character: any, characters: any) =>
  (getBestActiveCharacter(characters) ?? character)?.name === character?.name;

// A talent at its raw SkillLevels, without added or super talent levels (the game's
// ArbitraryCode5Inputs(TalentDescriptions[id][1], SkillLevels[id]) and explicit-index lookups)
export const getBaseTalentBonus = (talents: any = [], talentName: string) => {
  const talent = talents?.find?.(({ name }: any) => name === talentName);
  return growth(talent?.funcX, talent?.baseLevel ?? talent?.level ?? 0, talent?.x1, talent?.x2, false) ?? 0;
};

// getbonus2(1, id, -1) walks every character and never looks at class - filtering by class only
// matches it because most talent ids belong to a single class. THE_FAMILY_GUY is id 144 on six
// different class pages, so for that one the class filter throws away the real maximum. Pass a null
// className to get the game's actual behaviour.
export const getHighestTalentAcrossCharacters = (characters: any, talentName?: any, activeCharacter?: any, yBonus?: any) => {
  return getHighestTalentByClass(characters, null, talentName, yBonus, false, false, false, activeCharacter);
};

// TalentCalc's `0 < GetTalentNumber(1, id) ? GetTalentNumber(1, id) : getbonus2(1, id, -1)`: the
// logged-in character's own bonus whenever it has one, even below the account's best, and the
// account-wide highest only when it has none (ids 59 BLOOD_MARROW and 430 PRICE_RECESSION).
export const getOwnOrHighestTalent = (characters: any, talentName: any, loggedInCharacter: any) => {
  const ownBonus = getTalentBonus(loggedInCharacter?.flatTalents, talentName);
  return ownBonus > 0 ? ownBonus : getHighestTalentAcrossCharacters(characters, talentName, loggedInCharacter);
};

// getbonus2 evaluates growth() for every character including the ones sitting at level 0, so a
// talent nobody owns still answers with its level-0 value - 0 for add/decay, but 1 for decayMulti
// and x1 for bigBase, which are the identity for a multiplier. Returning 0 there is the classic
// empty-account bug: tesseract reads `100 * (talent - 1)` and would land on -100 instead of 0.
const talentMetaByName: Record<string, any> = Object.values(talents as Record<string, any>)
  .reduce((map: Record<string, any>, page: any) => {
    Object.values(page as Record<string, any>).forEach((talent: any) => {
      if (talent?.name && !map[talent.name]) map[talent.name] = talent;
    });
    return map;
  }, {});

export const unownedTalentBonus = (talentName: any, yBonus: any) => {
  const meta = talentMetaByName[talentName];
  if (!meta) return 0;
  return (yBonus
    ? growth(meta.funcY, 0, meta.y1, meta.y2, false)
    : growth(meta.funcX, 0, meta.x1, meta.x2, false)) ?? 0;
};

export const getHighestTalentByClass = (characters: any, className: any, talentName?: any, yBonus?: any, useMaxLevel?: any, reduceAddedLevels = false, excludeSuperTalent = false, activeCharacter?: any) => {
  const classes = className == null
    ? (characters ?? [])
    : characters?.filter((character: any) => checkCharClass(character?.class, className));
  const seed = activeCharacter ? unownedTalentBonus(talentName, yBonus) : 0;
  return classes?.reduce((res: any, character: any) => {
    const { flatTalents, addedLevels } = character ?? {};
    let subtractLevels: any = false;
    if (activeCharacter) {
      // Mimic game's getbonus2(1, id, -1):
      // - talentIndex >= 100 and the character has levels in it: growth(baseLevel + AllTalentLVz(id))
      // - anything else: growth(baseLevel) - no addedLevels adjustment
      // getbonus2(2, id, -1), the y-variant, takes the same branch (checked live: Sneaky Skilling).
      const talentObj = flatTalents?.find(({ name }: any) => name === talentName);
      if (talentObj) {
        const level = talentObj.talentId >= 100 && talentObj.baseLevel > 0
          ? talentObj.baseLevel + getAllTalentAddedLevels(talentObj.talentId, activeCharacter, character)
          : talentObj.baseLevel;
        const func = yBonus ? talentObj.funcY : talentObj.funcX;
        const p1 = yBonus ? talentObj.y1 : talentObj.x1;
        const p2 = yBonus ? talentObj.y2 : talentObj.x2;
        const bonus = growth(func, level, p1, p2, false) ?? 0;
        return bonus > res ? bonus : res;
      }
      return res;
    } else if (excludeSuperTalent) {
      const talentObj = flatTalents?.find(({ name }: any) => name === talentName);
      const superTalentAmount = talentObj?.isSuperTalent ? (talentObj.level - talentObj.baseLevel - addedLevels) : 0;
      subtractLevels = superTalentAmount || false;
    } else if (reduceAddedLevels) {
      subtractLevels = addedLevels + 1;
    }
    const talent = getTalentBonus(flatTalents, talentName, yBonus, useMaxLevel, subtractLevels);
    if (talent > res) {
      return talent
    }
    return res;
  }, seed);
}

// A null className means every character, matching getHighestTalentByClass - callers that pair the
// two must scope them the same way or they end up describing different characters.
export const getCharacterByHighestTalent = (characters: any, className: any, talentName?: any, yBonus?: any, useMaxLevel?: any) => {
  const classes = className == null
    ? (characters ?? [])
    : characters?.filter((character: any) => checkCharClass(character?.class, className));
  return classes?.reduce((res: any, character: any) => {
    const { flatTalents } = character;
    const talent = getTalentBonus(flatTalents, talentName, yBonus, useMaxLevel);
    if (talent > res) {
      return character;
    }
    return res;
  }, 0);
}

export const getHighestMaxLevelTalentByClass = (characters: any, className: any, talentName: any) => {
  const classes = characters?.filter((character: any) => checkCharClass(character?.class, className));
  return classes?.reduce((res: any, { flatTalents }: any) => {
    const talent = flatTalents?.find(({ name }: any) => name === talentName);
    if (talent?.maxLevel > res?.maxLevel) {
      return talent;
    }
    return res;
  }, { maxLevel: 0 });
}

export const getSuperTalentAddedLevels = (account: any) => {
  return Math.round(50 + getLegendTalentBonus(account, 7) + getZenithBonus(account, 5));
}

// accountOptions[232] is the ninja mastery tier; the third one gives every talent these levels
const NINJA_MASTERY_TALENT_TIER = 3;
const NINJA_MASTERY_TALENT_LEVELS = 5;
const TESSERACT_TALENT_LEVELS_CAP = 5;

export const getTalentAddedLevels = (talents: any, presetIndex: any, familyEffBonus: any, account: any, character: any) => {
  // "AllTalentLV" == e
  const superTalentBonus = getSuperTalentAddedLevels(account);
  let superTalentsInfo: any = {
    talents: [] as any[],
    bonus: 0,
    anyPresetTalentIndexes: [] as number[],
    anyPresetBonus: 0,
  }
  const talentSpelunkArrays = account?.spelunking?.talentSpelunkArrays;
  if (character?.playerId !== undefined && talentSpelunkArrays && Array.isArray(talentSpelunkArrays)) {
    const characterIndex = character.playerId;
    // getbonus2's AllTalentLVz searches both presets (Spelunk[20 + i] and Spelunk[32 + i]), so an
    // account-wide lookup counts a super talent whichever preset it was picked on.
    superTalentsInfo.anyPresetTalentIndexes = [0, 1]
      .flatMap((preset) => talentSpelunkArrays[characterIndex + 12 * preset] ?? [])
      .filter((talentIndex: any) => talentIndex !== undefined && talentIndex !== null && talentIndex !== -1);
    if (superTalentsInfo.anyPresetTalentIndexes.length > 0) {
      superTalentsInfo.anyPresetBonus = superTalentBonus;
    }
    const spelunkArrayIndex = Math.round(characterIndex + 12 * presetIndex);

    const spelunkArray = talentSpelunkArrays[spelunkArrayIndex];
    if (Array.isArray(spelunkArray) && spelunkArray.length > 0) {
      superTalentsInfo.talents = spelunkArray
        .filter(talentIndex => talentIndex !== undefined && talentIndex !== null && talentIndex !== -1)
        .map(talentIndex => {
          return {
            talentIndex,
            presetIndex
          }
        });
      if (superTalentsInfo.talents.length > 0) {
        superTalentsInfo.bonus = superTalentBonus;
      }
    }
  }

  // Arctis' minor bonus is the only one the game ceils into talent levels.
  const godBonus = Math.ceil(getCharacterMinorDivinityBonus(character, account, GOD_INDEX.Arctis));
  const symbolTalent = talents?.[3]?.orderedTalents?.find(({ name }: any) => name.includes('SYMBOLS_OF_BEYOND_'));
  const symbolAddedLevel = symbolTalent && symbolTalent?.level > 0
    ? growth(symbolTalent?.funcX, symbolTalent?.level, symbolTalent?.x1, symbolTalent?.x2, false) ?? 0
    : 0;
  const achievementBonus = getAchievementStatus(account?.achievements, 291) ? 1 : 0;
  const familyBonus = familyEffBonus ? Math.floor(familyEffBonus) : 0;
  const companionBonus = isCompanionBonusActive(account, 1) ? account?.companions?.list?.at(1)?.bonus : 0;
  const ninjaMasteryBonus = account.accountOptions?.[OPT.ninjaMasteryTier] >= NINJA_MASTERY_TALENT_TIER ? NINJA_MASTERY_TALENT_LEVELS : 0;
  const equinoxBonus = getEquinoxBonus(account?.equinox?.upgrades, 'Equinox_Symbols');
  const grimoireBonus = getGrimoireBonus(account?.grimoire?.upgrades, 39);
  const armorSetBonus = getArmorSetBonus(account, 'KATTLEKRUK_SET');
  const rawTesseractBonus = getTesseractBonus(account, 57);
  const tesseractBonus = Math.min(TESSERACT_TALENT_LEVELS_CAP, rawTesseractBonus);
  const superbit = isSuperbitUnlocked(account, 'Timmy_Talented') ? 1 : 0;
  const superbitBonus = Math.max(0, Math.floor(((character?.level - 500) / 100) * superbit));
  const addedLevels = godBonus + symbolAddedLevel + achievementBonus + familyBonus + companionBonus + ninjaMasteryBonus
    + equinoxBonus + grimoireBonus + armorSetBonus + tesseractBonus + superbitBonus;

  const breakdown = createBreakdown('Added levels', addedLevels, [
    flat('God Bonus', godBonus),
    flat('Symbol of Beyond', symbolAddedLevel),
    flat('Family', familyBonus),
    flat('Achievement', achievementBonus),
    flat(companionLineName(1), companionBonus),
    flat('Equinox', equinoxBonus),
    flat('Grimoire', grimoireBonus),
    flat('Kattlekruk set', armorSetBonus),
    flat('Tesseract', tesseractBonus,
      { note: rawTesseractBonus > TESSERACT_TALENT_LEVELS_CAP ? `Capped at ${TESSERACT_TALENT_LEVELS_CAP}` : undefined }),
    flat('Ninja mastery', ninjaMasteryBonus),
    flat('Superbit', superbitBonus),
    // Only the talents picked as super talents get these, so they are not part of the total
    listGroup('Super talents', [flat('Added levels per super talent', superTalentsInfo.bonus)])
  ], { combine: 'sum' });
  return {
    value: addedLevels,
    breakdown,
    superTalentsInfo
  };
}

export const applyTalentAddedLevels = (talents: any, flatTalents: any, addedLevels: any, superTalentsInfo: any, presetIndex: any = null, rgTalentAddedLevelsCap: any = undefined) => {
  if (flatTalents) {
    return flatTalents.map((talent: any) => {
      const superTalent = superTalentsInfo.talents.find(({ talentIndex }: any) => talentIndex === talent?.skillIndex);
      const superTalentBonus = (superTalent && superTalent.presetIndex === presetIndex) ? superTalentsInfo.bonus : 0;

      const cappedAddedLevels = capRoyalGuardianAddedLevels(talent?.skillIndex, addedLevels, rgTalentAddedLevelsCap);

      return {
        ...talent,
        level: talent.level >= 1 && !isTalentBannedForAllLevels(talent?.skillIndex)
          ? Math.floor(talent.level + cappedAddedLevels + superTalentBonus)
          : talent.level,
        baseLevel: talent.level,
        isSuperTalent: !!superTalent
      }
    });
  }
  return Object.entries(talents).reduce((res: any, [key, data]: [string, any]) => {
    const { orderedTalents } = data;
    const updatedTalents = orderedTalents?.map((talent: any) => {
      const superTalent = superTalentsInfo.talents.find(({ talentIndex }: any) => talentIndex === talent?.skillIndex);
      const superTalentBonus = (superTalent && superTalent.presetIndex === presetIndex) ? superTalentsInfo.bonus : 0;

      const cappedAddedLevels = capRoyalGuardianAddedLevels(talent?.skillIndex, addedLevels, rgTalentAddedLevelsCap);

      return {
        ...talent,
        level: talent.level >= 1 && !isTalentBannedForAllLevels(talent?.skillIndex)
          ? Math.floor(talent.level + cappedAddedLevels + superTalentBonus)
          : talent.level,
        baseLevel: talent.level,
        isSuperTalent: !!superTalent
      }
    });
    return {
      ...res,
      [key]: {
        ...(data as any),
        orderedTalents: updatedTalents
      }
    }
  }, {} as any);
}

// Talent Book Library eligibility. Only main class talents (skillIndex < 615, star talents start
// there) can be raised by books, EXCEPT the page 1 stat-allocation talents (STR/AGI/WIS/LUK) and
// their paired Basics-tab talents, which the game excludes via CustomLists.RANDOlist[16] and shows
// "This Book is not Available" for instead of a Book Lv Range.
const BOOK_ELIGIBLE_MAX_INDEX = 615;
export const BOOK_INELIGIBLE_INDICES = [10, 11, 12, 23, 75, 79, 86, 87, 266, 267, 446, 447];

export const isBookEligibleTalent = (skillIndex: any) => {
  const index = Number(skillIndex);
  return index < BOOK_ELIGIBLE_MAX_INDEX && !BOOK_INELIGIBLE_INDICES.includes(index);
}

export const getVoidWalkerTalentEnhancements = (characters: any, account: any, pointsInvested: any, index?: any, character?: any) => {
  const talentList = [];
  if (pointsInvested >= 25) {
    talentList.push(42);
  }
  if (pointsInvested >= 50) {
    talentList.push(318);
  }
  if (pointsInvested >= 75) {
    talentList.push(497);
  }
  if (pointsInvested >= 100) {
    talentList.push(79);
  }
  if (pointsInvested >= 125) {
    talentList.push(146);
  }
  if (pointsInvested >= 150) {
    talentList.push(362);
  }
  if (pointsInvested >= 175) {
    talentList.push(43);
  }
  if (pointsInvested >= 200) {
    talentList.push(536);
  }
  if (pointsInvested >= 225) {
    talentList.push(165);
  }
  if (pointsInvested >= 250) {
    talentList.push(35);
  }
  if (talentList.indexOf(index) !== -1) {
    if (index === 42 || index === 43 || index === 79) {
      return true;
    }
    if (index === 146) {
      const lastBerserker = getLastBloodBerserkerLine(characters);
      if (!lastBerserker) return Math.pow(1.1, 0);
      const superChows = lastBerserker?.chow.finished?.[1];
      return Math.pow(1.1, superChows ?? 0);
    }
    if (index === 536) {
      return 1;
    }
    if (index === 35) {
      const { stats } = character || {};
      let base
      if (stats?.luck < 1e3) {
        base = (Math.pow(stats?.luck + 1, 0.37) - 1) / 30;
      }
      else {
        base = ((stats?.luck - 1e3) / (stats?.luck + 2500)) * 0.8 + 0.3963
      }
      const talentBonus = getTalentBonus(character?.flatTalents, 'LUCKY_CHARMS');
      return (base * (1 + talentBonus / 100)) / 1.8;
    }
  }
  return 0;
}

export const checkCharClass = (charClass: any, className: any) => {
  return talentPagesMap[charClass]?.includes(className);
}

// The talent tabs of a class and of every class it can still become. A Beginner's promotions don't list Journeyman,
// whose tabs include the Beginner's
const getReachableTabs = (className: string, seen = new Set<string>()): Set<string> => {
  if (seen.has(className)) return new Set();
  seen.add(className);
  const later = [
    ...((classPromotions as Record<string, any>)[className]?.promotesTo ?? []),
    ...Object.keys(talentPagesMap).filter((name) => talentPagesMap[name].includes(className))
  ];
  return new Set([
    ...(talentPagesMap[className] ?? []),
    ...later.flatMap((name: string) => [...getReachableTabs(name, seen)])
  ]);
};

const reachableTabs: Record<string, Set<string>> = Object.fromEntries(
  Object.keys(talentPagesMap).map((className) => [className, getReachableTabs(className)]));

const tabsByTalent = Object.entries(talents as Record<string, any>)
  .reduce((map: Record<string, string[]>, [tab, page]) => {
    Object.values(page as Record<string, any>).forEach(({ name }: any) => {
      if (name) (map[name] ??= []).push(tab);
    });
    return map;
  }, {});

// False only when no class this character is or can become has the talent; an unknown class or talent counts as reachable
export const canLearnTalent = (className: any, talentName: string): boolean => {
  const tabs = tabsByTalent[talentName];
  const reachable = reachableTabs[className];
  return !tabs || !reachable || tabs.some((tab) => reachable.has(tab));
};

// Only for a line the game reads with GetTalentNumber or GetBuffBonuses, the character's own levels. One it reads with
// getbonus2(1, id, -1) (or through a Maestro hand) reaches every character, so it stays listed at zero.
export const ownTalentLine = (character: any, talentName: string, line: BreakdownLine): BreakdownLine =>
  canLearnTalent(character?.class, talentName) ? line : { ...line, otherClass: true };

// game CalcTalentMAP[110]/[146]: the monster types a character's Zow (100K kills) or Chow (1M) counts, capped at the
// talent's second number (its level). TalentCalc multiplies the first number by this, with no +1
export const getApocalypseCount = (character: any, key: 'zow' | 'chow'): number => {
  const talent = key === 'zow' ? 'APOCALYPSE_ZOW' : 'APOCALYPSE_CHOW';
  return Math.min(character?.[key]?.finished?.[0] ?? 0, getTalentBonus(character?.flatTalents, talent, true));
}

// TalentCalc's CalcTalentDT1: the LAST character in save order whose class line runs through Blood
// Berserker (a Death Bringer counts). CalcTalentMAP[209] (Apocalypse Wow) and ["49_4"] count its
// kill milestones, whoever holds the talent.
export const getLastBloodBerserkerLine = (characters: any) =>
  characters?.filter((character: any) => checkCharClass(character?.class, CLASSES.Blood_Berserker))?.at(-1);

export const getBubonicGreenTube = (character: any, characters: any, account: any) => {
  const charCords = account?.lab?.playersCords?.[character?.playerId];
  const bubosCords = account?.lab?.playersCords?.filter(({ class: cName }: any) => checkCharClass(cName, CLASSES.Bubonic_Conjuror));
  if (!charCords || bubosCords?.length === 0) return 0;
  const affected = bubosCords?.some(({ x }: any) => x > charCords?.x);
  if (affected) {
    return getHighestTalentAcrossCharacters(characters, 'GREEN_TUBE', character)
  }
  else {
    return 0;
  }
}

export const relevantTalents = {
  32: true, // Printer_Go_Brr
  130: true, // Refinery_Throttle
  490: true, // Cranium,
  25: true, // ITS_YOUR_BIRTHDAY!,
  45: true, // VOID_SPEED_RERUN,
  370: true, // ARENA_SPIRIT
  145: true // TASTE_TEST
}

// Game: for each SkillLevelsMAX index it walks every player with a running max seeded at 0, so a
// locked talent's -1 contributes nothing rather than subtracting.
export const calcTalentMaxLevel = (characters: any) => {
  const mappedLevels = characters.reduce((result: any, { flatTalents, flatStarTalents }: any) => {
    [...(flatTalents || []), ...(flatStarTalents || [])].forEach(({ skillIndex, maxLevel }) => {
      const level = Math.max(0, maxLevel ?? 0);
      if (!result?.[skillIndex] || (level > result?.[skillIndex])) {
        result[skillIndex] = level;
      }
    })
    return result;
  }, {});
  return Object.values(mappedLevels).reduce((sum: any, level: any) => sum + level, 0);
}
export const calcTotalStarTalent = (characters: any, account: any) => {
  const levels = characters.reduce((result: any, character: any) => {
    const basePoints = character?.skillsInfoArray?.reduce((sum: any, { level }: any, index: any) => index > 0 && index <= 9
      ? sum + level
      : sum, -3);
    const talentBonus = getTalentBonus(character?.flatTalents, 'STAR_PLAYER');
    const secondTalentBonus = getTalentBonus(character?.flatStarTalents, 'STONKS!');
    const thirdTalentBonus = getTalentBonus(character?.flatTalents, 'SUPERNOVA_PLAYER');
    // FamBonusQTYs[64], the Wizard family bonus, as the played character sees it
    const familyEffBonus = getCharacterFamilyBonus(character, CLASSES.Wizard);
    const stampBonus = getStampsBonusByEffect(account, 'Talent_Points_for_Star_Tab')
    const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 11);
    const flurboBonus = getDungeonFlurboStatBonus(account?.dungeons?.upgrades, 'Talent_Pts');
    // Game: min(5 * CardLv("w4b2"), 50) + min(15 * CardLv("Boss2C"), 100) + min(4 * CardLv("fallEvent1"), 100)
    // Each card is capped on its own, which a summed effect lookup cannot express.
    const starTalentCardLv = (rawName: string) => getCardLevel(account?.cards, rawName);
    const cardPassiveBonus =
      Math.min(5 * starTalentCardLv('w4b2'), 50)
      + Math.min(15 * starTalentCardLv('Boss2C'), 100)
      + Math.min(4 * starTalentCardLv('fallEvent1'), 100);
    const sigilBonus = getSigilBonus(account?.alchemy?.p2w?.sigils, 'TWO_STARZ');
    const achievement = getAchievementStatus(account?.achievements, 212);
    const secondAchievement = getAchievementStatus(account?.achievements, 289);
    const thirdAchievement = getAchievementStatus(account?.achievements, 305);
    const shinyBonus = getShinyBonus(account?.breeding?.pets, 'Star_Talent_Pts');
    const bribeBonus = getBribeBonus(account?.bribes, 'Star_Scraper');
    const fractalIsland = getIsland(account, 'Fractal');
    const fractalBonusUnlocked = fractalIsland?.shop?.find(({
      effect,
      unlocked
    }: any) => effect.includes('Star_Talent_Pts') && unlocked);
    const vaultUpgradeBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 53);
    const companionBonus = isCompanionBonusActive(account, 20) ? account?.companions?.list?.at(20)?.bonus : 0;
    const totalStarPoints = Math.floor(character?.level - 1 + (basePoints + talentBonus + (account?.talentPoints?.[5]
      + familyEffBonus + (secondTalentBonus + (stampBonus
        + (thirdTalentBonus + (Math.floor(guildBonus) + (flurboBonus + (cardPassiveBonus
          + (sigilBonus + (10 * achievement + (20 * secondAchievement + (20 * thirdAchievement
            + (shinyBonus + (bribeBonus + 100 * (fractalBonusUnlocked
              ? 1
              : 0) + vaultUpgradeBonus + companionBonus)))))))))))))))
    return {
      ...result,
      [character.name]: totalStarPoints
    };
  }, {});
  // Game: TotalTalentPoints reads the logged-in character's own levels and bonuses, so this is the
  // active character's star tab total, not the best one across the account.
  const activeCharacter = getBestActiveCharacter(characters);
  return Math.max(0, (levels as any)?.[activeCharacter?.name] ?? 0);
}

export const getCrystalCountdownSkills = () => {
  return Object.values(skillIndexMap).filter((_, index) => index > 0 && index <= 9)
    .reduce((res, { icon }) => ({ ...res, [icon]: true }), {})
}

// Every class talent by name (a name always maps to one skillIndex), off by default, plus its icon:
// the dashboard's ignored talents picker. The 'Special Talent' tabs are star talents.
export const getClassTalentPicker = () => {
  const classTalents = Object.entries(talents as Record<string, Record<string, any>>)
    .filter(([tab]) => !tab.startsWith('Special'))
    .flatMap(([, tabTalents]) => Object.values(tabTalents));
  return classTalents.reduce((res, { name, skillIndex }) => {
    res.value[name] = false;
    res.icons[name] = `data/UISkillIcon${skillIndex}`;
    return res;
  }, { value: {} as Record<string, boolean>, icons: {} as Record<string, string> });
}

const MAESTRO_HAND_TALENT_IDS: Record<string, number> = { LEFT_HAND_OF_LEARNING: 42, RIGHT_HAND_OF_ACTION: 43 };

// game: TalentCalc's CalcTalentMAP[42] / [43], built for the logged-in character (the one viewed here).
// The source is the LAST Maestro line character, read at its raw SkillLevels (no added levels). Anyone
// else gets it on skills where they sit strictly below that Maestro. The Maestro itself gets nothing,
// unless ENHANCEMENT_ECLIPSE (getbonus2(1, 49, -1), the account's best) enhances the hand: then double.
export const getMaestroHand = (character: any, skillName: any, characters: any, account: any, hand: any) => {
  const lastMaestro = characters?.filter((char: any) => checkCharClass(char?.class, CLASSES.Maestro))?.at(-1);
  if (!lastMaestro) return 0;
  const handBonus = getBaseTalentBonus(lastMaestro?.flatTalents, hand);
  if (lastMaestro?.name !== character?.name) {
    return (character?.skillsInfo?.[skillName]?.level ?? 0) < (lastMaestro?.skillsInfo?.[skillName]?.level ?? 0)
      ? handBonus
      : 0;
  }
  const enhancementEclipse = getHighestTalentAcrossCharacters(characters, 'ENHANCEMENT_ECLIPSE', character);
  const enhanced = getVoidWalkerTalentEnhancements(characters, account, enhancementEclipse, MAESTRO_HAND_TALENT_IDS[hand]);
  return enhanced ? 2 * handBonus : 0;
}