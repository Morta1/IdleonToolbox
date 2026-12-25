import { items, traps as trapsInfo, trappingInfo } from '@website-data';
import { getBubbleBonus, getVialsBonusByStat } from '@parsers/world-2/alchemy';
import { getStampNode, getStampsBonusByStat } from '@parsers/world-1/stamps';
import { getCardBonusByEffect } from '@parsers/cards';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getPrayerBonusAndCurse } from '@parsers/world-3/prayers';
import { getMeritocracyBonus } from '@parsers/world-2/voteBallot';
import { getTrappingStuff } from '@parsers/character';
import { getFoodBonus, getSkillCardBonus } from '@parsers/misc';
import { cleanUnderscore, gameFill } from '@utility/helpers';
import { checkCharClass, CLASSES, getCharacterByHighestTalent, getTalentBonus, unownedTalentBonus, ownTalentLine } from '@parsers/talents';
import { getCompassBonus } from '@parsers/class-specific/compass';
import { getAtomBonus } from '@parsers/world-3/atomCollider';
import { getArmorSetBonus } from '@parsers/world-3/armorSmithy';
import { getPaletteBonus } from '@parsers/world-5/gaming';
import { getMenagerieBoost } from '@parsers/world-7/menagerie';
import { NUMBERED_GROUP, additiveGroup, createBreakdown, info, listGroup, multiplier, percent, productGroup, sumGroup } from '@parsers/breakdown';
import { OPT } from '@parsers/accountOptions';

export const getTraps = (rawCharactersData: any, timeAway?: any) => {
  return parseTraps(rawCharactersData, timeAway);
}

const parseTraps = (rawCharactersData: any, timeAway?: any) => {
  // A trap's elapsed time is the save's, so its end is anchored on the save's clock
  const saveTime = Number.isFinite(timeAway?.GlobalTime) ? timeAway.GlobalTime * 1000 : new Date().getTime();
  return rawCharactersData.map((char: any) => {
    const traps = char?.PldTraps || [];
    return traps.reduce((res: any, critterInfo: any) => {
      const [critterId, , timeElapsed, critterName, crittersQuantity, trapType, trapTime, trapExp, rareChance] = critterInfo;
      if (critterId === -1 || critterId === '-1') return res;
      // trapType is the trap type index (0 Cardboard ... 6 Royal): it picks the row of trapsInfo
      const trapData = trapsInfo[trapType].find((trap) => trap.trapTime === trapTime)
      const timeLeft = trapTime - timeElapsed;
      return critterName ? [...res, {
        name: items[critterName]?.displayName,
        rawName: critterName,
        crittersQuantity,
        trapType,
        trapExp,
        // The placer's shiny chance, saved when the trap went down ("TotalRareChance")
        rareChance: Number(rareChance) || 0,
        timeLeft: saveTime + (timeLeft * 1000),
        trapData
      }] : res;
    }, []);
  })
}

export const calcTotalCritters = (account: any, { critter, exp }: any) => {
  return account?.traps?.reduce((res: any, trapSlots: any) => {
    trapSlots.reduce((total: any, { crittersQuantity, trapExp, rawName }: any) => {
      res = {
        ...res,
        [rawName]: {
          // An EXP trap holds 0 critters: it must add 0, not 1
          critters: (res?.[rawName]?.critters ?? 0) + (crittersQuantity ?? 0) * (critter ?? 1),
          exp: (res?.[rawName]?.exp ?? 0) + (trapExp ?? 0) * (exp ?? 1)
        }
      }
    }, {});
    return res;
  }, {});
}

export const getTrapsBonuses = (account: any, characters: any) => {
  const critterInfos = characters?.map((_: any, index: any) => calcCrittersBonusInfo({
    currentCharacterIndex: index,
    account,
    characters,
    isExp: false
  }))
  const expInfos = characters?.map((_: any, index: any) => calcCrittersBonusInfo({
    currentCharacterIndex: index,
    account,
    characters,
    isExp: true
  }))
  const critterBonuses = critterInfos?.map(({ value }: any) => value);
  const expBonuses = expInfos?.map(({ value }: any) => value);
  const withFallback = (bonuses: any[] | undefined, pick: (...values: number[]) => number) =>
    bonuses?.length ? pick(...bonuses) : 1;

  return {
    max: {
      critter: withFallback(critterBonuses, Math.max),
      exp: withFallback(expBonuses, Math.max)
    },
    min: {
      critter: withFallback(critterBonuses, Math.min),
      exp: withFallback(expBonuses, Math.min)
    },
    perCharacter: characters?.map((character: any, index: any) => ({
      name: character?.name,
      critter: critterBonuses?.[index] ?? 1,
      exp: expBonuses?.[index] ?? 1,
      breakdown: createBreakdown('Critter Collect Rates',
        `${Math.round((critterBonuses?.[index] ?? 1) * 100)}% and ${Math.round((expBonuses?.[index] ?? 1) * 100)}% EXP`, [
          collectRateGroup('Critter collect rate', critterInfos?.[index]?.sources),
          collectRateGroup('EXP collect rate', expInfos?.[index]?.sources)
        ], { combine: 'list' })
    })) ?? []
  }
}

// Sums to the rate in percent points (166 = 166%), the floor included
const collectRateGroup = (name: string, sources: any) => {
  const lines = [
    percent('Talent - Eagle Eye', sources?.talent),
    percent('Vial - Trapovision', sources?.vials),
    percent('Compass', sources?.compass),
    percent('Atom - Magnesium', sources?.atom),
    percent('Dementia Set', sources?.dementiaSet),
    percent('Palette', sources?.palette)
  ].filter(({ value }) => value !== undefined);
  const sum = lines.reduce((total, { value }) => total + value, 0);
  return sumGroup(name, [
    ...lines,
    percent('Minimum', Math.max(0, sources?.floor - sum), { note: `Raised to ${sources?.floor}% at least` })
  ]);
};

export const calcCrittersBonus = (args: any) => calcCrittersBonusInfo(args).value;

const calcCrittersBonusInfo = ({ currentCharacterIndex, account, characters, isExp }: any) => {
  // CollectAllPCT / CollectAllPCTexp
  // The game floors the whole sum at 50 (40 for exp) *after* adding the account-wide bonuses to the
  // Eagle Eye talent, so a low talent can still be carried over the floor by vials/compass/sets.
  const sources: Record<string, number> = isExp
    ? {}
    : {
      vials: getVialsBonusByStat(account?.alchemy?.vials, 'TrapOvision'),
      compass: getCompassBonus(account, 42),
      atom: getAtomBonus(account, 'Magnesium_-_Trap_Compounder') * account?.accountOptions?.[OPT.trapCompounderDays],
      dementiaSet: getArmorSetBonus(account, 'DEMENTIA_SET'),
      palette: getPaletteBonus(account, 12)
    };
  const accountBonuses = Object.values(sources).reduce((sum, bonus) => sum + bonus, 0);
  let talentBonus = 0;
  if (checkCharClass(characters?.[currentCharacterIndex]?.class, CLASSES.Hunter)) {
    const bestHunter = getCharacterByHighestTalent(characters, CLASSES.Hunter, 'EAGLE_EYE', isExp);
    talentBonus = isExp
      ? Math.min(getTalentBonus(bestHunter?.flatTalents, 'EAGLE_EYE', isExp), 99)
      : getTalentBonus(bestHunter?.flatTalents, 'EAGLE_EYE');
  } else {
    // getbonus2(1, 310, i) walks every character and answers growth() at level 0 for the ones without
    // Eagle Eye, so the talent never drops below its level-0 value here
    const unlearned = unownedTalentBonus('EAGLE_EYE', isExp);
    talentBonus = isExp ? Math.min(unlearned, 99) : unlearned;
    for (let i = 0; i < characters?.length; i++) {
      if (!checkCharClass(characters?.[i]?.class, CLASSES.Hunter)) continue;
      const bestHunter = getCharacterByHighestTalent(characters, CLASSES.Hunter, 'EAGLE_EYE', isExp, true);
      const bonus = getTalentBonus(bestHunter?.flatTalents, 'EAGLE_EYE', isExp, true);
      talentBonus = Math.max(talentBonus, isExp ? Math.min(bonus, 99) : bonus);
    }
  }
  const floor = isExp ? 40 : 50;
  const moreCritters = Math.max(floor, talentBonus + accountBonuses);
  // The result is a multiplier (166% -> 1.66), so it must not be floored - the game only floors the
  // resulting item count, never the rate itself.
  const value = Math.min(2e9, isNaN(moreCritters) ? 1 : moreCritters / 100);
  return { value, sources: { ...sources, talent: talentBonus, floor } };
}
export interface ShinyChanceCritter {
  rawName: string;
  name: string;
  baseChance: number;
  chance: number;
}

export interface ShinyChance {
  multiplier: number;
  // The collector's open-time factor: a placed trap's saved chance times this is its real chance
  openMulti: number;
  bundleSize: number;
  critters: ShinyChanceCritter[];
}

// TrappingStuffs("TotalRareChance") without the per-critter base, times the open-time bonuses the
// game applies in TrappingStuffs("RareBonusOnOpen"). The placed-trap value is a snapshot taken when
// the trap went into the ground, so this is what a trap placed *now* would roll with.
// game: "TotalRareChance" / "RareBonusOnOpen"
const calcShinyMultiplier = (character: any, account: any) => {
  const stampBonus = getStampsBonusByStat(account, 'ShinyChance', character) ?? 0;
  // "Come 'ere Critters!" - +2% shiny chance per completion
  const taskBonus = 2 * (account?.tasks?.[1]?.[2]?.[5] ?? 0);
  // Archers get the quicc class multiplier on top (TalentCalc(-2) Gpassz)
  const isArcher = checkCharClass(character?.class, CLASSES.Archer);
  const bubbleMulti = Math.max(getBubbleBonus(account, 'CUZ_I_CATCH_EM_ALL', false, isArcher) || 0, 1);
  const vialsBonus = (getVialsBonusByStat(account?.alchemy?.vials, 'Shiny1') ?? 0)
    + (getVialsBonusByStat(account?.alchemy?.vials, 'Shiny2') ?? 0);
  const talentBonus = Math.max(1, getTalentBonus(character?.flatTalents, 'REFLECTIVE_EYESIGHT'));
  const trappingLevel = character?.skillsInfo?.trapping?.level ?? 0;
  const talentMulti = Math.pow(talentBonus, 1 + Math.floor(trappingLevel / 10));

  // getFoodBonus prices in the character's food-effect multiplier, which reaches through star
  // signs - skip it entirely when no food is equipped, where the game would sum to 0 anyway.
  const foodBonus = character?.food?.length ? getFoodBonus(character, account, 'TrappingSpeedBoosts') : 0;
  // Trapping mastery tier 2 turns every owned Shiny Critter card into a passive.
  const cardBonus = getSkillCardBonus(character, account, 'trapping', 'Shiny_Critter_Chance');
  const minigameBonus = (getTrappingStuff('TrapMGbonus', 2, account) ?? 0) + (getTrappingStuff('TrapMGbonus', 5, account) ?? 0);
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Shiny_Chance')?.bonus ?? 0;
  const onOpenBonus = foodBonus + cardBonus + minigameBonus + arcadeBonus;

  const shinySnitch = getPrayerBonusAndCurse(character?.activePrayers, 'Shiny_Snitch', account);
  const prayerDivider = Math.round(1 + (shinySnitch?.curse ?? 0));
  const meritocracyBonus = getMeritocracyBonus(account, 4) ?? 0;
  const menagerieBundleBonus = getMenagerieBoost(account, 13);
  // game: "TrappingStuffs:RareBonusOnOpenMULTI"
  const bundleMulti = (1 + meritocracyBonus / 100) * (1 + menagerieBundleBonus / 100);

  const placementMulti = (1 + (stampBonus + taskBonus) / 100)
    * bubbleMulti
    * (1 + vialsBonus / 100)
    * talentMulti;
  const onOpenMulti = 1 + onOpenBonus / 100;

  return {
    placementMulti,
    onOpenMulti,
    prayerDivider,
    multiplier: placementMulti * onOpenMulti / prayerDivider,
    bundleSize: Math.round((1 + (shinySnitch?.bonus ?? 0)) * bundleMulti),
    sources: {
      stampBonus,
      taskBonus,
      bubbleMulti,
      vialsBonus,
      talentBonus,
      talentMulti,
      trappingLevel,
      foodBonus,
      cardBonus,
      minigameBonus,
      arcadeBonus,
      prayerDivider,
      shinySnitchBonus: shinySnitch?.bonus ?? 0,
      meritocracyBonus,
      menagerieBundleBonus
    }
  };
}

export const getShinyChance = (character: any, account: any): ShinyChance & { sources: any } => {
  const { multiplier, placementMulti, onOpenMulti, prayerDivider, bundleSize, sources } = calcShinyMultiplier(character, account);
  const critters = trappingInfo?.map(({ critterName, shinyChance }: any) => ({
    rawName: critterName,
    name: items?.[critterName]?.displayName ?? critterName,
    baseChance: shinyChance,
    // The game floors the placement snapshot at 0.001 before the open-time bonuses touch it.
    chance: Math.max(0.001, shinyChance * placementMulti) * onOpenMulti / prayerDivider
  })) ?? [];
  return { multiplier, openMulti: onOpenMulti / prayerDivider, bundleSize, critters, sources };
}

// game: on open each trap rolls its saved chance x the collector's open-time factor once, whatever its
// critter quantity (EXP traps roll too), and a hit drops "<critter>A" x the per-drop amount; the critter
// collect rate never touches shinies. A trap gives all of a drop or nothing, so only traps at 100% are a count.
export const getTrapShinyChance = (slot: any, { openMulti = 1 }: any = {}) =>
  Math.min(100, (slot?.rareChance ?? 0) * openMulti);

// By shiny critter ("Critter3A"): the shinies the traps at 100% are sure to give, and the chances of the rest
export const sumTrapShinies = (trapSlots: any[] = [], shiny?: any) => trapSlots.reduce((res: any, slot: any) => {
  if (!slot?.rawName) return res;
  const chance = getTrapShinyChance(slot, shiny);
  const key = `${slot.rawName}A`;
  const entry = res?.[key] ?? { sureTraps: 0, sureShinies: 0, chances: [] };
  return {
    ...res,
    [key]: chance >= 100
      ? { ...entry, sureTraps: entry.sureTraps + 1, sureShinies: entry.sureShinies + (shiny?.bundleSize ?? 1) }
      : { ...entry, chances: [...entry.chances, chance] }
  };
}, {});

// The game rolls the chance against 100 * random(), so anything at or above 100 is a guaranteed
// shiny and the surplus buys nothing on that critter.
export const formatShinyChance = (value: number) => {
  if (value >= 100) return '100%';
  if (value >= 1) return `${gameFill(value, 'Big')}%`;
  return `${parseFloat(value.toPrecision(3))}%`;
}

const formatMulti = (value: number) => `x${gameFill(value, 'MultiplierInfo')}`;

// The shiny chance is per character - the talent, its trapping-level repeat, the equipped boost
// food and the Shiny Snitch prayer are all character-bound - so the caller picks whose to show,
// falling back to the best one when nothing is selected.
export const getShinyChanceInfo = (account: any, characters: any, selectedCharacter?: any) => {
  const perCharacter = characters?.map((character: any) => ({
    name: character?.name,
    ...getShinyChance(character, account)
  })) ?? [];
  const best = perCharacter.reduce((res: any, current: any) => current?.multiplier > (res?.multiplier ?? -1)
    ? current
    : res, null);
  const selected = (selectedCharacter
    ? perCharacter.find(({ name }: any) => name === selectedCharacter?.name) ?? getShinyChance(selectedCharacter, account)
    : best)
    ?? getShinyChance(null, account);
  const { multiplier: shinyMulti, openMulti, bundleSize, critters, sources } = selected;

  const owner = characters?.find(({ name }: any) => name === selected?.name) ?? selectedCharacter;

  // The two list groups are reference values, not factors of the total
  const breakdown = createBreakdown('Shiny Critter Chance', formatMulti(shinyMulti), [
    productGroup('On placement', [
      additiveGroup(NUMBERED_GROUP, [
        getStampNode(account, { stat: 'ShinyChance' }, sources?.stampBonus, owner),
        percent(`Task - Come 'ere Critters!`, sources?.taskBonus)
      ]),
      multiplier('Bubble - Cuz I Catch Em All', sources?.bubbleMulti),
      multiplier('Vials - Fur Refresher + Orange Malt', 1 + sources?.vialsBonus / 100),
      ownTalentLine(owner, 'REFLECTIVE_EYESIGHT', multiplier('Talent - Reflective Eyesight', sources?.talentMulti, {
        note: `${formatMulti(sources?.talentBonus)} every 10 trapping levels`
      }))
    ]),
    productGroup('On collection', [
      additiveGroup(NUMBERED_GROUP, [
        percent('Boost food - Critter Numnums', sources?.foodBonus),
        percent('Cards', sources?.cardBonus),
        percent('Trapping minigame', sources?.minigameBonus),
        percent('Arcade', sources?.arcadeBonus)
      ]),
      multiplier('Prayer - Shiny Snitch', 1 / sources?.prayerDivider, { formatted: `/${sources?.prayerDivider}` })
    ]),
    // game: round((1 + prayersReal(3, 0)) * RareBonusOnOpenMULTI)
    listGroup(`Shinies per drop: ${bundleSize}`, [
      info('Prayer - Shiny Snitch', 1 + (sources?.shinySnitchBonus ?? 0), { formatted: formatMulti(1 + (sources?.shinySnitchBonus ?? 0)) }),
      info('Meritocracy', sources?.meritocracyBonus ?? 0, { formatted: `+${gameFill(sources?.meritocracyBonus ?? 0, 'Big')}%` }),
      info('Menagerie', sources?.menagerieBundleBonus ?? 0, { formatted: `+${gameFill(sources?.menagerieBundleBonus ?? 0, 'Big')}%` })
    ]),
    listGroup('Chance by critter (trap placed by this character)', critters?.map(({ name, chance }: any) =>
      info(cleanUnderscore(name) as string, chance, { formatted: formatShinyChance(chance) })) ?? []),
    listGroup('By character', perCharacter?.map(({ name, multiplier: charMulti }: any) =>
      info(name, charMulti, { formatted: formatMulti(charMulti) })) ?? [])
  ]);

  return { multiplier: shinyMulti, openMulti, bundleSize, critters, perCharacter, breakdown };
}
