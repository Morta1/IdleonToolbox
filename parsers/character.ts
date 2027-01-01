import { CELESTIAL_BONUS, getCelestialSkullBonus } from '@parsers/world-3/celestialSkulls';
import { getDailyGiftBonus, GIFT_BONUS } from '@parsers/dailyGifts';
import { FUND_MINING, FUND_TAB, getResourceFundBonus } from '@parsers/world-1/resourceFund';
import { getOreMuncherMulti, isOreMuncherMap } from '@parsers/world-1/oreMunchers';
import {
  bonuses,
  cardBonuses,
  carryBags,
  classes,
  divStyles,
  fishingKits,
  gods,
  invBags,
  items,
  mapDetails,
  mapEnemiesArray,
  mapNames,
  mapPortals,
  monsters,
  ninjaExtraInfo,
  oreMunchers,
  randomList,
  rawMapNames,
  deathNote,
  starSignByIndexMap
} from '@website-data';
import { getCglunkoBonus } from '@parsers/world-5/caverns/crystal-glunko-cove';
import {
  calculateAfkTime,
  getBookLvRange,
  getEventShopBonus,
  getFoodBonus,
  getGoldenFoodBonus,
  getMaterialCapacity,
  getRandomEventItems,
  getSkillMasteryBonusByIndex,
  isArenaBonusActive,
  isBundlePurchased,
  getCompanionBonus,
  companionLineName, isCompanionBonusActive,
  isCompanionLvl2Active,
  isMasteryBonusUnlocked,
  getSkillCardBonus,
  getStatCurveValue
} from './misc';
import { calculateItemTotalAmount, createItemsWithUpgrades, getStatsFromGear } from './items';
import { getInventoryList } from './storage';
import { skillIndexMap, skillsMaps } from './parseMaps';
import { applyTalentAddedLevels, checkCharClass, CLASSES, createTalentPage, getActiveBuffs, getBubonicGreenTube, getMaestroHand, getTalentAddedLevels, getTalentBonus, getTalentBonusIfActive, getVoidWalkerTalentEnhancements, mainStatMap, starTalentsPages, talentPagesMap, getHighestTalentAcrossCharacters, getBestActiveCharacter, getBaseTalentBonus, isActiveCharacter, getApocalypseCount, ownTalentLine } from './talents';
import {
  calcCardBonus,
  getCardBonusByEffect,
  getCardLevel,
  getCardSlotChipBoosts,
  getEquippedCardBonus,
  getEquippedCardsData,
  getPlayerCards
} from './cards';
import { getStampBonus, getStampLineName, getStampNode, getStampsBonusByEffect, getStampsBonusByStat } from './world-1/stamps';
import { getPlayerPostOffice, getPostOfficeBonus, getPostOfficeBoxLevel } from './world-3/postoffice';
import {
  bubbleLineName,
  getActiveBubbleBonus,
  getBubbleBonus,
  getSigilBonus,
  getVialsBonusByEffect,
  getVialsBonusByStat
} from './world-2/alchemy';
import { getStatueBonus } from './world-1/statues';
import { getStarSignBonus, getStarSignByEffect } from './starSigns';
import { getAnvil } from './world-1/anvil';
import { getPrayerBonusAndCurse } from './world-3/prayers';
import { getGuildBonusBonus } from './guild';
import { getShrineBonus } from './world-3/shrines';
import { getCharacterFamilyBonus, getFamilyBonusesSeenBy } from './family';
import { getSaltLickBonus } from './world-3/saltLick';
import { getDungeonFlurboStatBonus, getDungeonStatBonus } from './dungeons';
import { getCookingEff, getCookingProwess, getMealsBonusByEffectOrStat } from './world-4/cooking';
import { getObols, mergeCharacterAndAccountObols } from './obols';
import { getPlayerWorship } from './world-3/worship';
import { getPlayerQuests } from './quests';
import { getPortalKillsLeftDisplay } from './portals';
import { getJewelBonus, getLabBonus, getLabEfficiency, getPlayerLabChipBonus } from './world-4/lab';
import { getAchievementStatus } from './achievements';
import { lavaLog, notateNumber, commaNotation, formatNum } from '@utility/helpers';
import { getArcadeBonus } from './world-2/arcade';
import { isArtifactAcquired } from './world-5/sailing';
import { getPetArenaCrucBonus, getShinyBonus } from './world-4/breeding';
import { getAccountMinorDivinityBonus, getCharacterMinorDivinityBonus, getDivStylePerHour, getMinorDivinityBonus, GOD_INDEX, isMajorDivinityActive } from './world-5/divinity';
import { EQUINOX_CLOUD, getCloudBonus, getEquinoxBonus } from './world-3/equinox';
import { CONSTRUCT_MASTERY, getConstructionMasteryBonus } from './world-3/construction';
import { getAtomBonus } from './world-3/atomCollider';
import {
  getCharmBonus,
  getInventoryNinjaItem,
  getNinjaCharmBonus,
  getNinjaUpgradeBonus
} from '@parsers/world-6/sneaking';
import { getWinnerBonus } from '@parsers/world-6/summoning';
import { getOwlBonus } from '@parsers/world-1/owl';
import { getLandRank, getLandRankTotalBonus, getMarketBonus } from '@parsers/world-6/farming';
import { getVoteBonus } from '@parsers/world-2/voteBallot';
import { getKangarooBonus } from '@parsers/world-2/kangaroo';
import { getSchematicBonus } from '@parsers/world-5/caverns/the-well';
import { getTorchBonus } from '@parsers/world-5/caverns/the-temple';
import { getGrimoireBonus } from '@parsers/class-specific/grimoire';
import { getUpgradeVaultBonus } from '@parsers/misc/upgradeVault';
import { getGambitBonus } from '@parsers/world-5/caverns/gambit';
import { getMeasurementBonus } from '@parsers/world-5/hole';
import { getMonumentBonus } from '@parsers/world-5/caverns/bravery';
import { getPaletteBonus, isSuperbitUnlocked } from '@parsers/world-5/gaming';
import { getCompassBonus } from '@parsers/class-specific/compass';
import { getTesseractBonus } from '@parsers/class-specific/tesseract';
import { getArmorSetBonus } from '@parsers/world-3/armorSmithy';
import { getEmperorBonus } from '@parsers/world-6/emperor';
import { getBribeBonus } from '@parsers/world-1/bribes';
import { allProwess } from '@parsers/efficiency';
import { getLampBonus } from '@parsers/world-5/caverns/the-lamp';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getExoticMarketBonus, getStickerBonus } from '@parsers/world-6/farming';
import { getZenithBonus } from '@parsers/world-1/statues';
import { getDancingCoralBonus, getCoralKidUpgBonus } from '@parsers/world-7/coralReef';
import { getMeritocracyBonus } from '@parsers/world-2/voteBallot';
import { getSuperTalentLeftToSpend } from '@parsers/world-7/legendTalents';
import { getAdviceFishBonus, getFriendBonus, getKillRoyShopBonus } from '@parsers/misc';
import {
  additiveGroup,
  createBreakdown,
  evaluateBreakdownNode,
  flat,
  gearGroup,
  info,
  listGroup,
  minGroup,
  multiplier,
  NUMBERED_GROUP,
  percent,
  productGroup,
  softcapLine,
  sourceName,
  sumGroup
} from '@parsers/breakdown';
import type { BreakdownNode, BreakdownOptions } from '@parsers/breakdown';
import { getTesseractMapBonus } from '@parsers/class-specific/tesseract';
import { getMaxDamage } from '@parsers/damage';
import { getChapterBonus, getSpelunkingBonus } from '@parsers/world-7/spelunking';
import { getResearchGridBonus } from '@parsers/world-7/research';
import { getMineheadBonusQTY } from '@parsers/world-7/minehead';
import { getSushiBonus } from '@parsers/world-7/sushiStation';
import { getJellyBonus } from '@parsers/world-7/jellyOperator';
import { getMenagerieBoost, getEtcObolsBonus } from '@parsers/world-7/menagerie';
import { getButtonBonus } from '@parsers/world-7/button';
import { getGuaranteedCrystalMobs } from '@parsers/misc';
import { getFountainBonusTotal } from '@parsers/world-5/caverns/the-fountain';
import { ARMORY_TALENT_REATTAINMENT, getArmoryUpgradeBonus, getOrbletMarketBonus, getRoyalStatueBonus } from '@parsers/class-specific/royalGuardian';
import { tryToParse, createIndexedArray, createArrayOfArrays, gameFill } from '@utility/helpers';
import type { IdleonData, Account } from './types';
import { OPT } from '@parsers/accountOptions';
import { saveField } from '@parsers/saveField';

// The character Bags card leaves this inventory bag out
export const HIDDEN_INVENTORY_BAG = 'Inventory_Bag_I';

export const getCharacters = (idleonData: IdleonData, charsNames?: any) => {
  // Callers without a names list (the legacy profile format) fell back to a fixed nine slots,
  // silently dropping anyone past the ninth. Read the count off the save's own per-character keys
  // instead so it tracks the game adding slots, keeping the old list only when there are none to read.
  const slotsInSave = Object.keys(idleonData || {})
    .filter((key) => /^Lv0_\d+$/.test(key))
    .map((key) => Number(key.slice('Lv0_'.length)))
    .sort((a: number, b: number) => a - b);
  const chars = charsNames ?? (slotsInSave.length ? slotsInSave : [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  return chars?.map((charName: any, playerId: any) => {
    const characterDetails = Object.entries(idleonData)?.reduce((res: any, [key, details]: [string, any]) => {
      const reg = new RegExp(`_${playerId}$`);
      if (reg.test(key)) {
        let updatedDetails = tryToParse(details);
        let updatedKey = key;
        let arr: any[] = [];
        switch (true) {
          case key.includes('EquipOrder'): {
            updatedKey = `EquipmentOrder`;
            details = createArrayOfArrays(details);
            break;
          }
          case key.includes('EquipQTY'): {
            updatedKey = `EquipmentQuantity`;
            details = createArrayOfArrays(details);
            break;
          }
          case key.includes('AnvilPA_'): {
            updatedKey = `AnvilPA`;
            updatedDetails = createArrayOfArrays(details);
            break;
          }
          case key.includes('EMm0'): {
            updatedKey = `EquipmentMap`;
            arr = res?.[updatedKey];
            const det = createIndexedArray(updatedDetails);
            if (arr) {
              arr.splice(0, 0, det);
            }
            else {
              arr = [det];
            }
            break;
          }
          case key.includes('IMm_'): {
            updatedKey = `InventoryMap`;
            updatedDetails = tryToParse(details);
            break;
          }
          case key.includes('EMm1'): {
            updatedKey = `EquipmentMap`;
            arr = res?.[updatedKey];
            const det = createIndexedArray(updatedDetails);
            if (arr) {
              arr.splice(1, 0, det);
            }
            else {
              arr = [det];
            }
            break;
          }
          case key.includes('BuffsActive'): {
            updatedKey = `BuffsActive`;
            arr = createArrayOfArrays(updatedDetails);
            break;
          }
          case key.includes('ItemQTY'): {
            updatedKey = `ItemQuantity`;
            break;
          }
          case key.includes('PVStatList'): {
            updatedKey = `PersonalValuesMap`;
            updatedDetails = { ...(res?.[updatedKey] || {}), StatList: tryToParse(details) };
            break;
          }
          case key.includes('PVtStarSign'): {
            updatedKey = `PersonalValuesMap`;
            updatedDetails = { ...(res?.[updatedKey] || {}), StarSign: tryToParse(details) };
            break;
          }
          case key.includes('PVFishingToolkit'): {
            updatedKey = `PersonalValuesMap`;
            updatedDetails = { ...(res?.[updatedKey] || {}), FishingToolkit: tryToParse(details) };
            break;
          }
          case key.includes('ObolEqO0'): {
            updatedKey = `ObolEquippedOrder`;
            break;
          }
          case key.includes('ObolEqMAP'): {
            updatedKey = `ObolEquippedMap`;
            break;
          }
          case key.includes('SL_'): {
            updatedKey = `SkillLevels`;
            break;
          }
          case key.includes('SLpre_'): {
            updatedKey = `SkillPreset`;
            break;
          }
          case key.includes('SM_'): {
            updatedKey = `SkillLevelsMAX`;
            break;
          }
          case key.includes('KLA_'): {
            updatedKey = `KillsLeft2Advance`;
            break;
          }
          case key.includes('AtkCD_'): {
            updatedKey = `AttackCooldowns`;
            break;
          }
          case key.includes('POu_'): {
            updatedKey = `PostOfficeInfo`;
            break;
          }
          case key.includes('PTimeAway'): {
            updatedKey = `PlayerAwayTime`;
            updatedDetails = updatedDetails * 1e3;
            break;
          }
          default: {
            updatedKey = key?.split('_')?.[0];
            break;
          }
        }
        return { ...res, [updatedKey]: arr?.length ? arr : updatedDetails }
      }
      return { ...res };
    }, {} as any);
    return {
      name: charName,
      playerId,
      ...characterDetails
    }
  })
}

export const initializeCharacter = (char: any, charactersLevels: any, account: any, idleonData: any) => {
  const character: any = {};
  character.playerId = char.playerId;
  character.name = char.name;
  if (!char?.CharacterClass) return character;
  character.classIndex = char?.CharacterClass;
  character.class = classes?.[char?.CharacterClass];
  character.afkTime = calculateAfkTime(char?.PlayerAwayTime, account?.timeAway?.GlobalTime);
  character.afkTarget = monsters?.[char?.AFKtarget]?.Name;
  character.afkType = monsters?.[char?.AFKtarget]?.AFKtype;
  character.monsterFace = monsters?.[char?.AFKtarget]?.MonsterFace;
  character.targetMonster = char?.AFKtarget;
  const currentMapIndex = char?.CurrentMap;
  character.mapIndex = currentMapIndex;
  character.currentMap = mapNames?.[currentMapIndex];
  character.money = parseFloat(char?.Money);
  character.cooldowns = char?.[`AttackCooldowns`];
  const [bait, line] = char?.PersonalValuesMap?.FishingToolkit;
  character.fishingKit = {
    bait: fishingKits?.fishingBaits?.[bait],
    line: fishingKits?.fishingLines?.[line]
  }
  const statMap: Record<number, string> = { 0: 'strength', 1: 'agility', 2: 'wisdom', 3: 'luck', 4: 'level' };
  character.stats = char?.PersonalValuesMap?.StatList?.reduce((res: any, statValue: any, index: any) => {
    if (!statMap[index]) return res;
    return {
      ...res,
      [statMap[index]]: statValue
    }
  }, {});
  character.level = char?.[`Lv0`]?.[0] || 0;
  // A save can hold a character with no stats: level stays a number for every reader, and this says it's a stand-in
  character.hasData = char?.PersonalValuesMap?.StatList?.[4] !== undefined;
  // inventory bags used
  const rawInvBagsUsed = char?.[`InvBagsUsed`]
  const bags = Object.keys(rawInvBagsUsed);
  character.invBagsUsed = Object.entries(invBags).map(([bagName, details]) => {
    let bagNumber: any = bagName.match(/[0-9]+/g)?.[0];
    bagNumber = parseInt(bagNumber!) < 100 ? bagNumber - 1 : bagNumber;
    if (bags.includes(String(bagNumber))) {
      return { ...details, rawName: bagName, acquired: true };
    }
    return { ...details, rawName: bagName };
  });
  const carryCapacityObject = char?.[`MaxCarryCap`] || [];
  character.maxCarryCap = carryCapacityObject;
  character.carryCapBags = Object.keys(carryCapacityObject).sort(function (a, b) {
    return a.localeCompare(b);
  }).map((bagName) => {
    if (bagName === 'Quests' || bagName === 'fillerz' || bagName === 'Statues') return;
    const bag = (carryBags as Record<string, any>)?.[bagName]?.[carryCapacityObject[bagName]];
    return bag ? bag : {
      rawName: 'MaxCapBagNone',
      displayName: bagName,
      Class: bagName,
      capacity: carryCapacityObject[bagName],
      Type: 'CARRY'
    };
  }).filter((bag) => bag);
  character.statues = char?.StatueLevels;

  // equipment indices (0 = armor, 1 = tools, 2 = food)
  const equipmentMapping: Record<number, string> = { 0: 'armor', 1: 'tools', 2: 'food' };
  const equippableNames = char?.[
    `EquipmentOrder`
  ]?.reduce(
    (result: any, item: any, index: any) => ({
      ...result,
      [equipmentMapping?.[index]]: item
    }), {});
  const equipapbleAmount = char[`EquipmentQuantity`]?.reduce((result: any, item: any, index: any) => ({
    ...result,
    [equipmentMapping?.[index]]: item
  }), {});

  const equipmentStoneData = char[`EquipmentMap`]?.[0];
  character.equipment = createItemsWithUpgrades(equippableNames.armor, equipmentStoneData, character.name);
  const toolsStoneData = char[`EquipmentMap`]?.[1];
  character.tools = createItemsWithUpgrades(equippableNames.tools, toolsStoneData, character.name);
  character.food = Array.from(Object.values(equippableNames.food)).reduce((res: any, item: any, index: any) =>
    item
      ? [...res, {
        name: (items as Record<string, any>)?.[item]?.displayName,
        rawName: item,
        owner: character.name,
        amount: parseInt(equipapbleAmount.food[index] || equipapbleAmount.food[index]),
        ...((items as Record<string, any>)?.[item] || {})
      }] : res, [] as any[]);

  const inventoryArr = char[`InventoryOrder`];
  const inventoryQuantityArr = char[`ItemQuantity`];
  const inventoryMap = char[`InventoryMap`];
  character.inventory = getInventoryList(inventoryArr, inventoryQuantityArr, character.name, inventoryMap);
  character.inventorySlots = inventoryArr?.reduce((sum: any, itemName: any) => sum + (itemName !== 'LockedInvSpace' ? 1 : 0), 0);

  // star signs
  const starSignsObject = char?.PersonalValuesMap?.StarSign || '';
  character.starSigns = starSignsObject
    .split(',')
    .map((starSign: any) => {
      if (!starSign || starSign === '_') return null;
      return starSignByIndexMap?.[starSign];
    })
    .filter((item: any) => item);

  character.equippedBubbles = account?.equippedBubbles?.[char?.playerId];
  const levelsRaw = char?.[`Exp0`];
  const levelsReqRaw = char?.[`ExpReq0`];
  const skillsInfoObject = char?.[`Lv0`] || [];

  character.skillsInfo = skillsInfoObject.reduce(
    (res: any, level: any, index: any) =>
      index <= 20 && (skillIndexMap as Record<string, any>)[index] ? {
        ...res,
        [(skillIndexMap as Record<string, any>)[index]?.name]: {
          level: level !== -1 ? level : 0,
          exp: parseFloat(levelsRaw[index]),
          expReq: parseFloat(levelsReqRaw[index]),
          icon: (skillIndexMap as Record<string, any>)[index]?.icon,
          index
        }
      } : res, {});
  character.skillsInfoArray = Object.entries(character.skillsInfo || {}).reduce((result: any[], [skillName, skillData]: [string, any]) => (
    [...result, { ...(skillData as any), skillName }]), [] as any[]).sort((a: any, b: any) => a.index - b.index);

  const [, selectedTalentPreset, selectedCardPreset] = char?.PlayerStuff || [];
  character.selectedTalentPreset = selectedTalentPreset;
  const superTalentLeftToSpend = getSuperTalentLeftToSpend(character.level, character.playerId, selectedTalentPreset, account);
  character.superTalentLeftToSpend = superTalentLeftToSpend;
  const talentsObject = char?.[`SkillLevels`];
  const talentPresetObject = char?.[`SkillPreset`];
  const maxTalentsObject = char?.[`SkillLevelsMAX`];
  const {
    talents, flatTalents, starTalents, flatStarTalents
  } = createTalentPreset(character?.class, talentsObject, maxTalentsObject);
  if (talentPresetObject) {
    character.talentPreset = createTalentPreset(character?.class, talentPresetObject, maxTalentsObject);
  }
  const { maxBookLv } = getBookLvRange(account);
  character.maxBookLv = maxBookLv;
  character.talents = talents;
  character.flatTalents = flatTalents;
  character.starTalents = starTalents;
  character.flatStarTalents = flatStarTalents;

  const activeBuffs = char?.[`BuffsActive`];
  character.activeBuffs = getActiveBuffs(activeBuffs, [...(flatTalents || []), ...(flatStarTalents || [])]);

  character.activePrayers = char?.Prayers?.filter((prayer: any) => prayer !== -1).map((prayerId: any) => account?.prayers?.[prayerId])?.filter((p: any) => p);
  character.postOffice = getPlayerPostOffice(char?.PostOfficeInfo, account);
  character.selectedCardPreset = selectedCardPreset;
  character.cardPresets = char?.CardPreset?.map((cardPreset: any) => getEquippedCardsData(cardPreset, account));
  character.cards = getPlayerCards(char, account);

  const chipBoosts = getCardSlotChipBoosts(account, char?.playerId);
  const legendBonus = getLegendTalentBonus(account, 21);
  character.cards.equippedCards = character?.cards?.equippedCards?.map((card: any, index: any) => chipBoosts[index] > 1
    ? ({
      ...card,
      chipBoost: chipBoosts[index],
      legendBonus: 1 + legendBonus / 100
    })
    : ({
      ...card,
      legendBonus: 1 + legendBonus / 100
    }));
  const charObols = getObols(char, false);
  character.obols = {
    ...charObols,
    stats: mergeCharacterAndAccountObols(charObols, account.obols)
  };
  character.worship = getPlayerWorship(character, account, char?.PlayerStuff?.[0]);
  character.quests = getPlayerQuests(char?.QuestComplete);
  // crystalSpawnChance is computed later in index.js (after applyArtifactBonusOnSigil)
  // starSigns, cards, postOffice, talents, bubbles, jewels, labBonuses
  character.nonConsumeChance = getNonConsumeChance(character, account);
  // character.constructionSpeed = getPlayerConstructionSpeed(character, account);
  // character.constructionExpPerHour = getPlayerConstructionExpPerHour(character, account);
  const kills = char?.[`KillsLeft2Advance`];
  // What every door of every map still needs; character.kills only covers the first door
  character.doorsLeft = kills;
  character.kills = kills?.reduce((res: any, map: any, index: any) => [...res,
  parseFloat(mapPortals?.[index]?.[0]) - parseFloat(map?.[0])], []);
  const isMiningMap = skillsMaps.mining?.[currentMapIndex];
  const isFishingMap = skillsMaps.fishing?.[currentMapIndex];
  let current = 0, currentIcon;
  if (isMiningMap) {
    current = character.skillsInfo?.mining?.level;
    currentIcon = 'ClassIconsM';
  }
  else if (isFishingMap) {
    current = character.skillsInfo?.fishing?.level;
    currentIcon = 'ClassIcons45';
  }
  else {
    // The game draws the first door's kills left rounded up; progress is the requirement minus that
    current = parseFloat(mapPortals?.[currentMapIndex]?.[0]) - getPortalKillsLeftDisplay(parseFloat(kills?.[currentMapIndex]?.[0]));
    currentIcon = 'ClassIconsF';
  }
  character.nextPortal = {
    goal: mapPortals?.[currentMapIndex]?.[0] ?? 0,
    current,
    currentIcon
  };
  character.zow = getBarbarianZowChow(kills, [1e5]);
  character.chow = getBarbarianZowChow(kills, [1e6, 1e8]);
  character.wow = getBarbarianZowChow(kills, [1e9]);
  const linkedDeity = account?.divinity?.linkedDeities?.[character.playerId];
  character.linkedDeity = linkedDeity;
  if (linkedDeity !== -1) {
    character.deityMinorBonus = getMinorDivinityBonus(character, account);
  }
  if (checkCharClass(character?.class, CLASSES.Elemental_Sorcerer)) {
    const polytheism = char?.SkillLevels?.[505];
    const gIndex = polytheism % 10;
    const god = gods?.[gIndex];
    if (god && (god?.godIndex !== linkedDeity)) {
      character.secondLinkedDeityIndex = gIndex;
      character.secondDeityMinorBonus = getMinorDivinityBonus(character, account, gIndex);
    }
  }
  const divStyleIndex = account?.divinity?.linkedStyles?.[character?.playerId];
  const divPerHour = getDivStylePerHour(divStyleIndex);
  character.divStyle = { ...divStyles?.[divStyleIndex], index: divStyleIndex, divPerHour };

  // game: AllTalentLV caps the added levels handed to Royal Guardian talents (ids 225-239) at the
  // Talent Reattainment armory upgrade, so they get none of the account-wide bonus until it is
  // bought. The armory is parsed after the characters, so this reads 0 on the first pass and the
  // real value on the later ones.
  character.rgTalentAddedLevelsCap = getArmoryUpgradeBonus(account as any, ARMORY_TALENT_REATTAINMENT);

  // The family walk reads THE_FAMILY_GUY with every added level but the Elemental Sorcerer family
  // bonus, which is the one the walk is still building.
  const levelsWithoutFamily = getTalentAddedLevels(talents, selectedTalentPreset, 0, account, character);
  const familyGuy = applyTalentAddedLevels(talents, flatTalents, levelsWithoutFamily?.value, levelsWithoutFamily?.superTalentsInfo, selectedTalentPreset, character.rgTalentAddedLevelsCap)
    ?.find(({ name }: any) => name === 'THE_FAMILY_GUY');
  character.familyGuyWithoutFamily = familyGuy && (({ baseLevel, level, funcX, x1, x2 }: any) => ({ baseLevel, level, funcX, x1, x2 }))(familyGuy);
  character.familyBonuses = getFamilyBonusesSeenBy(charactersLevels, character.playerId, character.familyGuyWithoutFamily);
  const familyEffBonus = getCharacterFamilyBonus(character, CLASSES.Elemental_Sorcerer);
  const addedLevels = getTalentAddedLevels(talents, selectedTalentPreset, familyEffBonus, account, character);

  character.addedLevelsBreakdown = addedLevels?.breakdown;
  character.addedLevels = addedLevels?.value;
  character.superTalentsInfo = addedLevels?.superTalentsInfo;
  character.talents = applyTalentAddedLevels(talents, null, character.addedLevels, addedLevels?.superTalentsInfo, selectedTalentPreset, character.rgTalentAddedLevelsCap);
  character.flatTalents = applyTalentAddedLevels(talents, flatTalents, character.addedLevels, addedLevels?.superTalentsInfo, selectedTalentPreset, character.rgTalentAddedLevelsCap);
  if (talentPresetObject) {
    const otherPresetIndex = selectedTalentPreset === 0 ? 1 : 0;
    const presetAddedLevels = getTalentAddedLevels(character?.talentPreset?.talents, otherPresetIndex, familyEffBonus, account, character);
    character.talentPreset = {
      ...character.talentPreset,
      talents: applyTalentAddedLevels(character?.talentPreset?.talents, null, presetAddedLevels?.value, presetAddedLevels?.superTalentsInfo, otherPresetIndex, character.rgTalentAddedLevelsCap),
      flatTalents: applyTalentAddedLevels(character?.talentPreset?.talents, null, presetAddedLevels?.value, presetAddedLevels?.superTalentsInfo, otherPresetIndex, character.rgTalentAddedLevelsCap),
      addedLevels: presetAddedLevels?.value,
      addedLevelsBreakdown: presetAddedLevels?.breakdown
    }
  }

  character.activeBuffs = character.activeBuffs?.map(({ name }: any) => {
    return character.flatTalents?.find(({ name: tName }: any) => tName === name);
  });
  character.talentsLoadout = char?.AttackLoadout?.flat()?.filter((skill: any) => skill !== 'Null')?.map((skillIndex: any) =>
    character.flatTalents?.find(({ skillIndex: sIndex }: any) => skillIndex === sIndex)
    || character.flatStarTalents?.find(({ skillIndex: sIndex }: any) => skillIndex === sIndex))
  character.npcDialog = char?.NPCdialogue;
  character.questComplete = char?.QuestComplete;
  character.questCompleted = Object.entries(char?.QuestComplete || {})?.reduce((res, [key, value]) => res + (value === 1
    ? 1
    : 0), 0);
  character.printerSample = getPrinterSampleRate(character, account);
  character.anvil = getAnvil(char, character);
  character.talentPointsLeft = getTalentPointsLeft(character, account, talentsObject, skillsInfoObject);
  return character;
}

// game: _customBlock_TotalTalentPoints(_SpentPoints) - the points left to spend on each class tab, in
// the order of character.talents. Built from the character's own levels and bonuses, as the game does
// when that character is logged in. Talent 275 (Calm Basics extra points) sits in no TalentOrder slot,
// so nobody can learn it and its round(GetTalentNumber(1, 275)) term is always 0.
const getTalentPointsLeft = (character: any, account: any, skillLevels: any, rawLevels: any[]) => {
  const classIndex = character?.classIndex;
  const level = rawLevels?.[0] ?? 0;
  const skills = rawLevels?.slice(1, 10) ?? [];
  const levelPoints = skills.reduce((sum: number, skillLevel: any) => sum + (Number(skillLevel) || 0), -3);
  const halfLevelPoints = skills.reduce((sum: number, skillLevel: any) => sum + Math.floor((Number(skillLevel) || 0) / 2), 0);
  const fifthLevelPoints = skills.reduce((sum: number, skillLevel: any) => sum + Math.floor((Number(skillLevel) || 0) / 5), 0);
  const talent = (name: string, yBonus?: boolean) => getTalentBonus(character?.flatTalents, name, yBonus);
  const achievement = (index: number) => getAchievementStatus(account?.achievements, index);
  const stamp = (stat: string) => getStampsBonusByStat(account, stat, character);
  const flurbo = getDungeonFlurboStatBonus(account?.dungeons?.upgrades, 'Talent_Pts');
  const companion = getCompanionBonus(account, 20);
  const vault = (index: number) => getUpgradeVaultBonus(account?.upgradeVault?.upgrades, index);
  const vial = (stat: string) => getVialsBonusByStat(account?.alchemy?.vials, stat);
  const shiny = (tab: number) => getShinyBonus(account?.breeding?.pets, `Tab_${tab}_Talent_Pts`);
  const tasks = account?.tasks?.[2];
  const grimoire = (index: number) => getGrimoireBonus(account?.grimoire?.upgrades, index);
  // Class bubbles by class id range: Beginner line and archers read the archer bubble
  const mainStat = mainStatMap?.[character?.class];
  const classBubble = classIndex < 7
    ? getBubbleBonus(account, 'FAST_BOI_TALENT', false, mainStat === 'agility')
    : classIndex < 19
      ? getBubbleBonus(account, 'BUFF_BOI_TALENT', false, mainStat === 'strength')
      : classIndex < 31
        ? getBubbleBonus(account, 'FAST_BOI_TALENT', false, mainStat === 'agility')
        : getBubbleBonus(account, 'SMART_BOI_TALENT', false, mainStat === 'wisdom');
  const tabBonus = (tab: number) => (Number(account?.talentPoints?.[tab]) || 0) + (tab < 4 ? classBubble : 0);
  let fifthTabBonus = tabBonus(4);
  if (classIndex === 14) fifthTabBonus += grimoire(32);
  if (classIndex === 29) fifthTabBonus += getCompassBonus(account, 56) + getCompassBonus(account, 67);
  if (classIndex === 40) fifthTabBonus += getTesseractBonus(account, 33);

  const pointsLeft = [
    3 * (level - 1) + levelPoints + tabBonus(0) + vial('Tab1Pts') + getStarSignBonus(character, account, 'Talent_Points')
    + stamp('Talent1') + 5 * achievement(54) + flurbo + (getArcadeBonus(account?.arcade?.shop, 16)?.bonus ?? 0)
    + 6 * achievement(216) + shiny(1) + vault(1) + companion + (Number(account?.accountOptions?.[OPT.dartsTalentPoints]) || 0),
    3 * (level - 6) + halfLevelPoints + tabBonus(1) + vial('Tab2Pts') + talent('BACK_TO_BASICS') + talent('PREVIOUS_POINTS')
    + talent('EARLIER_EDUCATION') + stamp('Talent2') + talent('JMAN_WAS_BETTER') + 2 * achievement(76) + 3 * achievement(78)
    + flurbo + 8 * achievement(230) + shiny(2) + vault(6) + companion,
    3 * (level - 29) + halfLevelPoints + tabBonus(2) + vial('Tab3Pts') + stamp('Talent3') + 5 * achievement(166)
    + 10 * achievement(170) + flurbo + 8 * achievement(219) + shiny(3) + vault(40) + companion,
    classIndex === 4
      ? 1 + companion + talent('ONE_STEP_AHEAD') + talent('VOID_TRIAL_RERUN', true) * (Number(account?.accountOptions?.[OPT.voidSpeedrunBestPortals]) || 0)
      : 3 * Math.min(level - 89, 100) + Math.max(0, 2 * (level - 189)) + fifthLevelPoints + tabBonus(3) + stamp('Talent4')
      + flurbo + Math.floor((Number(rawLevels?.[14]) || 0) / 2) + vial('Tab4Pts') + 3 * (Number(tasks?.[4]?.[0]) || 0)
      + 10 * achievement(292) + 10 * achievement(295) + 10 * achievement(239) + 15 * achievement(240)
      + 12 * achievement(241) + shiny(4) + companion,
    classIndex === 12 || classIndex === 16
      ? 1 + getOrbletMarketBonus(account, 2) + getSpelunkingBonus(account, 62)
      + 50 * (account?.spelunking?.loreBosses?.[9]?.defeated ? 1 : 0) + 5 * (Number(tasks?.[5]?.[0]) || 0)
      + grimoire(45) + getCompassBonus(account, 46) + companion + getArmoryUpgradeBonus(account, 46)
      + getArmoryUpgradeBonus(account, 47) + getArmoryUpgradeBonus(account, 48) + getArmoryUpgradeBonus(account, 49)
      + getJellyBonus(account, 6) + getJellyBonus(account, 59)
      : 3 * (level - 249) + fifthLevelPoints + fifthTabBonus + stamp('Talent5') + flurbo + 5 * (Number(tasks?.[5]?.[0]) || 0)
      + grimoire(45) + getCompassBonus(account, 46) + companion
  ];
  // The first three tabs can go negative; the last two are floored at 0 with the spent points included
  return Object.values(character?.talents || {}).map(({ orderedTalents }: any, tab: number) => {
    const spent = Math.max(0, orderedTalents?.reduce((sum: number, { skillIndex }: any) =>
      sum + (Number(skillLevels?.[skillIndex]) || 0), 0) ?? 0);
    const left = (pointsLeft[tab] ?? 0) - spent;
    return Math.floor(tab >= 3 ? Math.max(0, left) : left);
  });
}

export const getSkillExpMulti = (skillName: string, character: any, characters: any[], account: any, playerInfo?: any) => {
  const parts = getSkillExpMultiParts(skillName, character, characters, account, playerInfo);
  if (!parts) return parts;
  const { value, tree, formattedValue = notateNumber(value, 'MultiplierInfo'), options } = parts;
  const statName = `${skillName.charAt(0).toUpperCase()}${skillName.slice(1)} EXP multi`;
  return {
    value,
    formattedValue,
    breakdown: createBreakdown(statName, `${formattedValue}x`, tree, { label: 'EXP multi', ...options })
  };
}

// The skills whose game formula wraps the multi in max(0.1, ...)
const SKILL_EXP_FLOOR: BreakdownOptions = { min: 0.1 };

export const SAILING_EXP_CAP_NOTE = 'The game caps this whole multi at x1 when trips grant sailing EXP';

// NinjaUpg indices of the two sneaking EXP multipliers
const RESPECTFUL_MINDED_UPGRADE = 2;
const ADMIRING_THE_ART_UPGRADE = 19;

// The ore cards that multiply mining EXP, with the share each card level adds
const MINING_EXP_ORE_CARDS: [string, number][] = [['Ore2', 0.8], ['Ore5', 1.5], ['Ore8', 2.5], ['Ore10', 3], ['Ore12', 5]];
const MINING_EXP_ARCADE = 74;

const getMiningExpExpansionGroup = (character: any, account: any) => {
  const { value: gear } = getStatsFromGear(character, 109, account);
  return productGroup('Mining expansion', [
    multiplier('Gear (Mining EXP multi)', 1 + gear / 100),
    multiplier('Resource fund', 1 + getResourceFundBonus(account, FUND_TAB.mining, FUND_MINING.expPct) / 100),
    ...MINING_EXP_ORE_CARDS.map(([rawName, perLevel]) =>
      multiplier(sourceName('Card', (items as any)?.[rawName]?.displayName), 1 + perLevel * getCardLevel(account?.cards, rawName))),
    multiplier('Arcade', 1 + (getArcadeBonus(account?.arcade?.shop, MINING_EXP_ARCADE)?.bonus ?? 0) / 100),
    productGroup('Ore munchers', [0, 2, 4].map((muncher) =>
      multiplier(sourceName('Ore muncher', (oreMunchers as any)?.[muncher]?.[0]?.name), getOreMuncherMulti(account, muncher, 0)))),
    multiplier('Daily gifts', 1 + getDailyGiftBonus(account, 0, GIFT_BONUS.miningExp) / 100)
  ]);
};

const getSkillExpMultiParts = (skillName: string, character: any, characters: any[], account: any, playerInfo?: any): {
  value: number,
  formattedValue?: string,
  tree: BreakdownNode[],
  options?: BreakdownOptions
} | undefined => {
  const mainStat = mainStatMap?.[character?.class];
  // Ninja("xp") runs for every ninja on the logged-in client: its getbonus2 and star sign lookups read that
  // character, not the one being viewed. Breeding, sailing, gaming, farming and summoning EXP also go to
  // every character at the logged-in one's multi, but each character here shows its own, as the in-game skill
  // tab does while it is played. For the rate being earned now, pass the logged-in character.
  const loggedInCharacter = getBestActiveCharacter(characters) ?? character;
  const allSkillExp = getAllSkillsExp(character, characters, account);
  const happyDudeTalentBonus = getTalentBonus(character?.flatTalents, 'HAPPY_DUDE');
  const fishingLv = character?.skillsInfo?.fishing?.level;
  const miningLv = character?.skillsInfo?.mining?.level;
  if (skillName === 'mining') {
    const bubbleBonus = getBubbleBonus(account, 'REELY_SMART', false, mainStat === 'strength');
    let base;
    if (fishingLv > miningLv) {
      base = 2 * bubbleBonus;
    }
    else {
      base = bubbleBonus;
    }

    const talentBonus = getTalentBonus(character?.flatTalents, 'TEMPESTUOUS_EMOTIONS');
    const stampBonus = getStampsBonusByEffect(account, 'Mining_Exp_Gain');
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.mining?.rank, 0);
    const cardBonus = getSkillCardBonus(character, account, 'mining', 'Mining_EXP');
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Mining_EXP_gain')?.bonus;
    const achievementBonus = getAchievementStatus(account?.achievements, 27);
    const { value: equipBonus, newBreakdown: equipBonusBreakdown } = getStatsFromGear(character, 55, account);
    const voteBonus = getVoteBonus(account, 7);
    const leftHandTalentBonus = getMaestroHand(character, 'mining', characters, account, 'LEFT_HAND_OF_LEARNING');
    // game: SkillStats("AllSkillxpMULTI") * (...)
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);
    const miningExpansion = getMiningExpExpansionGroup(character, account);
    // game: "MiningEXPmulti"
    const value = Math.max(
      0.1,
      allSkillExpMulti * evaluateBreakdownNode(miningExpansion) * (1 +
      (
        talentBonus +
        stampBonus +
        cardBonus +
        base +
        happyDudeTalentBonus +
        arcadeBonus +
        achievementBonus +
        equipBonus +
        25 * masteryBonus +
        voteBonus
      ) /
      100 +
      (
        allSkillExp?.value +
        leftHandTalentBonus
      ) /
      100)
    )
    return {
      value: value,
      tree: [
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, character),
          miningExpansion
        ]),
        additiveGroup(NUMBERED_GROUP, [
          allSkillExp?.breakdown,
          percent('Talent', (talentBonus + happyDudeTalentBonus)),
          getStampNode(account, { effect: 'Mining_Exp_Gain' }, stampBonus),
          percent('Cards', cardBonus),
          percent(bubbleLineName('REELY_SMART'), base),
          percent('Arcade', arcadeBonus),
          percent('Achievement', achievementBonus),
          percent('Skill Mastery', 25 * masteryBonus),
          percent('Vote', voteBonus),
          percent('Left Hand', leftHandTalentBonus),
          gearGroup(equipBonusBreakdown)
        ])
      ]
    };
  }
  else if (skillName === 'chopping') {
    const talentBonus = getTalentBonus(character?.flatTalents, 'INNER_PEACE');
    const stampBonus = getStampsBonusByEffect(account, 'Choppin_Exp_Gain');
    const bubbleBonus = getBubbleBonus(account, 'NOODUBBLE', false, mainStat === 'wisdom');
    const cardBonus = getSkillCardBonus(character, account, 'chopping', 'Choppin_EXP');
    const leftHandTalentBonus = getMaestroHand(character, 'chopping', characters, account, 'LEFT_HAND_OF_LEARNING');
    const achievementBonus = getAchievementStatus(account?.achievements, 4);
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.chopping?.rank, 0);
    const voteBonus = getVoteBonus(account, 9);


    // game: SkillStats("AllSkillxpMULTI") * (...)
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);
    const value = allSkillExpMulti * (1 + (talentBonus
      + (stampBonus
        + (bubbleBonus
          + (cardBonus
            + happyDudeTalentBonus
            + (achievementBonus
              + (25 * masteryBonus
                + voteBonus)))))) / 100 + (allSkillExp?.value + leftHandTalentBonus) / 100);
    return {
      value,
      tree: [
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, character)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          allSkillExp?.breakdown,
          percent('Talent', (talentBonus + happyDudeTalentBonus)),
          getStampNode(account, { effect: 'Choppin_Exp_Gain' }, stampBonus),
          percent('Cards', cardBonus),
          percent(bubbleLineName('NOODUBBLE'), bubbleBonus),
          percent('Achievement', achievementBonus),
          percent('Skill Mastery', 25 * masteryBonus),
          percent('Vote', voteBonus),
          percent('Left Hand', leftHandTalentBonus)
        ])
      ]
    }
  }
  else if (skillName === 'smithing') {
    const talentBonus = getTalentBonus(character?.flatTalents, 'FOCUSED_SOUL');
    const cardBonus = getCardBonusByEffect(account?.cards, 'Smithing_EXP_(Passive)');
    const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Blacksmith_Box', 0);
    const stampBonus = getStampsBonusByEffect(account, 'SmithExp', character);
    const skillMasteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.smithing?.rank, 0);
    const leftHandTalentBonus = getMaestroHand(character, 'smithing', characters, account, 'LEFT_HAND_OF_LEARNING');

    const value = Math.max(0.1, (1 +
      (talentBonus
        + (stampBonus
          + (happyDudeTalentBonus
            + 25 * skillMasteryBonus))) / 100)
      * (1 + cardBonus / 100) *
      (1 + postOfficeBonus / 100)
      + (allSkillExp?.value + leftHandTalentBonus) / 100);

    return {
      value,
      tree: [
        productGroup(NUMBERED_GROUP, [
          additiveGroup(NUMBERED_GROUP, [
            percent('Talent', (talentBonus + happyDudeTalentBonus)),
            percent('Stamps', stampBonus),
            percent('Skill Mastery', 25 * skillMasteryBonus)
          ]),
          productGroup(NUMBERED_GROUP, [
            multiplier('Cards', 1 + cardBonus / 100),
            multiplier('Post office', 1 + postOfficeBonus / 100)
          ])
        ]),
        sumGroup(NUMBERED_GROUP, [
          allSkillExp?.breakdown,
          percent('Left Hand', leftHandTalentBonus)
        ])
      ],
      options: { ...SKILL_EXP_FLOOR, combine: 'additive' }
    }
  }
  else if (skillName === 'fishing') {
    const bubbleBonus = getBubbleBonus(account, 'REELY_SMART', false, mainStat === 'strength');
    let base;
    if (miningLv > fishingLv) {
      base = 2 * bubbleBonus;
    }
    else {
      base = bubbleBonus;
    }

    const talentBonus = getTalentBonus(character?.flatTalents, 'ALL_FISH_DIET');
    const talentBonus2 = getTalentBonus(character?.flatTalents, 'TEMPESTUOUS_EMOTIONS');
    const stampBonus = getStampsBonusByEffect(account, 'Fishing_Exp_Gain');
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Fishing_EXP_gain')?.bonus;
    const achievementBonus = getAchievementStatus(account?.achievements, 117);
    const { value: equipBonus, newBreakdown: equipBonusBreakdown } = getStatsFromGear(character, 49, account);
    const bribeBonus = getBribeBonus(account?.bribes, 'Fishermaster');
    const kangarooBonus = getKangarooBonus(account?.kangaroo?.bonuses, 'Fishing XP');
    const voteBonus = getVoteBonus(account, 8);
    const upgradeVaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 30);
    const leftHandTalentBonus = getMaestroHand(character, 'fishing', characters, account, 'LEFT_HAND_OF_LEARNING');
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.fishing?.rank, 0);
    const cardBonus = getSkillCardBonus(character, account, 'fishing', 'Fishing_EXP');
    const fishingKit = character?.fishingKit?.bait?.exp + character?.fishingKit?.line?.exp;
    // game: SkillStats("AllSkillxpMULTI") * (...)
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);
    const value = Math.max(
      0.1,
      allSkillExpMulti * (1 +
      (
        fishingKit +
        talentBonus +
        talentBonus2 +
        base +
        cardBonus +
        stampBonus +
        happyDudeTalentBonus +
        arcadeBonus +
        achievementBonus +
        equipBonus +
        25 * masteryBonus +
        25 * bribeBonus +
        kangarooBonus +
        voteBonus +
        upgradeVaultBonus
      ) /
      100 +
      (
        allSkillExp?.value +
        leftHandTalentBonus
      ) /
      100)
    )
    return {
      value,
      tree: [
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, character)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          allSkillExp?.breakdown,
          percent('Fishing kit', fishingKit),
          percent('Talent', (talentBonus + talentBonus2 + happyDudeTalentBonus)),
          getStampNode(account, { effect: 'Fishing_Exp_Gain' }, stampBonus),
          percent('Cards', cardBonus),
          percent(bubbleLineName('REELY_SMART'), base),
          percent('Arcade', arcadeBonus),
          percent('Achievement', achievementBonus),
          percent('Skill Mastery', 25 * masteryBonus),
          percent('Bribe', 25 * bribeBonus),
          percent('Kangaroo', kangarooBonus),
          percent('Vote', voteBonus),
          percent('Vault', upgradeVaultBonus),
          percent('Left Hand', leftHandTalentBonus),
          gearGroup(equipBonusBreakdown)
        ])
      ]
    };
  }
  else if (skillName === 'alchemy') {
    const stampBonus = getStampsBonusByEffect(account, 'Alchemy_Exp_Gain');
    const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Potion_Package', 1);
    const statueBonus = getStatueBonus(account, 12, character?.flatTalents);
    const talentBonus = getTalentBonus(character?.flatTalents, 'BUBBLE_BREAKTHROUGH');
    const talentBonus2 = getTalentBonus(character?.flatTalents, 'SHARING_SOME_SMARTS');
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.alchemy?.rank, 0);
    const bubbleBonus = getBubbleBonus(account, 'NOODUBBLE', false, mainStat === 'wisdom');
    const activeBubbleBonus = getActiveBubbleBonus(character?.equippedBubbles, 'COOKIN_ROADKILL', account);
    const upgradeVaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 28);

    const value = 1 + allSkillExp?.value / 100
      + (account?.alchemy?.p2w?.player?.extraExp
        + (stampBonus
          + (happyDudeTalentBonus
            + (postOfficeBonus
              + statueBonus)))
        + (talentBonus
          + (talentBonus2
            + 25 * masteryBonus))
        + (bubbleBonus
          + (activeBubbleBonus
            + upgradeVaultBonus))) / 100;

    return {
      value,
      tree: [
        allSkillExp?.breakdown,
        percent('Talent', (talentBonus + talentBonus2 + happyDudeTalentBonus)),
        percent('P2W Extra Exp', (account?.alchemy?.p2w?.player?.extraExp ?? 0)),
        getStampNode(account, { effect: 'Alchemy_Exp_Gain' }, stampBonus),
        percent('Post Office', postOfficeBonus),
        percent('Statue', statueBonus),
        percent(bubbleLineName('NOODUBBLE'), bubbleBonus),
        percent(bubbleLineName('COOKIN_ROADKILL'), activeBubbleBonus),
        percent('Vault', upgradeVaultBonus),
        percent('Skill mastery', 25 * masteryBonus)
      ],
      options: { combine: 'additive' }
    }
  }
  else if (skillName === 'catching') {
    const talentBonus = getTalentBonus(character?.flatTalents, 'FOCUSED_SOUL');
    const talentBonus2 = getTalentBonus(character?.flatTalents, 'BUG_ENTHUSIAST');
    const stampBonus = getStampsBonusByEffect(account, 'Catching_Exp_Gain');
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Catching_EXP_gain')?.bonus;
    const achievementBonus = getAchievementStatus(account?.achievements, 107);
    const voteBonus = getVoteBonus(account, 10);
    const upgradeVaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 29);
    const leftHandTalentBonus = getMaestroHand(character, 'catching', characters, account, 'LEFT_HAND_OF_LEARNING');
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.catching?.rank, 0);
    const cardBonus = getSkillCardBonus(character, account, 'catching', 'Catching_EXP');

    // game: SkillStats("AllSkillxpMULTI") * (...)
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);
    const value = Math.max(
      0.1,
      allSkillExpMulti * (1 +
      (
        talentBonus +
        talentBonus2 +
        cardBonus +
        stampBonus +
        happyDudeTalentBonus +
        arcadeBonus +
        achievementBonus +
        25 * masteryBonus +
        voteBonus +
        upgradeVaultBonus
      ) /
      100 +
      (
        allSkillExp?.value +
        leftHandTalentBonus
      ) /
      100)
    );

    return {
      value,
      tree: [
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, character)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          allSkillExp?.breakdown,
          percent('Talent', (talentBonus + talentBonus2 + happyDudeTalentBonus)),
          getStampNode(account, { effect: 'Catching_Exp_Gain' }, stampBonus),
          percent('Cards', cardBonus),
          percent('Arcade', arcadeBonus),
          percent('Achievement', achievementBonus),
          percent('Skill Mastery', 25 * masteryBonus),
          percent('Vote', voteBonus),
          percent('Vault', upgradeVaultBonus),
          percent('Left Hand', leftHandTalentBonus)
        ])
      ]
    };
  }
  else if (skillName === 'trapping') {
    const talentBonus = getTalentBonus(character?.flatTalents, 'SHROOM_BAIT');
    const talentBonus2 = getTalentBonus(character?.flatTalents, 'FOCUSED_SOUL');
    const stampBonus = getStampsBonusByEffect(account, 'Trapping_Exp_Gain');
    const cardBonus = getSkillCardBonus(character, account, 'trapping', 'Trapping_EXP');
    const leftHandTalentBonus = getMaestroHand(character, 'trapping', characters, account, 'LEFT_HAND_OF_LEARNING');
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.trapping?.rank, 0);
    const voteBonus = getVoteBonus(account, 30);
    const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Trapping_Lockbox', 1);
    const trappingBonus = getTrappingStuff('TrapMGbonus', 0, account)
    const trappingBonus2 = getTrappingStuff('TrapMGbonus', 3, account)
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Trapping_EXP')?.bonus;

    // game: SkillStats("AllSkillxpMULTI") * (...)
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);
    const value = Math.max(0.1, allSkillExpMulti * (1 + (talentBonus
      + (stampBonus +
        (talentBonus2 +
          (cardBonus
            + (happyDudeTalentBonus +
              (postOfficeBonus
                + (trappingBonus +
                  (trappingBonus2 +
                    (arcadeBonus +
                      (25 * masteryBonus
                        + voteBonus)))))))))) / 100
      + (allSkillExp?.value
        + leftHandTalentBonus) / 100));

    return {
      value,
      tree: [
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, character)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          allSkillExp?.breakdown,
          percent('Talent', (talentBonus + talentBonus2 + happyDudeTalentBonus)),
          getStampNode(account, { effect: 'Trapping_Exp_Gain' }, stampBonus),
          percent('Cards', cardBonus),
          percent('Post office', postOfficeBonus),
          percent('Trapping', (trappingBonus + trappingBonus2)),
          percent('Skill Mastery', 25 * masteryBonus),
          percent('Arcade', arcadeBonus),
          percent('Vote', voteBonus),
          percent('Left Hand', leftHandTalentBonus)
        ])
      ],
      options: SKILL_EXP_FLOOR
    }
  }
  else if (skillName === 'construction') {
    return getConstructionExpMulti(character, account, isActiveCharacter(character, characters));
  }
  else if (skillName === 'worship') {
    const talentBonus = getTalentBonus(character?.flatTalents, 'BLESS_UP');
    const talentBonus2 = getTalentBonus(character?.flatTalents, 'INNER_PEACE');
    const starSignBonus = getStarSignBonus(character, account, 'Worship_EXP');
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.worship?.rank, 0);
    const voteBonus = getVoteBonus(account, 30);
    const leftHandTalentBonus = getMaestroHand(character, 'worship', characters, account, 'LEFT_HAND_OF_LEARNING');

    // game: SkillStats("AllSkillxpMULTI") * (...)
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);
    const value = Math.max(0.1, allSkillExpMulti * (1 + (character?.skillsInfo?.worship?.level / 3
      + (talentBonus
        + (talentBonus2
          + (happyDudeTalentBonus
            + (starSignBonus +
              (25 * masteryBonus +
                voteBonus)))))) / 100
      + (allSkillExp?.value +
        leftHandTalentBonus) / 100));

    return {
      value,
      tree: [
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, character)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          allSkillExp?.breakdown,
          percent('Skill level', (character?.skillsInfo?.worship?.level / 3)),
          percent('Talent', (talentBonus + talentBonus2 + happyDudeTalentBonus)),
          percent('Star sign', starSignBonus),
          percent('Skill Mastery', 25 * masteryBonus),
          percent('Vote', voteBonus),
          percent('Left Hand', leftHandTalentBonus)
        ])
      ],
      options: SKILL_EXP_FLOOR
    }
  }
  else if (skillName === 'cooking') {
    const cookingEff = getCookingEff(character, characters, account, playerInfo);
    const upgradeVaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 60);
    const mealBonus = getMealsBonusByEffectOrStat(account, null, 'CookExp');
    const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Chefs_Essentials', 1);
    const talentBonus = getTalentBonus(character?.flatTalents, 'APOCALYPSE_CHOW');
    const chows = getApocalypseCount(character, 'chow');
    // game: CardBonusREAL(85) - equipped cards only, rift mastery never makes cooking cards passive
    const cardBonus = getCardBonusByEffect(character?.cards?.equippedCards, cardBonuses[85]);
    const talentBonus2 = getTalentBonus(character?.flatTalents, 'TEMPESTUOUS_EMOTIONS');
    const statueBonus = getStatueBonus(account, 20, character?.flatTalents);
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.cooking?.rank, 0);
    const voteBonus = getVoteBonus(account, 13);
    const cookingDef = monsters?.Cooking?.Defence;
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);

    const prowessExponent = 0.25 + getCookingProwess(character, account);
    const efficiencyTerm = Math.min(Math.pow(cookingEff / (10 * cookingDef), prowessExponent), 1);

    // game: SkillStats("CookingEXPmulti")
    const value = Math.max(0.1, allSkillExpMulti * (1 + upgradeVaultBonus / 100)
      * (efficiencyTerm
        // The game adds CalcTalentMAP[42][9] here for Left Hand of Learning, a slot its 9-entry table
        // never fills, so cooking gets none.
        + (allSkillExp?.value +
          (mealBonus +
            (postOfficeBonus +
              (cardBonus +
                ((talentBonus * chows)
                  + (talentBonus2
                    + (statueBonus
                      + (25 * masteryBonus
                        + voteBonus)))))))) / 100));

    return {
      value,
      tree: [
        listGroup('Cooking stats', [
          flat('Cooking efficiency', cookingEff),
          flat('Prowess exponent', prowessExponent)
        ]),
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, character),
          multiplier('Upgrade vault', 1 + upgradeVaultBonus / 100)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          multiplier('Efficiency term (max 1)', efficiencyTerm),
          allSkillExp?.breakdown,
          percent('Meal', mealBonus),
          percent('Post office', postOfficeBonus),
          percent('Card', cardBonus),
          percent('Talent', talentBonus * chows + talentBonus2),
          percent('Statue', statueBonus),
          percent('Skill mastery', 25 * masteryBonus),
          percent('Vote', voteBonus)
        ])
      ],
      options: SKILL_EXP_FLOOR
    }
  }
  else if (skillName === 'breeding') {
    const talentBonus = getHighestTalentAcrossCharacters(characters, 'SHINING_BEACON_OF_EGG', character);
    const sapphireRhombol = getJewelBonus(account?.lab?.jewels, 5)
    const mealBonus = getMealsBonusByEffectOrStat(account, null, 'BrExp');
    const cardBonus = getCardBonusByEffect(account?.cards, 'Breeding_EXP_(Passive)')
    const stampBonus = getStampsBonusByEffect(account, 'Breeding_EXP_Gain');
    const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, 'BreedXP');
    const statueBonus = getStatueBonus(account, 21, character?.flatTalents);
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.breeding?.rank, 0);
    const voteBonus = getVoteBonus(account, 16);
    const upgradeVaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 59);


    // game: SkillStats("AllSkillxpMULTI") * (...)
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);
    const value = Math.max(0.1, allSkillExpMulti * (1 + (talentBonus
      + sapphireRhombol
      + (mealBonus
        + (2 * account?.breeding?.petUpgrades?.[0]?.level
          + (Math.min(cardBonus, 50)
            + (stampBonus
              + (vialBonus
                + (statueBonus +
                  (25 * masteryBonus
                    + (voteBonus
                      + upgradeVaultBonus))))))))) / 100));

    return {
      value,
      tree: [
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, character)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Talent', talentBonus),
          percent('Jewel', sapphireRhombol),
          percent('Meal', mealBonus),
          percent('Pet upgrade', 2 * account?.breeding?.petUpgrades?.[0]?.level),
          percent('Card (max 50%)', Math.min(cardBonus, 50)),
          getStampNode(account, { effect: 'Breeding_EXP_Gain' }, stampBonus),
          percent('Vial', vialBonus),
          percent('Statue', statueBonus),
          percent('Skill mastery', 25 * masteryBonus),
          percent('Vote', voteBonus),
          percent('Vault', upgradeVaultBonus)
        ])
      ],
      options: SKILL_EXP_FLOOR
    }
  }
  else if (skillName === 'laboratory') {
    const labEfficiency = getLabEfficiency(character, characters, account, playerInfo);
    const labDefence = monsters?.Laboratory?.Defence;
    const prowess = allProwess(character, account);
    const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Science_Spare_Parts', 1);
    const companionBonus = isCompanionBonusActive(account, 16) ? account?.companions?.list?.at(16)?.bonus : 0;
    const cardBonus = getCardBonusByEffect(character?.cards?.equippedCards, cardBonuses[79]);
    const chipBonus = getPlayerLabChipBonus(character, account, 5);
    const bubonicGreen = getBubonicGreenTube(character, characters, account);
    const talentBonus = getTalentBonus(character?.flatTalents, 'UPLOAD_SQUARED');
    const jewelBonus = getJewelBonus(account?.lab?.jewels, 2);
    const mealBonus = getMealsBonusByEffectOrStat(account, null, 'Lexp');
    const stampBonus = getStampsBonusByEffect(account, 'Lab_Exp_Gain');
    const vialBonus = getVialsBonusByEffect(account?.alchemy?.vials, null, 'LabXP');
    const bubbleBonus = getActiveBubbleBonus(character?.equippedBubbles, 'MATRIX_EVOLVED', account);
    const { value: equipBonus, newBreakdown: equipBonusBreakdown } = getStatsFromGear(character, 65, account);
    const sigilBonus = getSigilBonus(account?.alchemy?.p2w?.sigils, 'LAB_TESSTUBE');
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.laboratory?.rank, 0);
    const starSignBonus = getStarSignBonus(character, account, 'Lab_EXP_Gain');
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Lab_EXP_gain')?.bonus
    const voteBonus = getVoteBonus(account, 31);
    const lampBonus = getLampBonus({ holesObject: account?.hole?.holesObject, t: 0, i: 2, account });
    const vaultUpgradeBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 55);
    const armorSetBonus = getArmorSetBonus(account, 'MAGMA_SET');
    const soupedPlayerBonus = account?.lab?.playersCords?.find(({ playerId }: any) => character?.playerId === playerId)?.soupedUp
      ? 30
      : 0;
    const talentBonus2 = getTalentBonus(character?.flatTalents, 'INNER_PEACE');
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);
    const legendBonus = getLegendTalentBonus(account, 15);
    const sushiBonus = getSushiBonus(account, 43);
    const paletteBonus = getPaletteBonus(account, 27) ?? 0;

    // game: SkillStats("LaboratoryEXPmulti"). Below 1 the efficiency term drops the prowess; from 1 up it is
    // floored, and only that branch counts Inner Peace.
    const efficiencyPower = Math.pow(labEfficiency / (10 * labDefence), 0.25 + prowess);
    const belowOne = efficiencyPower < 1;
    const efficiencyTerm = belowOne
      ? Math.pow(labEfficiency / (10 * labDefence), 0.25)
      : Math.floor(Math.max(efficiencyPower, 1));
    const additive = postOfficeBonus + cardBonus + chipBonus + bubonicGreen + talentBonus + (belowOne ? 0 : talentBonus2)
      + jewelBonus + mealBonus + stampBonus + vialBonus + bubbleBonus
      + Math.min(100, 4 * soupedPlayerBonus) + equipBonus + sigilBonus + 25 * masteryBonus
      + starSignBonus + arcadeBonus + voteBonus + lampBonus
      + vaultUpgradeBonus + armorSetBonus + paletteBonus;
    const value = Math.max(0.1, efficiencyTerm
      * allSkillExpMulti
      * (1 + companionBonus)
      * (1 + legendBonus / 100)
      * (1 + sushiBonus / 100)
      * (1 + additive / 100));

    return {
      value,
      tree: [
        listGroup('Lab stats', [
          flat('Lab efficiency', labEfficiency),
          flat('Prowess exponent', belowOne ? 0.25 : 0.25 + prowess)
        ]),
        multiplier('Efficiency term', efficiencyTerm),
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, character),
          multiplier(companionLineName(16), 1 + companionBonus),
          multiplier('Legend talent', 1 + legendBonus / 100),
          multiplier('Sushi', 1 + sushiBonus / 100)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Post Office', postOfficeBonus),
          percent('Card', cardBonus),
          percent('Chip', chipBonus),
          percent('Bubonic Green', bubonicGreen),
          percent('Talent', (talentBonus + (belowOne ? 0 : talentBonus2))),
          percent('Jewel', jewelBonus),
          percent('Meal', mealBonus),
          getStampNode(account, { effect: 'Lab_Exp_Gain' }, stampBonus),
          percent('Vial', vialBonus),
          percent(bubbleLineName('MATRIX_EVOLVED'), bubbleBonus),
          percent('Souped Player', Math.min(100, 4 * soupedPlayerBonus)),
          percent('Sigil', sigilBonus),
          percent('Skill mastery', 25 * masteryBonus),
          percent('Star Sign', starSignBonus),
          percent('Arcade', arcadeBonus),
          percent('Vote', voteBonus),
          percent('Lamp', lampBonus),
          percent('Vault Upgrade', vaultUpgradeBonus),
          percent('Armor Set', armorSetBonus),
          percent('Palette', paletteBonus),
          gearGroup(equipBonusBreakdown)
        ])
      ],
      options: SKILL_EXP_FLOOR
    }
  }
  else if (skillName === 'sailing') {
    const talentBonus = getHighestTalentAcrossCharacters(characters, 'EXPERTLY_SAILED', character);
    const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, 'SailXP');
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.sailing?.rank, 0);
    const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 14);
    const vaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 66);
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);

    // game: Sailing("SailingExpMulti"), the value the in-game Sailing tab shows. Trips grant sailing EXP as
    // giveEXP(13, CaptainEXPgain * Math.min(1, SailingExpMulti)), so above 1 it changes nothing.
    const value = allSkillExpMulti * (1 + (talentBonus
      + (vialBonus
        + (10 * (account?.tasks?.[2]?.[4]?.[4] ?? 0) +
          (25 * masteryBonus + (guildBonus + vaultBonus))))) / 100);

    return {
      value,
      tree: [
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, character)
        ], { note: SAILING_EXP_CAP_NOTE }),
        additiveGroup(NUMBERED_GROUP, [
          percent('Talent', talentBonus),
          percent('Vial', vialBonus),
          percent('Task', 10 * (account?.tasks?.[2]?.[4]?.[4] ?? 0)),
          percent('Skill mastery', 25 * masteryBonus),
          percent('Guild', guildBonus),
          percent('Vault', vaultBonus)
        ])
      ]
    }
  }
  else if (skillName === 'divinity') {
    const gemShopBonus = account?.gemShopPurchases?.find((value: any, index: any) => index === 130) ?? 0;
    const purrmepMajor = isMajorDivinityActive(character, account, GOD_INDEX.Purrmep) ? 1 : 0;
    const companionBonus = isCompanionBonusActive(account, 16) ? account?.companions?.list?.at(16)?.bonus : 0;
    const talentBonus = getHighestTalentAcrossCharacters(characters, 'SHARED_BELIEFS', character);
    const unlockedGods = account?.divinity?.unlockedDeities ?? 0;
    // The game reads the box's third bonus (BoxRewards "22c") here; its "Divinity EXP" first bonus is read nowhere
    const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Box_of_Gosh', 2);
    const sigilBonus = getSigilBonus(account?.alchemy?.p2w?.sigils, 'DIV_SPIRAL');
    // game: 6 * CardLv("w5a5")
    const cardBonus = 6 * getCardLevel(account?.cards, 'w5a5');
    const stampBonus = getStampsBonusByEffect(account, 'Divinity_EXP_Gain');
    const activeBubbleBonus = getActiveBubbleBonus(character?.equippedBubbles, 'PIOUS_AT_HEART', account);
    const statueBonus = getStatueBonus(account, 23, character?.flatTalents);
    const mealBonus = getMealsBonusByEffectOrStat(account, null, 'DivExp');
    const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, 'DivXP');
    const talentBonus2 = getTalentBonus(character?.flatTalents, 'INNER_PEACE');
    const starSignBonus = getStarSignBonus(character, account, 'Divinity_EXP');
    const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 14);
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.divinity?.rank, 0);
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Divinity_EXP')?.bonus;
    const { value: equipBonus, newBreakdown: equipBonusBreakdown } = getStatsFromGear(character, 74, account);
    const voteBonus = getVoteBonus(account, 23);
    const armorSetBonus = getArmorSetBonus(account, 'MAGMA_SET');
    const vaultBonus72 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 72);
    const legendBonus = getLegendTalentBonus(account, 15);
    const coralKidBonus = getCoralKidUpgBonus(account, 0);
    // game: "Thingies:CoralKidUpgBonus" (8), the page 2 Divinity EXP upgrade (2.3.540)
    const coralKidBonus8 = getCoralKidUpgBonus(account, 8);
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);

    // game: Divinity("DivPerHr_EXP"). King Doot's Pet Mart+ and sushi bonus 46 belong to the points
    // formula (DivPerHr, 999), not this one.
    const value = character?.divStyle?.divPerHour
      * (1 + gemShopBonus / 4)
      * (1 + legendBonus / 100)
      * allSkillExpMulti
      * (1 + coralKidBonus / 100)
      * (1 + coralKidBonus8 / 100)
      * Math.max(1, 1 + purrmepMajor) *
      (1 + talentBonus / 100) * (1 + companionBonus)
      * (1 + (10 * Math.max(0, unlockedGods - 10)
        + (postOfficeBonus +
          (sigilBonus +
            (cardBonus +
              (stampBonus +
                (activeBubbleBonus +
                  (statueBonus +
                    (mealBonus +
                      (vialBonus
                        + (talentBonus2 +
                          (10 * (account?.tasks?.[2]?.[4]?.[4] ?? 0) +
                            (25 * masteryBonus +
                              (starSignBonus
                                + (guildBonus + (arcadeBonus
                                  + (equipBonus +
                                    (voteBonus +
                                      (armorSetBonus
                                        + vaultBonus72)))))))))))))))))) / 100);
    return {
      value,
      tree: [
        flat('Base EXP per hour (style)', character?.divStyle?.divPerHour),
        productGroup(NUMBERED_GROUP, [
          multiplier('Gem shop', 1 + gemShopBonus / 4),
          multiplier('Legend talent', 1 + legendBonus / 100),
          getAllSkillExpMultiplierBreakdown(account, character),
          multiplier('Coral Kid', 1 + coralKidBonus / 100),
          multiplier('Coral Kid (page 2)', 1 + coralKidBonus8 / 100),
          multiplier('Purrmep major link', Math.max(1, 1 + purrmepMajor)),
          multiplier('Shared Beliefs talent', 1 + talentBonus / 100),
          multiplier(companionLineName(16), 1 + companionBonus)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Unlocked gods', (10 * Math.max(0, unlockedGods - 10))),
          percent('Post office', postOfficeBonus),
          percent('Sigil', sigilBonus),
          percent('Card', cardBonus),
          getStampNode(account, { effect: 'Divinity_EXP_Gain' }, stampBonus),
          percent(bubbleLineName('PIOUS_AT_HEART'), activeBubbleBonus),
          percent('Statue', statueBonus),
          percent('Meal', mealBonus),
          percent('Vial', vialBonus),
          ownTalentLine(character, 'INNER_PEACE', percent('Inner Peace talent', talentBonus2)),
          percent('Task', 10 * (account?.tasks?.[2]?.[4]?.[4] ?? 0)),
          percent('Skill mastery', 25 * masteryBonus),
          percent('Star sign', starSignBonus),
          percent('Guild', guildBonus),
          percent('Arcade', arcadeBonus),
          percent('Vote', voteBonus),
          percent('Armor set', armorSetBonus),
          percent('Vault', vaultBonus72),
          gearGroup(equipBonusBreakdown)
        ])
      ]
    }
  }
  else if (skillName === 'gaming') {
    const stampBonus = getStampsBonusByEffect(account, 'Gaming_EXP_Gain');
    // 'BrExp' is the breeding meal (Spaghetti); gaming has its own (Giant Tomato)
    const mealBonus = getMealsBonusByEffectOrStat(account, null, 'GamingExp');
    const talentBonus = getHighestTalentAcrossCharacters(characters, '1000_HOURS_PLAYED', character);
    // game: GetTalentNumber(1, 104), the character's own talent
    const talentBonus2 = getTalentBonus(character?.flatTalents, 'TEMPESTUOUS_EMOTIONS');
    const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, 'GameXP');
    const masteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.gaming?.rank, 0);
    const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 14);
    const vaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 69);
    const taskBonus = 10 * (account?.tasks?.[2]?.[4]?.[4] ?? 0);
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);

    // game: GamingStatType("GamingExpPCT"), applied in GardenETC as AllSkillxpMULTI * (1 + pct / 100)
    const expPercent = stampBonus + mealBonus + vialBonus + talentBonus + talentBonus2
      + taskBonus + 25 * masteryBonus + guildBonus + vaultBonus;
    const value = allSkillExpMulti * (1 + expPercent / 100);

    return {
      value,
      tree: [
        getAllSkillExpMultiplierBreakdown(account, character, 'Not included in the in-game Gaming tab'),
        additiveGroup(NUMBERED_GROUP, [
          getStampNode(account, { effect: 'Gaming_EXP_Gain' }, stampBonus),
          percent('Meal', mealBonus),
          percent('Vial', vialBonus),
          percent('Talent', talentBonus + talentBonus2),
          percent('Task', taskBonus),
          percent('Skill mastery', 25 * masteryBonus),
          percent('Guild', guildBonus),
          percent('Vault', vaultBonus)
        ])
      ]
    }
  }
  else if (skillName === 'farming') {
    const marketBonus = getMarketBonus(account?.farming?.market, 'EXP_GMO', 'value');
    const marketBonus2 = getMarketBonus(account?.farming?.market, 'SMARTER_SEEDS');
    const msaBonus = account?.msaTotalizer?.farmingExp?.value;
    const skillMasteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.farming?.rank, 0);
    const mealBonus = getMealsBonusByEffectOrStat(account, null, 'zFarmExp')
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Farming_EXP')?.bonus;
    const winnerBonus = getWinnerBonus(account, '<x Farming EXP');
    const vialBonus = getVialsBonusByEffect(account?.alchemy?.vials, null, '6FarmEXP');
    const statueBonus = getStatueBonus(account, 25, character?.flatTalents);
    const cardBonus = getCardBonusByEffect(account?.cards, 'Farming_EXP_(Passive)');
    const charmBonus = getCharmBonus(account, 'Rock_Candy');
    const labBonus = getLabBonus(account?.lab?.labBonuses, 16);
    const starSignBonus = getStarSignBonus(character, account, 'Farming_EXP');
    const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 14);
    const achievementBonus = getAchievementStatus(account?.achievements, 360);
    const achievementBonus2 = getAchievementStatus(account?.achievements, 356);
    const voteBonus = getVoteBonus(account, 29);
    const shinyBonus = getShinyBonus(account?.breeding?.pets, 'Farming_EXP_gain');
    const landRankBonus = getLandRankTotalBonus(account, 4, characters, character);
    const talentBonus = getHighestTalentAcrossCharacters(characters, 'AGRICULTURAL_\'PRECIATION', character);
    const vaultBonus77 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 77);
    const exotic21 = getExoticMarketBonus(account, 21);
    const exotic22 = getExoticMarketBonus(account, 22);
    const taskBonus = 2 * (account?.tasks?.[2]?.[5]?.[2] ?? 0);
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);

    // game: FarmingStuffs("FarmingEXP")
    let value = Math.max(1, marketBonus)
      * allSkillExpMulti
      * (1 + (marketBonus2
        + (msaBonus + 25
          * skillMasteryBonus
          + (mealBonus + arcadeBonus + vaultBonus77 + exotic21))) / 100)
      * (1 + exotic22 / 100)
      * (1 + winnerBonus / 100)
      * (1 + (vialBonus
        + (statueBonus +
          (cardBonus
            + charmBonus)) +
        (labBonus +
          (starSignBonus
            + (guildBonus +
              (10 * achievementBonus
                + (15 * achievementBonus2 +
                  voteBonus)))))) / 100)
      * (1 + (shinyBonus + taskBonus) / 100)
      * (1 + landRankBonus / 100)
      * (1 + talentBonus / 100);

    let formattedValue: string;
    if (value > 1e8) {
      formattedValue = Math.round(value / 1e6) + 'M'
    }
    else if (value > 1e4) {
      formattedValue = String(Math.round(value));
    }
    else {
      formattedValue = String(notateNumber(value, 'MultiplierInfo'));
    }

    return {
      value,
      formattedValue,
      tree: [
        multiplier('EXP GMO (Market)', Math.max(1, marketBonus)),
        getAllSkillExpMultiplierBreakdown(account, character),
        multiplier('Farmer Knowhow (Exotic)', 1 + exotic22 / 100),
        multiplier('Summoning', 1 + winnerBonus / 100),
        multiplier('Land Rank', 1 + landRankBonus / 100),
        multiplier('Talent', 1 + talentBonus / 100),
        additiveGroup(NUMBERED_GROUP, [
          percent('Smarter Seeds (Market)', marketBonus2),
          percent('MSA Totalizer', msaBonus),
          percent('Skill Mastery', 25 * skillMasteryBonus),
          percent('Meal', mealBonus),
          percent('Arcade', arcadeBonus),
          percent('Vault', vaultBonus77),
          percent('Farmer Brain (Exotic)', exotic21)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Vial', vialBonus),
          percent('Statue', statueBonus),
          percent('Card', cardBonus),
          percent('Charm', charmBonus),
          percent('Lab', labBonus),
          percent('Star Sign', starSignBonus),
          percent('Guild', guildBonus),
          percent('Achievement', (10 * achievementBonus + 15 * achievementBonus2)),
          percent('Vote', voteBonus)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Shiny', shinyBonus),
          percent('Task', taskBonus)
        ])
      ]
    }
  }
  else if (skillName === 'sneaking') {
    const playerFloor = account?.sneaking?.players?.[character?.playerId]?.floor;
    const baseExp = ninjaExtraInfo[11]?.[playerFloor];
    const ninjaUpgradeBonus = getNinjaUpgradeBonus(account, RESPECTFUL_MINDED_UPGRADE);
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Sneaking_XP_multi')?.bonus;
    const ninjaEquip = getInventoryNinjaItem(account, 'Gold_Eye');
    const compassBonus = getCompassBonus(account, 49);
    const gemstoneBonus = account?.sneaking?.gemStones?.[4]?.bonus;
    const vialBonus = getVialsBonusByEffect(account?.alchemy?.vials, null, '6SneakEXP');
    const mealBonus = getMealsBonusByEffectOrStat(account, null, 'zSneakExp');
    const skillMasteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.sneaking?.rank, 0);
    const charmBonus = getCharmBonus(account, 'Sour_Wowzer');
    const cardBonus = getCardBonusByEffect(account?.cards, 'Sneaking_EXP_(Passive)');
    const labBonus = getLabBonus(account?.lab?.labBonuses, 16);
    const stampBonus = getStampsBonusByEffect(account, 'Sneaking_EXP_Gain');
    const starSignBonus = getStarSignBonus(loggedInCharacter, account, 'Sneaking_EXP');
    const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 14);
    const talentBonus = getHighestTalentAcrossCharacters(characters, 'SNEAKY_SKILLING', loggedInCharacter);
    // game: getbonus2(2, 431) - the talent's second value, the multiplier at the end
    const talentMulti = getHighestTalentAcrossCharacters(characters, 'SNEAKY_SKILLING', loggedInCharacter, true);
    const admiringTheArt = getNinjaUpgradeBonus(account, ADMIRING_THE_ART_UPGRADE);
    const vaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 82);
    const allSkillExpMulti = getAllSkillExpMultiplier(account, loggedInCharacter);
    const achievementBonus = getAchievementStatus(account?.achievements, 370);
    const voteBonus = getVoteBonus(account, 25);
    const winBonus = getWinnerBonus(account, '<x Sneak EXP');
    const companion163 = isCompanionBonusActive(account, 163) ? (account?.companions?.list?.at(163)?.bonus ?? 0) : 0;
    // game: NinjaBonus(t, 13) + (t, 19) + (t, 3) + (t, 7), and the (t, 5) penalty - this ninja's charm slots
    const charmExpBonus = [13, 19, 3, 7].reduce((sum, subType) => sum + getNinjaCharmBonus(account, character?.playerId, subType), 0);
    const charmExpPenalty = getNinjaCharmBonus(account, character?.playerId, 5);

    // game: Ninja("xp")
    let value = Number(baseExp) *
      allSkillExpMulti *
      (1 + ninjaUpgradeBonus / 100) *
      (1 + admiringTheArt / 100) *
      (1 + arcadeBonus / 100) *
      (1 + ninjaEquip / 100) *
      (1 + compassBonus / 100) *
      (1 + gemstoneBonus / 100) *
      (
        1 +
        (
          vialBonus +
          mealBonus +
          25 * skillMasteryBonus +
          charmBonus +
          cardBonus +
          labBonus +
          stampBonus +
          starSignBonus +
          guildBonus +
          talentBonus +
          10 * achievementBonus +
          voteBonus +
          vaultBonus
        ) / 100
      ) *
      (
        1 +
        charmExpBonus / 100
      ) *
      Math.max(0, 1 - 100 * charmExpPenalty) *
      (1 + winBonus / 100) *
      (1 + 1.5 * companion163) *
      Math.max(1, talentMulti);

    return {
      value,
      tree: [
        flat('Floor base EXP', Number(baseExp) || 0),
        productGroup(NUMBERED_GROUP, [
          getAllSkillExpMultiplierBreakdown(account, loggedInCharacter),
          multiplier('Respect for the Art', 1 + ninjaUpgradeBonus / 100),
          multiplier('Admiring the Art', 1 + admiringTheArt / 100),
          multiplier('Arcade', 1 + arcadeBonus / 100),
          multiplier('Gold item', 1 + ninjaEquip / 100),
          multiplier('Compass', 1 + compassBonus / 100),
          multiplier('Gemstone', 1 + gemstoneBonus / 100),
          multiplier('Ninja charms', 1 + charmExpBonus / 100),
          multiplier('Ninja charm penalty', Math.max(0, 1 - 100 * charmExpPenalty)),
          multiplier('Summoning', 1 + winBonus / 100),
          multiplier(companionLineName(163), 1 + 1.5 * companion163),
          multiplier('Sneaky Skilling multi', Math.max(1, talentMulti))
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Vial', vialBonus),
          percent('Meal', mealBonus),
          percent('Skill mastery', 25 * skillMasteryBonus),
          percent('Charm', charmBonus),
          percent('Card', cardBonus),
          percent('Lab', labBonus),
          getStampNode(account, { effect: 'Sneaking_EXP_Gain' }, stampBonus),
          percent('Star sign', starSignBonus),
          percent('Guild', guildBonus),
          percent('Talent', talentBonus),
          percent('Achievement', (10 * achievementBonus)),
          percent('Vote', voteBonus),
          percent('Vault', vaultBonus)
        ])
      ]
    }
  }
  else if (skillName === 'summoning') {
    const talentBonus = getHighestTalentAcrossCharacters(characters, 'PASSION_OF_THE_SUMMON', character);
    const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, '6SummEXP');
    const cardBonus = getCardBonusByEffect(account?.cards, 'Summoning_EXP_(Passive)');
    const mealBonus = getMealsBonusByEffectOrStat(account, null, 'zSummonExp');
    const labBonus = getLabBonus(account?.lab?.labBonuses, 16);
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Summon_XP_multi')?.bonus;
    const shinyBonus = getShinyBonus(account?.breeding?.pets, 'Summoning_EXP_gain');
    const skillMasteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.summoning?.rank, 0);
    const stampBonus = getStampsBonusByEffect(account, 'Summoning_EXP_Gain');
    const starSignBonus = getStarSignBonus(character, account, 'Summoning_EXP');
    const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 14);
    const voteBonus = getVoteBonus(account, 28)
    const vaultBonus84 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 84);
    const allSkillExpMulti = getAllSkillExpMultiplier(account, character);
    const companionBonus = isCompanionBonusActive(account, 121) ? (account?.companions?.list?.at(121)?.bonus ?? 0) : 0;

    // game: "SummEXPgain"
    const value = Math.max(1, talentBonus)
      * allSkillExpMulti
      * (1 + companionBonus)
      * (1 + (vialBonus
        + (cardBonus +
          (mealBonus
            + (labBonus
              + vaultBonus84)))) / 100)
      * (1 + arcadeBonus / 100) *
      (1 + (shinyBonus
        + 25 * skillMasteryBonus +
        (stampBonus +
          (starSignBonus
            + (guildBonus
              + voteBonus)))) / 100);
    return {
      value,
      tree: [
        multiplier('Passion of the Summon talent', Math.max(1, talentBonus)),
        getAllSkillExpMultiplierBreakdown(account, character),
        multiplier(companionLineName(121), 1 + companionBonus),
        multiplier('Arcade', 1 + arcadeBonus / 100),
        additiveGroup(NUMBERED_GROUP, [
          percent('Vial', vialBonus),
          percent('Card', cardBonus),
          percent('Meal', mealBonus),
          percent('Lab', labBonus),
          percent('Vault', vaultBonus84)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Shiny', shinyBonus),
          percent('Skill mastery', 25 * skillMasteryBonus),
          getStampNode(account, { effect: 'Summoning_EXP_Gain' }, stampBonus),
          percent('Star sign', starSignBonus),
          percent('Guild', guildBonus),
          percent('Vote', voteBonus)
        ])
      ]
    }
  }
  else if (skillName === 'spelunking') {
    const gambitBonus = getGambitBonus(account, 14);
    const skillMasteryBonus = isMasteryBonusUnlocked(account?.rift, account?.totalSkillsLevels?.spelunking?.rank, 0);
    const exoticBonus = getExoticMarketBonus(account, 47);
    const cardBonus = getCardBonusByEffect(account?.cards, 'Spelunking_EXP');
    const chapterBonus = getChapterBonus(account, 1, 1) + getChapterBonus(account, 6, 0) + getChapterBonus(account, 3, 1);
    const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Spelunk_XP_multi')?.bonus;
    const trackometerBonus = getSpelunkingBonus(account, 59);
    const killroyBonus = Math.max(1, getKillRoyShopBonus(account, 5));
    const grandioseExpBonus = getSpelunkingBonus(account, 45);
    const goldenFoodBonus = getGoldenFoodBonus('Golden_Saltwater_Taffy', character, account, characters);
    const mealBonus = getMealsBonusByEffectOrStat(account, null, 'SplkExp');
    const stampBonus = getStampsBonusByStat(account, 'spelunkxp', character);
    const statueBonus = getStatueBonus(account, 30, character?.flatTalents);
    // game: getbonus2(2, 236) - the talent's second value, a multiplier
    const talentMulti = Math.max(1, getHighestTalentAcrossCharacters(characters, 'SPELUNKING_SPECIALTY', loggedInCharacter, true));
    const prehistoricSetBonus = Math.min(1, getArmorSetBonus(account, 'PREHISTORIC_SET') / 100);

    // game: "SpelunkingExpMulti" - the Gambit bonus is added to the product, not multiplied in
    const tree = [
      flat('Gambit', gambitBonus / 100),
      productGroup(NUMBERED_GROUP, [
        additiveGroup(NUMBERED_GROUP, [
          percent('Skill mastery', 25 * skillMasteryBonus),
          percent('Exotic Market', exoticBonus),
          percent('Card', cardBonus),
          percent('Chapter bonuses', chapterBonus)
        ]),
        additiveGroup(NUMBERED_GROUP, [
          percent('Arcade', arcadeBonus),
          percent('Stamina Trackometer', trackometerBonus)
        ]),
        multiplier('Killroy', killroyBonus),
        getAllSkillExpMultiplierBreakdown(account, character),
        additiveGroup(NUMBERED_GROUP, [
          percent('Grandiose EXP', grandioseExpBonus),
          percent('Golden food', goldenFoodBonus),
          percent('Meal', mealBonus),
          getStampNode(account, { stat: 'spelunkxp' }, stampBonus, character),
          percent('Statue', statueBonus)
        ]),
        multiplier('All skill EXP (1/10th)', 1 + (allSkillExp?.value ?? 0) / 10 / 100),
        multiplier('Spelunking Specialty talent', talentMulti),
        multiplier('Prehistoric Set', 1 + prehistoricSetBonus)
      ])
    ];
    const value = Math.max(1, gambitBonus / 100 + evaluateBreakdownNode(tree[1]));
    return { value, tree, options: { combine: 'sum', min: 1 } };
  }
  else if (skillName === 'research') {
    // Account wide: the research parser builds it once for every character
    const { researchEXPmulti, researchEXPmultiBreakdown } = account?.research ?? {};
    if (!researchEXPmultiBreakdown) return undefined;
    return { value: researchEXPmulti, tree: researchEXPmultiBreakdown.tree };
  }
}

const getCardSetBonus = (character: any, rawName: string): number =>
  character?.cards?.cardSet?.rawName === rawName ? character?.cards?.cardSet?.bonus ?? 0 : 0;

// game: SkillStats("AllSkillxpMULTI"), which multiplies the EXP of every skill but smithing, alchemy
// and construction.
export const getAllSkillExpMultiplierBreakdown = (account: any, character: any, note?: string) => {
  const companionBonus = isCompanionBonusActive(account, 32) ? (account?.companions?.list?.at(32)?.bonus ?? 0) : 0;
  return productGroup(NUMBERED_GROUP, [
    multiplier('Meritocracy', 1 + getMeritocracyBonus(account, 10) / 100),
    multiplier('Legend talent', 1 + getLegendTalentBonus(account, 20) / 100),
    multiplier(companionLineName(32), 1 + companionBonus),
    multiplier('Card Set (Extreme Resources)', 1 + getCardSetBonus(character, 'CardSet11') / 100)
  ], note ? { note } : {});
}

export const getAllSkillExpMultiplier = (account: any, character: any) =>
  evaluateBreakdownNode(getAllSkillExpMultiplierBreakdown(account, character));

// game: "AllSkillxpz"
export const getAllSkillsExp = (character: any, characters: any[], account: any) => {
  const starSignBonus = getStarSignBonus(character, account, 'Skill_EXP_gain');
  const cEfauntCardBonus = getEquippedCardBonus(character?.cards, 'Z7' as any);
  // game: 2 * CardLv(springEvent2) + 5 * CardLv(w5a4), the two passive skill EXP cards
  const passiveCardBonus = getCardBonusByEffect(account?.cards, 'Skill_EXP_(Passive)')
    + getCardBonusByEffect(account?.cards, 'All_Skill_EXP_(Passive)');
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Skill_EXP_gain')?.bonus;
  const goldenFoodBonus = getGoldenFoodBonus('Golden_Ham', character, account, characters);
  const cardSetBonus = character?.cards?.cardSet?.rawName === 'CardSet3' ? character?.cards?.cardSet?.bonus : 0;
  const voidWalkerEnhancementEclipse = getHighestTalentAcrossCharacters(characters, 'ENHANCEMENT_ECLIPSE', character);
  const greenTubeEnhancement = getVoidWalkerTalentEnhancements(characters, account, voidWalkerEnhancementEclipse, 536);
  const luckyCharmEnhancement = getVoidWalkerTalentEnhancements(characters, account, voidWalkerEnhancementEclipse, 35, character);
  const bubonicGreen = getBubonicGreenTube(character, characters, account);
  const shrineBonus = getShrineBonus(account?.shrines, 5, character?.mapIndex, account.cards, account?.sailing?.artifacts);
  const statueBonus = getStatueBonus(account, 17, character?.flatTalents);
  const unendingEnergyBonus = getPrayerBonusAndCurse(character?.activePrayers, 'Unending_Energy', account)?.bonus
  const balanceOfEffBonus = getPrayerBonusAndCurse(character?.activePrayers, 'Balance_of_Proficiency', account)?.bonus;
  const skilledDimwitCurse = getPrayerBonusAndCurse(character?.activePrayers, 'Skilled_Dimwit', account)?.curse;
  const theRoyalSamplerCurse = getPrayerBonusAndCurse(character?.activePrayers, 'The_Royal_Sampler', account)?.curse;
  const { value: equipmentBonus } = getStatsFromGear(character, 27, account);
  const maestroTransfusionTalentBonus = getTalentBonusIfActive(character?.activeBuffs, 'MAESTRO_TRANSFUSION');
  const saltLickBonus = getSaltLickBonus(account?.saltLick, 3);
  const dungeonSkillExpBonus = getDungeonStatBonus(account?.dungeons?.upgrades, 'Class_Exp');
  const myriadPostOfficeBox = getPostOfficeBonus(character?.postOffice, 'Myriad_Crate', 2);
  const firstAchievementBonus = getAchievementStatus(account?.achievements, 283);
  const secondAchievementBonus = getAchievementStatus(account?.achievements, 284);
  const thirdAchievementBonus = getAchievementStatus(account?.achievements, 294);
  const fourthAchievementBonus = getAchievementStatus(account?.achievements, 359);
  const smithingSkillMasteryBonus = getSkillMasteryBonusByIndex(account?.totalSkillsLevels, account?.rift, 1);
  const allSkillMasteryBonus = getSkillMasteryBonusByIndex(account?.totalSkillsLevels, account?.rift, 4);
  const shinyBonus = getShinyBonus(account?.breeding?.pets, 'Skill_EXP');
  const superbitBonus = isSuperbitUnlocked(account, 'MSA_Skill_EXP')?.bonus ?? 0;
  const winnerBonus = getWinnerBonus(account, '+{% Skill EXP');
  // Bloque (9): 20% base, 30% once upgraded - the parsed bonus already resolves upgradedBonus.
  const companionBonus = isCompanionBonusActive(account, 9) ? (account?.companions?.list?.at(9)?.bonus ?? 0) : 0;
  const schematicBonus = getSchematicBonus({ holesObject: account?.hole?.holesObject, t: 49, i: 10 });
  const godBonus = getCharacterMinorDivinityBonus(character, account, GOD_INDEX.Flutterbis);
  const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 14);
  const owlBonus = getOwlBonus(account?.owl?.bonuses, 'Skill XP');
  const armorSetBonus = getArmorSetBonus(account, 'CHIZOAR_SET');
  // game AllSkillxpz: ... + Thingies("FriendBonusStatz", 4, 0), the Skill EXP friend bonus
  const friendBonus = getFriendBonus(account, 4) ?? 0;

  const luckyCharmBonus = Math.min(150, 100 * (checkCharClass(character?.class, CLASSES.Maestro)
    ? Number(luckyCharmEnhancement)
    : 0));
  // Every term is a plain addition, so the value is the sum of these lines.
  const breakdown = sumGroup('All skill EXP', [
    percent('Star sign', starSignBonus),
    percent('Cards', cEfauntCardBonus + passiveCardBonus),
    percent('Card set', cardSetBonus),
    percent('Arcade', arcadeBonus),
    percent('Golden food', goldenFoodBonus),
    percent('Bubonic green tube', bubonicGreen * Math.min(1, greenTubeEnhancement ? bubonicGreen : 0)),
    ownTalentLine(character, 'LUCKY_CHARMS', percent('Lucky Charm (Maestro)', luckyCharmBonus)),
    percent('Shrine', shrineBonus),
    percent('Statue', statueBonus),
    percent('Prayers', unendingEnergyBonus + balanceOfEffBonus - skilledDimwitCurse - theRoyalSamplerCurse),
    percent('Gear', equipmentBonus),
    ownTalentLine(character, 'MAESTRO_TRANSFUSION', percent('Maestro Transfusion', maestroTransfusionTalentBonus)),
    percent('Salt lick', saltLickBonus),
    percent('Dungeon', dungeonSkillExpBonus),
    percent('Post office', myriadPostOfficeBox),
    percent('God (Flutterbis)', godBonus),
    percent('Achievements', 10 * firstAchievementBonus + 25 * secondAchievementBonus + 10 * thirdAchievementBonus
      + 15 * fourthAchievementBonus),
    percent('Skill mastery', smithingSkillMasteryBonus + allSkillMasteryBonus),
    percent('Shiny', shinyBonus),
    percent('MSA Totalizer', superbitBonus),
    percent(companionLineName(9), companionBonus),
    percent('Summoning', winnerBonus),
    percent('Guild', guildBonus),
    percent('Owl', owlBonus),
    percent('Armor set', armorSetBonus),
    percent('Schematic', schematicBonus),
    percent('Friend bonus', friendBonus)
  ]);
  return { value: evaluateBreakdownNode(breakdown), breakdown };
}

const createTalentPreset = (charClass: any, skillLevels: any, maxSkillLevels: any) => {
  const pages = talentPagesMap?.[charClass];
  const { flat: flatTalents, talents } = createTalentPage(charClass, pages, skillLevels, maxSkillLevels);
  const {
    flat: flatStarTalents,
    talents: orderedStarTalents
  } = createTalentPage(charClass, starTalentsPages, skillLevels, maxSkillLevels, true);
  return {
    talents,
    flatTalents,
    starTalents: orderedStarTalents,
    flatStarTalents
  }
}

// World 7 scales the shared respawn bonuses; its Advice Fish and merit terms sit outside the scaling
const W7_RESPAWN_SCALING = 0.65;

// game performETCaction: the respawn formula is picked by list membership, not by the monster's world.
// W1-W3 read RANDOlist 0/1/15 (Dig Doug is in the W2 list but not the W2 death note), W4-W7 the death note.
const RESPAWN_WORLD_LISTS: string[][] = [
  randomList?.[0],
  randomList?.[1],
  randomList?.[15],
  ...[3, 4, 5, 6].map((world) => (deathNote as any[])?.filter((mob) => mob?.world === world).map(({ rawName }) => rawName))
];
const HOLE_CAVE_RESPAWN = ['caveB', 'caveC', 'caveD'];
const ROYAL_RAT = 'fm_rat';
const RESPAWN_MERIT_INDEX = 1;
const CGLUNKO_RESPAWN_UPGRADE = 2;
// caveB reads the World 5 respawn merit level (Tasks[2][4][1])
const HOLE_CAVE_MERIT_WORLD = 4;

// Respawns the shared bonuses never touch. caveD (the Cavern 15 golems) takes only the Crystal Glunko Cove respawn
// bonuses; until 2.3.564 the game wrote that result onto caveC instead.
// game: "performETCaction:MonsterRespawnTimeReset" (caveD arm)
const getFixedRespawn = (group: number | string | null, baseRespawn: number, account: any): number | null => {
  if (group === null) return baseRespawn;
  if (group === 'caveD') {
    const glunkoBonus = getCglunkoBonus(account, CGLUNKO_RESPAWN_UPGRADE)
      + getSchematicBonus({ holesObject: account?.hole?.holesObject, t: 100, i: 25 });
    return baseRespawn / (1 + glunkoBonus / 100);
  }
  if (group === ROYAL_RAT) return account?.royalGuardian?.raw?.length
    ? account?.royalGuardian?.guardian?.ratRespawn ?? baseRespawn
    : baseRespawn;
  return null;
}

// 1-7 for a world formula, the raw name for the special branches, null when the game leaves the respawn as is
const getRespawnGroup = (rawName: string): number | string | null => {
  if (rawName === 'riftAll') return 'riftAll';
  const worldIndex = RESPAWN_WORLD_LISTS.slice(0, 6).findIndex((list) => list?.includes(rawName));
  if (worldIndex !== -1) return worldIndex + 1;
  if (HOLE_CAVE_RESPAWN.includes(rawName)) return rawName;
  if (RESPAWN_WORLD_LISTS[6]?.includes(rawName)) return 7;
  if (rawName === ROYAL_RAT) return rawName;
  return null;
}

export const getRespawnRate = (character: any, account: any) => {
  const { targetMonster } = character;
  const monster = monsters?.[targetMonster];
  if (!monster || monster?.AFKtype === 'Nothing') return {
    respawnRate: 0,
    breakdown: createBreakdown('Respawn Rate', 0, [info('Not fighting', 0, { formatted: 'N/A' })])
  };

  const isRift = targetMonster === 'riftAll';
  const { RespawnTime } = monster;
  const group = getRespawnGroup(targetMonster);
  const fixedRespawn = getFixedRespawn(group, RespawnTime, account);
  if (fixedRespawn !== null) return {
    respawnRate: fixedRespawn,
    breakdown: createBreakdown('Respawn Rate', notateNumber(fixedRespawn, 'MultiplierInfo'), [
      flat('Respawn time', fixedRespawn)
    ], { combine: 'divide' })
  };
  // caveB and caveC take the W1 achievement and the W1 merit's per-level value on the W5 merit's level; caveC also
  // takes the Temple torch respawn bonus
  const worldIndex = typeof group === 'number' ? group : 0;
  const isHoleCave = group === 'caveB' || group === 'caveC';
  const torchBonus = group === 'caveC' ? getTorchBonus(account?.hole?.holesObject, 2) || 0 : 0;

  // Common bonuses (all worlds)
  const schematicBonus = getSchematicBonus({ holesObject: account?.hole?.holesObject, t: 44, i: 10 });
  const shrineBonus = getShrineBonus(account?.shrines, 7, character?.mapIndex, account?.cards, account?.sailing?.artifacts);
  const chipBonus = getPlayerLabChipBonus(character, account, 10);
  const { value: equipmentBonus, newBreakdown: newEquipmentBonusBreakdown } = getStatsFromGear(character, 47, account);
  const obolsBonus = getEtcObolsBonus(character, account, 47);
  const starSignBonus = getStarSignBonus(character, account, 'Mob_Respawn_rate');

  const commonBonus = torchBonus + schematicBonus + shrineBonus + chipBonus + equipmentBonus + obolsBonus + starSignBonus;

  // Achievement bonus (world-specific)
  // W1/rift: AchieveStatus(44), W2: AchieveStatus(109), W5/W6/W7: 2*AchieveStatus(308)
  const achieve44 = getAchievementStatus(account?.achievements, 44);
  const achieve109 = getAchievementStatus(account?.achievements, 109);
  const achieve308 = getAchievementStatus(account?.achievements, 308);

  const achievementBonus = (worldIndex === 1 || isRift || isHoleCave) ? achieve44
    : worldIndex === 2 ? achieve109
      : (worldIndex >= 5) ? 2 * achieve308 : 0;

  // Merit bonus (world-specific): the world's "respawn +{% faster" merit (TaskShopDesc[w][1]). W7's enters
  // the W7 branch below OUTSIDE the 0.65 scaling, alongside the Advice Fish term.
  const meritLevelIdx = isRift ? 0 : isHoleCave ? HOLE_CAVE_MERIT_WORLD : worldIndex - 1;
  const meritValueIdx = isRift || isHoleCave ? 0 : worldIndex - 1;
  const meritLevel = account?.tasks?.[2]?.[meritLevelIdx]?.[RESPAWN_MERIT_INDEX] ?? 0;
  const meritBonusPerLevel = account?.meritsDescriptions?.[meritValueIdx]?.[RESPAWN_MERIT_INDEX]?.bonusPerLevel ?? 0;
  const meritBonus = meritLevel * meritBonusPerLevel;

  // Rift: DIABOLICAL_SET bonus
  const diabolicalSetBonus = isRift ? getArmorSetBonus(account, 'DIABOLICAL_SET') : 0;

  // W7: BigFishBonuses(0) and 0.65x multiplier on common bonuses
  const bigFishBonus = worldIndex === 7 ? getAdviceFishBonus(account, 0) : 0;

  const monsterRespawnTime = isRift ? 45 : RespawnTime;

  // Compute total bonus
  let totalBonus;
  if (worldIndex === 7) {
    // W7: 0.65 * (commonBonus + achievementBonus) + bigFishBonus + merit
    totalBonus = W7_RESPAWN_SCALING * (commonBonus + achievementBonus) + bigFishBonus + meritBonus;
  } else {
    totalBonus = diabolicalSetBonus + commonBonus + achievementBonus + meritBonus;
  }

  const respawnRate = monsterRespawnTime / (1 + totalBonus / 100);

  const sharedLines = [
    percent('Achievement', achievementBonus),
    percent('Chip', chipBonus),
    percent('Temple torches', torchBonus),
    percent('Schematic', schematicBonus),
    percent('Obols', obolsBonus),
    percent('Shrine', shrineBonus),
    percent('Starsigns', starSignBonus),
    gearGroup(newEquipmentBonusBreakdown)
  ];
  // The respawn time is the base time over this rate
  const rate = additiveGroup(NUMBERED_GROUP, [
    worldIndex === 7
      ? productGroup(NUMBERED_GROUP, [
        sumGroup(NUMBERED_GROUP, sharedLines),
        multiplier('World 7 scaling', W7_RESPAWN_SCALING)
      ], { unit: 'percent' })
      : sumGroup(NUMBERED_GROUP, sharedLines),
    percent('Advice Fish', bigFishBonus),
    percent('Diabolical Set', worldIndex === 7 ? 0 : diabolicalSetBonus),
    percent('Merit', meritBonus)
  ], { note: 'Higher means faster respawns' });
  const breakdown = createBreakdown('Respawn Rate', notateNumber(respawnRate, 'MultiplierInfo'), [
    flat('Base respawn time', monsterRespawnTime),
    rate
  ], { combine: 'divide' });

  return {
    respawnRate,
    breakdown
  };
}

export const notateExpMulti = (value: number) => {
  if (value < 1e6) {
    return `${Math.round(value * 100) / 100}x`;
  } else if (value < 1e9) {
    return `${Math.round(value / 1e6 * 100) / 100}[x`;
  } else if (value < 1e12) {
    return `${Math.round(value / 1e9 * 100) / 100}[x`;
  } else if (value < 1e15) {
    return `${Math.round(value / 1e12 * 100) / 100}!x`;
  } else if (value < 1e18) {
    return `${Math.round(value / 1e15 * 100) / 100}!x`;
  } else {
    return `|${Math.round(value / 1e18 * 100) / 100}x`;
  }
}

// game ExpMulti: 3 * Tasks[2][0][2]
const LOWEST_LEVEL_MERIT_EXP_PER_LEVEL = 3;

export const getClassExpMulti = (character: any, account: any, characters: any) => {
  // _customBlock_ExpMulti(0)
  // luck defaults to 0: a character with no stats data (e.g. no save) has no luck, not an
  // unknown value - without this the `luck < 1e3` branch check is always false for undefined
  // (NaN comparisons are always false), sending it down the else branch that computes NaN.
  const { luck = 0 } = character?.stats || {};

  // ExpGainLUK - luck multi
  let expGainLUK;
  if (luck < 1e3) {
    expGainLUK = (Math.pow(luck + 1, 0.37) - 1) / 30;
  }
  else {
    expGainLUK = (luck - 1e3) / (luck + 2500) * 0.8 + .3963;
  }

  // ExpGainLUK2 - conditional additive
  let expGainLUK2 = 0;
  let expGainLUK3 = 0;

  // Lowest character bonus: the game needs the merit bought and a class level strictly below every other
  // character's (a tie gets nothing); the vault and superbit terms ride on the same check
  const meritLevel = account?.tasks?.[2]?.[0]?.[2] ?? 0;
  const isLowestLevel = meritLevel > 0 && (characters ?? []).every((other: any) => other?.playerId === character?.playerId
    || character?.level < other?.level);
  const upgradeVaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 12);
  const meritBonus = meritLevel * LOWEST_LEVEL_MERIT_EXP_PER_LEVEL;
  const superbitBonus = isSuperbitUnlocked(account, 'Noobie_Gains')?.unlocked ? 50 : 0;
  let superbitApplied;
  if (isLowestLevel) {
    expGainLUK2 = meritBonus + upgradeVaultBonus;
    expGainLUK3 += superbitBonus;
    superbitApplied = true;
  }

  const cardSet0Bonus = character?.level < 50 && character?.cards?.cardSet?.rawName === 'CardSet0' ? character?.cards?.cardSet?.bonus : 0;
  expGainLUK2 += cardSet0Bonus;

  const mealsClexpBonus = character?.level < 120 ? getMealsBonusByEffectOrStat(account, null, 'Clexp') : 0;
  expGainLUK2 += mealsClexpBonus;
  const weeklyBossBonus = Math.min(150, (account?.weeklyBossesRaw?.c || 0))
  if (account?.weeklyBossesRaw?.c) {
    expGainLUK2 += weeklyBossBonus;
  }

  const levelBonus = character?.level < 10 ? 150 : character?.level < 30 ? 100 : character?.level < 50 ? 50 : 0;
  expGainLUK2 += levelBonus;

  const minorGodBonus = getCharacterMinorDivinityBonus(character, account, GOD_INDEX.Omniphau, characters);
  expGainLUK2 += minorGodBonus;

  // Card set 5 (CardSet26)
  const cardSetBonus = character?.cards?.cardSet?.rawName === 'CardSet26' ? character?.cards?.cardSet?.bonus : 0;
  expGainLUK2 += cardSetBonus;

  // ExpGainLUK3 - superbit + bundle
  const hasBundle = isBundlePurchased(account, 'bun_q');
  const bundleBonus = hasBundle ? 20 : 0;
  if (hasBundle) {
    expGainLUK3 += bundleBonus;
  }

  // ExpGainLUK4 - compass + schematics + winner + grimoire + vault
  const compassBonus = getCompassBonus(account, 51);
  const schematicBonus = getSchematicBonus({ holesObject: account?.hole?.holesObject, t: 47, i: 0 });
  const winnerBonus = getWinnerBonus(account, '+{% Class EXP');
  const grimoireBonus = getGrimoireBonus(account?.grimoire?.upgrades, 24);
  const upgradeVaultBonus2 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 3);
  const upgradeVaultBonus3 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 35);
  const schematicBonus2 = getSchematicBonus({ holesObject: account?.hole?.holesObject, t: 83, i: 40 });

  const vault35Bonus = upgradeVaultBonus3 * lavaLog(account?.accountOptions?.[OPT.vaultFishCaught] ?? 0);

  const expGainLUK4 = compassBonus
    + (schematicBonus
      + (winnerBonus
        + (grimoireBonus
          + (upgradeVaultBonus2
            + (vault35Bonus
              + schematicBonus2)))));

  // ExpGainLUK5 - multiplicative chain
  let expGainLUK5 = 1;

  // GenINFO[17] shiny medallion check with talent 429 (SHINY_MEDALLIONS)
  const hasMedallion = account?.compass?.medallions?.find(({ Name }: any) => Name === character?.afkTarget);
  const shinyMedallionTalent = getHighestTalentAcrossCharacters(characters, 'SHINY_MEDALLIONS', character);
  if (hasMedallion?.acquired) {
    expGainLUK5 *= Math.max(1, shinyMedallionTalent);
  }

  // Companions multiplicative block
  const comp37 = isCompanionBonusActive(account, 37) ? account?.companions?.list?.at(37)?.bonus : 0;
  const comp33 = isCompanionBonusActive(account, 33) ? account?.companions?.list?.at(33)?.bonus : 0;
  const comp160 = isCompanionBonusActive(account, 160) ? account?.companions?.list?.at(160)?.bonus : 0;
  const comp32 = isCompanionBonusActive(account, 32) ? account?.companions?.list?.at(32)?.bonus : 0;
  const comp34 = isCompanionBonusActive(account, 34) ? account?.companions?.list?.at(34)?.bonus : 0;
  const comp168 = isCompanionBonusActive(account, 168) ? account?.companions?.list?.at(168)?.bonus : 0;
  const comp145 = isCompanionBonusActive(account, 145) ? account?.companions?.list?.at(145)?.bonus : 0;
  const jellyClassExp30 = getJellyBonus(account, 30);
  const jellyClassExp62 = getJellyBonus(account, 62);

  // Research grid 130, 131, 132, 152
  const researchGrid130 = getResearchGridBonus(account, 130, 0);
  const researchGrid131 = getResearchGridBonus(account, 131, 0);
  const researchGrid132 = getResearchGridBonus(account, 132, 0);
  const researchGrid152 = getResearchGridBonus(account, 152, 0);
  const researchGridTotal = researchGrid130 + researchGrid131 + researchGrid132 + researchGrid152;

  // Sticker, superbit 63 (Experienced Gamer), zenith market 9, companion 50 (Santa Snake)
  const stickerBonus = getStickerBonus(account, 0);
  const superbit63 = isSuperbitUnlocked(account, 'Experienced_Gamer')?.unlocked ? 1 : 0;
  const zenithMarketBonus = getZenithBonus(account, 9);
  const comp50 = isCompanionBonusActive(account, 50) ? account?.companions?.list?.at(50)?.bonus : 0;
  // game: (1 + (min(0.5, Companions(128)) + 0.25 * CompLV2(128))) - Baby Troll, 1.50x base and
  // 1.75x once its Pet Mart+ upgrade is owned. Both halves were missing; the upgrade half alone
  // would have read 1.25x, so the whole factor is added rather than just the new term.
  const comp128 = isCompanionBonusActive(account, 128) ? account?.companions?.list?.at(128)?.bonus : 0;
  const babyTrollLvl2 = isCompanionLvl2Active(account, 128) ? 1 : 0;
  const babyTrollMulti = 1 + (Math.min(0.5, comp128) + 0.25 * babyTrollLvl2);
  const santaSnakeMulti = Math.max(1, Math.min(1.01, 1 + comp50 / 2500));
  // game: "Breeding:PetArenaCrucBonus" (15) and "MenagerieStuff:BoostQTY" (23), between Mr Pig and Crystal Glunko
  // 2.3.550 cut it from 20 to 0.2: a 1.2x multiplier, not 21x
  const crucibleClassExp = 0.2 * getPetArenaCrucBonus(account, 15);
  const menagerieClassExp = getMenagerieBoost(account, 23);

  expGainLUK5 *= Math.max(1,
    (1 + 9 * comp37)
    * (1 + comp33)
    * (1 + 4 * comp160)
    * (1 + comp32)
    * (1 + crucibleClassExp)
    * (1 + menagerieClassExp / 100)
    * (1 + 0.4 * comp168)
    * (1 + comp34)
    * (1 + comp145)
    * (1 + jellyClassExp30 / 100)
    * (1 + jellyClassExp62 / 100)
    * babyTrollMulti
    * (1 + researchGridTotal / 100)
    * (1 + stickerBonus / 100)
    * (1 + 0.1 * superbit63)
    * (1 + zenithMarketBonus / 100)
    * santaSnakeMulti);

  // EtcBonuses(84), CardBonusREAL(100), ArcadeBonus(60), Vial 7classexp
  const { value: equipBonus84 } = getStatsFromGear(character, 84, account);
  const classExpMultiCard = getCardBonusByEffect(character?.cards?.equippedCards, 'Class_EXP_Multi');
  const arcadeBonus60 = getArcadeBonus(account?.arcade?.shop, 'Class_XP_multi')?.bonus ?? 0;
  const vial7classexp = getVialsBonusByStat(account?.alchemy?.vials, '7classexp');

  // SLAYER_ABOMINATOR ^ totalTitanKills
  const slayerAbominatorTalent = getHighestTalentAcrossCharacters(characters, 'SLAYER_ABOMINATOR', character);
  const totalTitanKills = account?.compass?.totalKilledAbominations ?? 0;

  expGainLUK5 *= (1 + equipBonus84 / 100)
    * (1 + classExpMultiCard / 100)
    * (1 + arcadeBonus60 / 100)
    * (1 + vial7classexp / 100)
    * Math.pow(Math.max(1, slayerAbominatorTalent), totalTitanKills);

  // ArcaneMapMulti(1), SpelunkBigFish(4), DancingCoral(3)
  const arcaneMapMulti = getTesseractMapBonus(account, characters, character, 1) ?? 0;
  const spelunkBigFish = getAdviceFishBonus(account, 4);
  const dancingCoralBonus = getDancingCoralBonus(account, 3, 0);

  // CoralKidUpg(2) ^ max(0, Divinity[25] - 10) where Divinity[25] = unlockedDeities
  const coralKidUpgBonus = getCoralKidUpgBonus(account, 2);
  const godRank = account?.divinity?.godRank ?? 0;
  const coralKidUpgPow = Math.max(0, godRank);

  // CardSetBonuses(0, '12'), BubbaRoG(6)
  const cardSet12Bonus = getCardSetBonus(character, 'CardSet10');
  const celestialSkullMulti = getCelestialSkullBonus(account, CELESTIAL_BONUS.classExp);
  const bubbaRoGBonus = account?.bubba?.bonuses?.expMulti?.bonus ?? 0;

  const fountainClassExpBonus = getFountainBonusTotal(account?.hole?.holesObject, 0, 16);
  // SushiStuff("RoG_BonusQTY", 15) - Tobiko Temaki
  const sushiClassExpBonus = getSushiBonus(account, 15);
  // StampBonusOfTypeX("classxp") (Gud EXP Stamp): its own multiplier since 2.3.564, before an ExpGainLUK6 addend
  const stampClassXP = getStampsBonusByStat(account, 'classxp');
  // 5 * Dreamstuff("CloudBonus", 70) - equinox challenge "Reach LV. 100 for any Palette Colour in Gaming"
  const equinoxClassExpMulti = 5 * getCloudBonus(account?.equinox?.challenges, EQUINOX_CLOUD.CLASS_EXP);
  // Royal Statue 3 (CLASS EXP) - returns 0 for accounts with no Royal Guardian. The game appends
  // this factor at the end of the same ExpGainLUK5 chain, right after the Fountain term.
  const royalStatueClassExpBonus = getRoyalStatueBonus(account, 3);
  expGainLUK5 *= (1 + arcaneMapMulti / 100)
    * (1 + spelunkBigFish / 100)
    * (1 + dancingCoralBonus / 100)
    * Math.pow(1 + coralKidUpgBonus / 100, coralKidUpgPow)
    * (1 + cardSet12Bonus / 100)
    * (1 + bubbaRoGBonus / 100)
    * (1 + sushiClassExpBonus / 100)
    * (1 + stampClassXP / 100)
    * (1 + equinoxClassExpMulti / 100)
    * (1 + fountainClassExpBonus / 100)
    * (1 + royalStatueClassExpBonus / 100)
    * celestialSkullMulti;

  // SuperBitType(24) * pow(1.03, spelunk[6].length), Meritocracy(27). 2.3.540 dropped the
  // 5 * (OptionsListAccount[464] - 8) term.
  // game: "ExpMulti" (ExpGainLUK5 max(1, ...) step)
  const superbit24 = isSuperbitUnlocked(account, 'Classy_Discoveries')?.unlocked ? 1 : 0;
  const spelunkRocksFound = account?.spelunking?.discoveriesCount ?? 0;
  const meritocBonus27 = getMeritocracyBonus(account, 27);

  const classyDiscoveriesMulti = Math.max(1,
    Math.pow(1.03, spelunkRocksFound)
    * superbit24
    * (1 + meritocBonus27 / 100));
  expGainLUK5 *= classyDiscoveriesMulti;

  // ExpGainLUK6 - additional additive
  const cardLvSpringEvent = account?.cards?.['springEvent1']?.stars ?? 0;
  // 2 * CardLv("xmasEvent5"), the Giftmas 2026 card (2.3.564)
  const cardLvXmasEvent5 = account?.cards?.['xmasEvent5']?.stars ?? 0;
  const comp3 = isCompanionBonusActive(account, 3) ? account?.companions?.list?.at(3)?.bonus : 0;
  const comp50Additive = isCompanionBonusActive(account, 50) ? account?.companions?.list?.at(50)?.bonus : 0;
  const shimmerBonus = (account?.accountOptions?.[OPT.shimmerClassExpLevel] ?? 0) * (account?.islands?.allShimmerBonus ?? 0);
  const goldenFoodBonus = getGoldenFoodBonus('Golden_Nigiri', character, account, characters);
  const owlBonus = getOwlBonus(account?.owl?.bonuses, 'Class XP');
  const voteBonus = getVoteBonus(account, 15) || 0;
  const monumentBonus = getMonumentBonus({ holesObject: account?.hole?.holesObject, t: 1, i: 6 });
  const armorSetBonus = getArmorSetBonus(account, 'IRON_SET');
  const exoticBonusQTY50 = getExoticMarketBonus(account, 50);
  const opt421 = account?.accountOptions?.[OPT.hoopsClassXpBonus] ?? 0;
  const friendBonus1 = getFriendBonus(account, 1);
  const comp47 = isCompanionBonusActive(account, 47) ? account?.companions?.list?.at(47)?.bonus : 0;
  const comp111 = isCompanionBonusActive(account, 111) ? account?.companions?.list?.at(111)?.bonus : 0;
  const buttonBonus = getButtonBonus(account, 8);

  const expGainLUK6 = 2 * cardLvSpringEvent
    + 2 * cardLvXmasEvent5
    + (comp3 + comp50Additive
      + (shimmerBonus
        + (goldenFoodBonus
          + (owlBonus
            + (voteBonus
              + (monumentBonus
                + (expGainLUK4
                  + (armorSetBonus
                    + (exoticBonusQTY50
                      + (opt421
                        + (friendBonus1
                          + (comp47 + comp111 + buttonBonus))))))))))));

  // Additive bonuses in the main chain (EtcBonuses('4') + ...)
  const forthTalentBonus = getTalentBonus(character?.flatTalents, 'LUCKY_CHARMS');
  const luckExpGain = expGainLUK * (1 + forthTalentBonus / 100) / 1.8;
  const { value: equipBonus78, newBreakdown: equipBonusBreakdown78 } = getStatsFromGear(character, 78, account);
  const { value: equipBonus4, newBreakdown: equipBonusBreakdown4 } = getStatsFromGear(character, 4, account);
  const obolsBonus4 = getEtcObolsBonus(character, account, 4);
  const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Box_of_Unwanted_Stats', 2);
  const foodBonus = getFoodBonus(character, account, 'ClassEXP', true)
  const starSignBonus = getStarSignBonus(character, account, 'Class_EXP_Gain');
  const vialBonus = getVialsBonusByStat(account?.alchemy?.vials, 'MonsterEXP');
  const bubbleBonus = getBubbleBonus(account, 'GRIND_TIME', false);
  const cardBonus = getCardBonusByEffect(character?.cards?.equippedCards, cardBonuses[44]);
  const statueBonus = getStatueBonus(account, 10, character?.flatTalents);
  const starTalent = getTalentBonus(character?.flatStarTalents, 'JUST_EXP');
  const shrineBonus = getShrineBonus(account?.shrines, 5, character?.mapIndex, account.cards, account?.sailing?.artifacts);
  const saltLickBonus = getSaltLickBonus(account?.saltLick, 3);
  const prayerBonus1 = getPrayerBonusAndCurse(character?.activePrayers, 'Big_Brain_Time', account)?.bonus
  const prayerBonus2 = getPrayerBonusAndCurse(character?.activePrayers, 'Unending_Energy', account)?.bonus
  const prayerBonus3 = getPrayerBonusAndCurse(character?.activePrayers, 'The_Royal_Sampler', account)?.curse
  const flurboBonus = getDungeonFlurboStatBonus(account?.dungeons?.upgrades, 'Class_Exp');
  const achievement1 = getAchievementStatus(account?.achievements, 57);
  const achievement2 = getAchievementStatus(account?.achievements, 357);
  const achievement3 = getAchievementStatus(account?.achievements, 61);
  const achievement4 = getAchievementStatus(account?.achievements, 124);
  const achievement5 = getAchievementStatus(account?.achievements, 188);
  const arcadeBonus12 = getArcadeBonus(account?.arcade?.shop, 'Class_EXP_gain')?.bonus ?? 0;
  const sigilBonus = getSigilBonus(account?.alchemy?.p2w?.sigils, 'METAL_EXTERIOR');
  const achievement6 = getAchievementStatus(account?.achievements, 286);
  const shinyBonus = getShinyBonus(account?.breeding?.pets, 'Class_EXP');
  const msaBonus = account?.msaTotalizer?.classExp?.value ?? 0;
  const talentBonus4 = getHighestTalentAcrossCharacters(characters, 'EXP_CULTIVATION', character);
  const passiveCardBonus = getCardBonusByEffect(account?.cards, 'Class_EXP_(Passive)')

  // WorkbenchStuff('AdditionExtraEXPnDR')
  const talentBonus3 = getHighestTalentAcrossCharacters(characters, 'ARCHLORD_OF_THE_PIRATES', character);
  const workbenchBonus = 1 + talentBonus3 * lavaLog(account?.accountOptions?.[OPT.plunderousKills] ?? 0) / 100;

  const value = workbenchBonus
    * (1 + expGainLUK3 / 100)
    * expGainLUK5
    * (1 + equipBonus78 / 100)
    * (luckExpGain
      + (equipBonus4 + obolsBonus4 +
        (postOfficeBonus
          + (foodBonus
            + starSignBonus
            + (vialBonus
              + (bubbleBonus
                + (cardBonus
                  + (expGainLUK2
                    + (statueBonus +
                      (starTalent
                        + (shrineBonus
                          + (saltLickBonus
                            + (prayerBonus1
                              + (prayerBonus2
                                - prayerBonus3
                                + flurboBonus
                                + (achievement1
                                  + 20 * achievement2
                                  + (3 * achievement3 + (2 * achievement4
                                    + (5 * achievement5 + (arcadeBonus12 +
                                      (sigilBonus +
                                        (25 * achievement6
                                          + (shinyBonus
                                            + (msaBonus
                                              + (talentBonus4
                                                + (passiveCardBonus
                                                  + expGainLUK6))))))))))))))))))))))))/ 100 + 1);

  const tree = [
    productGroup(NUMBERED_GROUP, [
      multiplier('Workbench (Siege Breaker)', workbenchBonus),
      additiveGroup(NUMBERED_GROUP, [
        percent('Bundle (bun_q)', bundleBonus),
        percent('Superbit (Noobie Gains)', superbitApplied ? superbitBonus : 0)
      ]),
      multiplier('Talent (Shiny Medallions)', hasMedallion?.acquired ? Math.max(1, shinyMedallionTalent) : 1),
      multiplier(companionLineName(37), 1 + 9 * comp37),
      multiplier(companionLineName(33), 1 + comp33),
      multiplier(companionLineName(160), 1 + 4 * comp160),
      multiplier(companionLineName(32), 1 + comp32),
      multiplier('Crucible', 1 + crucibleClassExp),
      multiplier('Menagerie', 1 + menagerieClassExp / 100),
      multiplier(companionLineName(168), 1 + 0.4 * comp168),
      multiplier(companionLineName(34), 1 + comp34),
      multiplier(companionLineName(145), 1 + comp145),
      productGroup('Jelly Operator', [
        multiplier('Jelly Operator (30)', 1 + jellyClassExp30 / 100),
        multiplier('Jelly Operator (62)', 1 + jellyClassExp62 / 100)
      ]),
      multiplier(companionLineName(128), babyTrollMulti),
      multiplier('Research Grid', 1 + researchGridTotal / 100),
      multiplier('Sticker', 1 + stickerBonus / 100),
      multiplier('Superbit (Experienced Gamer)', 1 + 0.1 * superbit63),
      multiplier('Zenith Market', 1 + zenithMarketBonus / 100),
      multiplier(companionLineName(50), santaSnakeMulti, { note: 'Capped at ×1.01' }),
      multiplier('Class EXP Multi Equip', 1 + equipBonus84 / 100),
      multiplier('Card (Class EXP Multi)', 1 + classExpMultiCard / 100),
      multiplier('Arcade (Class XP Multi)', 1 + arcadeBonus60 / 100),
      multiplier('Vial (Class EXP)', 1 + vial7classexp / 100),
      multiplier('Talent (Slayer Abominator)', Math.pow(Math.max(1, slayerAbominatorTalent), totalTitanKills)),
      multiplier('Arcane Map Multi', 1 + arcaneMapMulti / 100),
      multiplier('Spelunk (Big Fish)', 1 + spelunkBigFish / 100),
      multiplier('Dancing Coral', 1 + dancingCoralBonus / 100),
      multiplier('Coral Kid Upgrade', Math.pow(1 + coralKidUpgBonus / 100, coralKidUpgPow)),
      multiplier('Card Set (Shimmerfin Deep)', 1 + cardSet12Bonus / 100),
      multiplier('Celestial Skulls', celestialSkullMulti),
      multiplier('Bubba (RoG)', 1 + bubbaRoGBonus / 100),
      multiplier('Sushi (Tobiko Temaki)', 1 + sushiClassExpBonus / 100),
      multiplier(getStampLineName(account, { stat: 'classxp' }), 1 + stampClassXP / 100),
      multiplier('Equinox Multi', 1 + equinoxClassExpMulti / 100),
      multiplier('Fountain', 1 + fountainClassExpBonus / 100),
      multiplier('Royal Statue', 1 + royalStatueClassExpBonus / 100),
      multiplier('Classy Discoveries', classyDiscoveriesMulti),
      additiveGroup('Class EXP multi gear', [gearGroup(equipBonusBreakdown78)])
    ]),
    additiveGroup(NUMBERED_GROUP, [
      percent('Luck', 100 * luckExpGain, { note: 'Boosted by the Lucky Charms talent' }),
      gearGroup(equipBonusBreakdown4),
      percent('Obols', obolsBonus4),
      percent('Post Office', postOfficeBonus),
      percent('Food', foodBonus),
      percent('Star Sign', starSignBonus),
      percent('Vials', vialBonus),
      percent(bubbleLineName('GRIND_TIME'), bubbleBonus),
      percent('Cards', cardBonus),
      percent('Card Set', cardSetBonus),
      percent('Card Set (0)', cardSet0Bonus),
      percent('Spring Event Card', 2 * cardLvSpringEvent),
      percent('Giftmas Event Card', 2 * cardLvXmasEvent5),
      percent('Passive Card Bonus', passiveCardBonus),
      percent('Merit (Tasks)', isLowestLevel ? meritBonus : 0),
      percent('Upgrade Vault', (isLowestLevel ? upgradeVaultBonus : 0) + upgradeVaultBonus2 + vault35Bonus),
      percent('Meals (Clexp)', mealsClexpBonus),
      percent('Weekly Boss', account?.weeklyBossesRaw?.c ? weeklyBossBonus : 0),
      percent('Level Bonus', levelBonus),
      percent('God (Omniphau)', minorGodBonus),
      percent('Statue', statueBonus),
      percent('Star Talent', starTalent),
      percent('Shrine', shrineBonus),
      percent('Salt Lick', saltLickBonus),
      percent('Prayers', prayerBonus1 + prayerBonus2 - prayerBonus3),
      percent('Dungeon (Flurbo)', flurboBonus),
      percent('Achievements', achievement1 + 20 * achievement2 + 3 * achievement3 + 2 * achievement4
        + 5 * achievement5 + 25 * achievement6),
      percent('Arcade', arcadeBonus12),
      percent('Sigil', sigilBonus),
      percent('Shiny', shinyBonus),
      percent('MSA Totalizer', msaBonus),
      percent('EXP Cultivation', talentBonus4),
      percent(companionLineName(3), comp3),
      percent(companionLineName(50), comp50Additive),
      percent(companionLineName(47), comp47),
      percent(companionLineName(111), comp111),
      percent('Island Shimmer', shimmerBonus),
      percent('Golden Food', goldenFoodBonus),
      percent('Owl', owlBonus),
      percent('Vote', voteBonus),
      percent('Monument', monumentBonus),
      percent('Compass', compassBonus),
      percent('Schematic', schematicBonus + schematicBonus2),
      percent('Summoning', winnerBonus),
      percent('Grimoire', grimoireBonus),
      percent('Iron Set', armorSetBonus),
      percent('Exotic Market', exoticBonusQTY50),
      percent('Account Option (421)', opt421),
      percent('Friend Bonus', friendBonus1),
      percent('The Button', buttonBonus)
    ])
  ];

  return {
    value,
    breakdown: createBreakdown('Class EXP multi', notateExpMulti(value), tree),
    expression: `workbenchBonus
* (1 + (
    ${superbitApplied ? 'superbit + ' : ''}${hasBundle ? 'bundleBonus' : ''}
) / 100)
* shinyMedallion
* companions * researchGrid * sticker * experiencedGamer * zenithMarket * santaSnakeMulti
* classExpMultiEquip * arcadeClassXPMulti * vialClassExp * slayerAbominator
* arcaneMapMulti * spelunkBigFish * dancingCoral * coralKidUpg * cardSet12 * bubbaRoG
* sushiClassExp * stampClassXp * equinoxClassExpMulti * fountainClassExp * royalStatueBonus * celestialSkulls * classyDiscoveries
* (1 + classExpMultiEquip / 100)
* (
    luckMulti * (1 + luckyCharmTalentBonus / 100) / 1.8
    + (
        xpFromMonstersEquip
        + postOfficeBonus
        + foodBonus
        + starSignBonus
        + vialBonus
        + bubbleBonus
        + cardBonus
        + omniphauGodBonus
        + expCardSet
        + statueBonus
        + starTalent
        + shrineBonus
        + saltLickBonus
        + prayerBonus1
        + (prayerBonus2 - prayerBonus3)
        + flurboBonus
        + achievement1
        + 20 * achievement2
        + (3 * achievement3)
        + (2 * achievement4)
        + (5 * achievement5)
        + arcadeBonus
        + sigilBonus
        + 25 * achievement6
        + shinyBonus
        + msaBonus
        + talentBonus4
        + passiveCardBonus
        + springEventCard + xmasEventCard + wispy + santaSnake + shimmerBonus + goldenFood
        + owlBonus + voteBonus + monumentBonus + compassBonus + schematicBonus
        + winnerBonus + grimoireBonus + upgradeVault + armorSetBonus
        + exoticMarket + opt421 + friendBonus + jigglelord + obolbrine
        + cardSet0Bonus + levelBonus + mealsClexp + meritBonus
    ) / 100 + 1
)`
  };
}

// The lab chip only lifts drop rate up to this
const DR_CHIP_CAP = 5;
// bun_v adds this before Siege Breaker multiplies, bun_p multiplies after it
const DR_BUNDLE_FLAT = 2;
const DR_BUNDLE_MULTI = 1.2;
const DR_NINJA_MASTERY_FLAT = 0.3;

// Account-wide displays that read the active character's Drop_Rarity use the best character's
export const getHighestDropRate = (account: any, characters: any[]): number => (characters ?? [])
  .reduce((best, character) => Math.max(best, getDropRate(character, account, characters)?.dropRate || 0), 1);

export const getDropRate = (character: any, account: any, characters: any) => {
  // game: "Drop_Rarity"
  // luck defaults to 0 for the same reason as getClassExpMulti above - undefined luck breaks the
  // `luck < 1e3` branch check (always false) and falls through to a NaN-producing formula.
  const { luck = 0 } = character?.stats || {};
  const luckMulti = getStatCurveValue(luck);
  const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Non_Predatory_Loot_Box', 0);
  const robbingHoodTalentBonus = getTalentBonus(character?.flatTalents, 'ROBBINGHOOD');
  const lootyCurseTalentBonus = getTalentBonus(character?.flatTalents, 'CURSE_OF_MR_LOOTY_BOOTY');
  const bossBattleTalentBonus = getTalentBonus(character?.flatStarTalents, 'BOSS_BATTLE_SPILLOVER');
  const obols = getEtcObolsBonus(character, account, 2);
  const { value: dropRateBonuses, newBreakdown: newDropRateBonusesBreakdown } = getStatsFromGear(character, 2, account);
  // game: EtcBonuses(102), "% Drop Chance": the wording rolls on keychains and obols use, added to the drop rate ones
  const obolsDropChance = getEtcObolsBonus(character, account, 102);
  const { value: dropChanceBonuses, newBreakdown: newDropChanceBonusesBreakdown } = getStatsFromGear(character, 102, account);
  const bubbleBonus = getBubbleBonus(account, 'DROPPIN_LOADS', false);
  const cardBonus = getCardBonusByEffect(character?.cards?.equippedCards, 'Total_Drop_Rate');
  const cardMulti = getCardBonusByEffect(character?.cards?.equippedCards, 'Drop_Rate_Multi');
  const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 10);
  const cardSetBonus = character?.cards?.cardSet?.rawName === 'CardSet26' || character?.cards?.cardSet?.rawName === 'CardSet25'
    ? character?.cards?.cardSet?.bonus
    : 0;
  const shrineBonus = getShrineBonus(account?.shrines, 4, character?.mapIndex, account?.cards, account?.sailing?.artifacts);
  const prayerBonus = getPrayerBonusAndCurse(character?.activePrayers, 'Midas_Minded', account)?.bonus
  const sigilBonus = getSigilBonus(account?.alchemy?.p2w?.sigils, 'TROVE');
  const shinyBonus = getShinyBonus(account?.breeding?.pets, 'Drop_Rate');
  const starSignBonus = getStarSignBonus(character, account, 'Drop_Rate');
  const stampBonus = getStampsBonusByEffect(account, '+{%_Drop_Rate');
  const thirdTalentBonus = getHighestTalentAcrossCharacters(characters, 'ARCHLORD_OF_THE_PIRATES', character);
  const extraDropRate = 1 + thirdTalentBonus * lavaLog(account?.accountOptions?.[OPT.plunderousKills] ?? 0) / 100;
  const companionDropRate = isCompanionBonusActive(account, 3) ? account?.companions?.list?.at(3)?.bonus : 0;
  const secondCompanionDropRate = isCompanionBonusActive(account, 22) ? account?.companions?.list?.at(22)?.bonus : 0;
  const fourthCompanionDropRate = isCompanionBonusActive(account, 50) ? account?.companions?.list?.at(50)?.bonus : 0;
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Drop_Rate')?.bonus ?? 0;
  const equinoxDropRateBonus = getEquinoxBonus(account?.equinox?.upgrades, 'Faux_Jewels');
  const chipBonus = getPlayerLabChipBonus(character, account, 3);
  const summoningBonus = getWinnerBonus(account, '+{% Drop Rate');
  const achievementBonus = getAchievementStatus(account?.achievements, 377);
  const secondAchievementBonus = getAchievementStatus(account?.achievements, 381);
  const goldenFoodBonus = getGoldenFoodBonus('Golden_Cake', character, account, characters);
  // Each passive drop-rate card group is capped on its own, so they cannot collapse into one
  // summed effect lookup - and one cap spans caveC and caveD together.
  const dropRateCardLv = (rawName: string) => getCardLevel(account?.cards, rawName);
  const passiveCardBonus =
    Math.min(1.5 * dropRateCardLv('mini5a'), 10)
    + Math.min(4 * dropRateCardLv('caveC') + 6 * dropRateCardLv('caveD'), 100)
    + Math.min(2 * dropRateCardLv('anni4Event1'), 20)
    + Math.min(3 * dropRateCardLv('luckEvent1'), 25);
  const tomeBonus = account?.tome?.bonuses?.[2]?.bonus ?? 0;
  const tomeMulti = account?.tome?.bonuses?.[7]?.bonus ?? 0;
  const owlBonus = getOwlBonus(account?.owl?.bonuses, 'Drop Rate');
  const landRankBonus = getLandRank(account?.farming?.ranks, 9, characters, character);
  const voteBonus = getVoteBonus(account, 27);
  const schematicBonus = getSchematicBonus({ holesObject: account?.hole?.holesObject, t: 46, i: 0 });
  const secondSchematicBonus = getSchematicBonus({ holesObject: account?.hole?.holesObject, t: 82, i: 20 });
  const grimoireBonus = getGrimoireBonus(account?.grimoire?.upgrades, 44);
  const upgradeVaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 18);
  const cropDepotBonus = account?.farming?.cropDepot?.dropRate?.value ?? 0;
  const measurementBonus = getMeasurementBonus({
    holesObject: account?.hole?.holesObject,
    accountData: account,
    t: 15
  });
  const monumentBonus = getMonumentBonus({ holesObject: account?.hole?.holesObject, t: 2, i: 6 });
  const emperorBonus = getEmperorBonus(account, 11);
  const armorSetBonus = getArmorSetBonus(account, 'EFAUNT_SET');
  const exoticMarketBonus = getExoticMarketBonus(account, 59);
  const legendTalentBonus = getLegendTalentBonus(account, 1);
  const friendBonus = getFriendBonus(account, 3);
  const spelunkingBonus = getSpelunkingBonus(account, 50);
  const researchGridBonus = getResearchGridBonus(account, 173, 0);
  const fifthCompanionDropRate = isCompanionBonusActive(account, 111) ? account?.companions?.list?.at(111)?.bonus : 0;
  const sixthCompanionDropRate = isCompanionBonusActive(account, 158) ? account?.companions?.list?.at(158)?.bonus : 0;
  // Mama Troll (companion 132) is read twice by the game: once additively (+100) and once as a
  // multiplier, where min(0.5, bonus) clamps the same 100 down to the advertised 1.50x.
  const mamaTrollDropRate = isCompanionBonusActive(account, 132) ? account?.companions?.list?.at(132)?.bonus : 0;
  // Pet Mart+ upgrade for Mama Troll: a flat +0.2 added inside the same multiplier, outside the
  // min(0.5, ...) clamp, so the upgraded companion reaches 1.70x instead of the base 1.50x cap.
  const mamaTrollLvl2 = isCompanionLvl2Active(account, 132) ? 1 : 0;
  // game: GetTalentNumber(1, 239) * RoyalG("TotalStatz", 0, 0) - Royal Guardian GRADED_RATE,
  // "+{% Drop Rate per Resource Grade across all worlds"; TotalStatz(0) is the sum of RoyalG[5],
  // the resource node grades. 0 for every non-Royal-Guardian character, matching the game.
  const gradedRateTalentBonus = getTalentBonus(character?.flatTalents, 'GRADED_RATE');
  const royalNodeGrades = account?.royalGuardian?.outpostStats?.totalNodeLevels ?? 0;
  const gradedRateDropRate = gradedRateTalentBonus * royalNodeGrades;

  const additive =
    robbingHoodTalentBonus +
    postOfficeBonus +
    (dropRateBonuses + obols + dropChanceBonuses + obolsDropChance) +
    bubbleBonus +
    cardBonus +
    lootyCurseTalentBonus +
    starSignBonus +
    guildBonus +
    cardSetBonus +
    shrineBonus +
    prayerBonus +
    sigilBonus +
    shinyBonus +
    arcadeBonus +
    companionDropRate +
    fourthCompanionDropRate +
    stampBonus +
    (bossBattleTalentBonus * (account?.accountOptions?.[OPT.weeklyBossBestSkulls] ?? 0)) +
    equinoxDropRateBonus +
    summoningBonus +
    tomeBonus +
    passiveCardBonus +
    goldenFoodBonus +
    (6 * achievementBonus + 4 * secondAchievementBonus) +
    owlBonus +
    landRankBonus +
    voteBonus +
    schematicBonus +
    cropDepotBonus +
    grimoireBonus +
    upgradeVaultBonus +
    measurementBonus +
    secondCompanionDropRate +
    secondSchematicBonus +
    monumentBonus +
    emperorBonus +
    armorSetBonus +
    exoticMarketBonus +
    friendBonus +
    legendTalentBonus +
    spelunkingBonus +
    researchGridBonus +
    fifthCompanionDropRate +
    sixthCompanionDropRate +
    gradedRateDropRate +
    mamaTrollDropRate;

  const dropRateBeforeChip = 1.4 * luckMulti + additive / 100 + 1;
  let dropRate = dropRateBeforeChip;
  if (dropRate < DR_CHIP_CAP && chipBonus > 0) {
    dropRate = Math.min(DR_CHIP_CAP, dropRate + chipBonus / 100);
  }
  let final = dropRate;

  const hasAnotherDrBundle = isBundlePurchased(account, 'bun_v');
  if (hasAnotherDrBundle) {
    final += DR_BUNDLE_FLAT;
  }

  // "AdditionExtraEXPnDR"
  final *= extraDropRate;

  const ninjaMasteryDropRate = account?.accountOptions?.[OPT.ninjaMasteryTier] >= 1;
  if (ninjaMasteryDropRate) {
    final += DR_NINJA_MASTERY_FLAT;
  }

  const hasDrBundle = isBundlePurchased(account, 'bun_p');
  if (hasDrBundle) {
    final *= DR_BUNDLE_MULTI
  }

  // Multiplicative chain (matches game order)
  const tesseractMapBonus = getTesseractMapBonus(account, characters, character, 0);
  const glimboGridLevel = getResearchGridBonus(account, 168, 0);
  const glimboDRmulti = glimboGridLevel >= 1 ? 1 + getResearchGridBonus(account, 168, 2) / 100 : 1;
  const mineheadBonusQTY0 = getMineheadBonusQTY(account, 0);
  const { value: dropChanceEquip2, newBreakdown: newDropChanceEquip2Breakdown } = getStatsFromGear(character, 99, account);
  const charmBonus = getCharmBonus(account, 'Cotton_Candy');
  const { value: equipmentDrMulti, newBreakdown: newEquipmentDrMultiBreakdown } = getStatsFromGear(character, 91, account);
  const thirdCompanionDropRate = isCompanionBonusActive(account, 26) ? account?.companions?.list?.at(26)?.bonus : 0;
  const seventhCompanionDropRate = isCompanionBonusActive(account, 160) ? account?.companions?.list?.at(160)?.bonus : 0;
  // Crystal Glunko (companion 168) - account-wide 1.30x, distinct from the Crystal Glunko Cove
  // multiplier, which only applies while standing in cavern 18 and so is not part of this stat.
  const crystalGlunkoDropRate = isCompanionBonusActive(account, 168) ? account?.companions?.list?.at(168)?.bonus : 0;
  // SushiStuff("RoG_BonusQTY", 48) - Unagi Nigiri
  const sushiDropRateBonus = getSushiBonus(account, 48);
  const jellyDropRateBonus = getJellyBonus(account, 14);
  // 5 * Dreamstuff("CloudBonus", 69) - equinox challenge "Acquire at least 10 Megaflesh from Bubba the Seal"
  const equinoxDropRateMulti = 5 * getCloudBonus(account?.equinox?.challenges, EQUINOX_CLOUD.DROP_RATE);
  const vialDrMulti = getVialsBonusByStat(account?.alchemy?.vials, '7drMulto');
  // Royal Statue 1 (DROP RATE) - returns 0 for accounts with no Royal Guardian. The game inserts
  // this factor right after ArcaneMapMulti_bon in this same chain, before CardBonusREAL(101).
  const royalStatueDropRateBonus = getRoyalStatueBonus(account, 1);
  // FamBonusQTYs[32]: the DNSM key is 2 * classIndex, so 32 is classFamilyBonuses[16],
  // "+{% DROP RATE MULTIPLIER" - the Royal Guardian class family bonus, as the played character sees it.
  const familyDropRateMulti = getCharacterFamilyBonus(character, CLASSES.Royal_Guardian);
  // game: "MenagerieStuff:BoostQTY" (24), right after the Royal Statue in the Drop_Rarity chain
  const menagerieDropRateBonus = getMenagerieBoost(account, 24);

  // What the game multiplies on last, in its order. The value and the breakdown both read this list.
  const finalMultipliers = [
    multiplier('Tesseract Map', 1 + (tesseractMapBonus || 0) / 100),
    multiplier('Royal Statue', 1 + royalStatueDropRateBonus / 100),
    multiplier('Menagerie', 1 + menagerieDropRateBonus / 100),
    multiplier('Card Multi', 1 + cardMulti / 100),
    multiplier('Royal Guardian family', 1 + familyDropRateMulti / 100),
    multiplier('Crystal Glunko', 1 + 0.3 * crystalGlunkoDropRate),
    multiplier('Mama Troll', 1 + (Math.min(0.5, mamaTrollDropRate) + 0.2 * mamaTrollLvl2)),
    additiveGroup('World 7 bonuses', [
      percent('Sushi (Unagi Nigiri)', sushiDropRateBonus),
      percent('Jelly Operator', jellyDropRateBonus)
    ]),
    multiplier('Celestial Skulls', getCelestialSkullBonus(account, CELESTIAL_BONUS.dropRate)),
    multiplier('Glimbo DR', Math.max(1, glimboDRmulti)),
    multiplier('Tome Multi', 1 + tomeMulti / 100),
    additiveGroup('Bonus drop rate gear', [gearGroup(newDropChanceEquip2Breakdown)]),
    multiplier('Minehead', 1 + mineheadBonusQTY0 / 100),
    multiplier('Equinox Multi', 1 + equinoxDropRateMulti / 100),
    multiplier('Pristine Charm', 1 + charmBonus / 100),
    additiveGroup('Drop rate multi gear', [gearGroup(newEquipmentDrMultiBreakdown)]),
    multiplier('DR Vial', 1 + vialDrMulti / 100),
    // Only Mallay is capped: the Glunko next to it has no cap
    multiplier('Mallay', Math.min(1.3, 1 + thirdCompanionDropRate), { note: 'Max ×1.3' }),
    multiplier('Glunko The Massive', 1 + 0.5 * seventhCompanionDropRate),
    multiplier('Santa Snake', Math.max(1, Math.min(1.01, 1 + fourthCompanionDropRate / 2500)), { note: 'Max ×1.01' })
  ];
  final = finalMultipliers.reduce((product: number, node) => product * evaluateBreakdownNode(node), final);

  // The bundle's flat 2 lands after the chip's cap and before Siege Breaker, so it sits with the additive lines
  const breakdown = createBreakdown('Drop Rate', notateNumber(final, 'ThreeDecimals'), [
    sumGroup('Base drop rate', [
      productGroup(NUMBERED_GROUP, [
        additiveGroup(NUMBERED_GROUP, [
          percent('Luck', 140 * luckMulti),
          percent('Talents', robbingHoodTalentBonus + lootyCurseTalentBonus
            + bossBattleTalentBonus * (account?.accountOptions?.[OPT.weeklyBossBestSkulls] ?? 0)),
          percent('Post Office', postOfficeBonus),
          gearGroup(newDropRateBonusesBreakdown),
          gearGroup(newDropChanceBonusesBreakdown),
          percent('Obols', obols + obolsDropChance),
          percent(bubbleLineName('DROPPIN_LOADS'), bubbleBonus),
          percent('Cards', cardBonus + cardSetBonus + passiveCardBonus),
          percent('Shrine', shrineBonus),
          percent('Prayers', prayerBonus),
          percent('Sigil', sigilBonus),
          percent('Shiny', shinyBonus),
          percent('Arcade', arcadeBonus),
          percent('Starsign', starSignBonus),
          percent('Guild', guildBonus),
          percent('Crystal Custard', companionDropRate),
          percent('Quenchie', secondCompanionDropRate),
          percent('Santa Snake', fourthCompanionDropRate),
          percent('Clammie', fifthCompanionDropRate),
          percent('Lucky Slug', sixthCompanionDropRate),
          ownTalentLine(character, 'GRADED_RATE', percent('Graded Rate (Royal Guardian)', gradedRateDropRate)),
          percent('Mama Troll', mamaTrollDropRate),
          percent('Equinox', equinoxDropRateBonus),
          getStampNode(account, { effect: '+{%_Drop_Rate' }, stampBonus),
          percent('Tome', tomeBonus),
          percent('Owl', owlBonus),
          percent('Summoning', summoningBonus),
          percent('Golden food', goldenFoodBonus),
          percent('Achievements', 6 * achievementBonus + 4 * secondAchievementBonus),
          percent('Land rank', landRankBonus),
          percent('Vote', voteBonus),
          percent('Schematics', schematicBonus + secondSchematicBonus),
          percent('Grimoire', grimoireBonus),
          percent('Upgrade vault', upgradeVaultBonus),
          percent('Crop Depot', cropDepotBonus),
          percent('Monument', monumentBonus),
          percent('Measurement', measurementBonus),
          percent('Emperor', emperorBonus),
          percent('Efaunt set', armorSetBonus),
          percent('Exotic market', exoticMarketBonus),
          percent('Friend', friendBonus),
          percent('Legend talent', legendTalentBonus),
          percent('Spelunking', spelunkingBonus),
          percent('Research', researchGridBonus),
          percent('Chip', 100 * (dropRate - dropRateBeforeChip), { note: `Only up to ×${DR_CHIP_CAP}` }),
          percent('Gem Bundle2', hasAnotherDrBundle ? 100 * DR_BUNDLE_FLAT : 0)
        ]),
        multiplier('Siege Breaker', extraDropRate)
      ]),
      flat('Ninja Mastery', ninjaMasteryDropRate ? DR_NINJA_MASTERY_FLAT : 0)
    ]),
    productGroup(NUMBERED_GROUP, [
      multiplier('Gem Bundle', hasDrBundle ? DR_BUNDLE_MULTI : 1),
      ...finalMultipliers
    ])
  ]);


  return {
    dropRate: final,
    breakdown,
    expression: `let dropRate = 1.4 * luckMulti
  + (
    robbingHoodTalentBonus
    + postOfficeBonus
    + (dropRateBonuses + obols)
    + bubbleBonus
    + cardBonus
    + lootyCurseTalentBonus
    + starSignBonus
    + guildBonus
    + cardSetBonus
    + shrineBonus
    + prayerBonus
    + sigilBonus
    + shinyBonus
    + arcadeBonus
    + companionDropRate
    + fourthCompanionDropRate
    + stampBonus
    + (bossBattleTalentBonus * accountOptions[OPT.weeklyBossBestSkulls])
    + equinoxDropRateBonus
    + summoningBonus
    + tomeBonus
    + passiveCardBonus
    + goldenFoodBonus
    + (6 * achievementBonus + 4 * secondAchievementBonus)
    + owlBonus
    + landRankBonus
    + voteBonus
    + schematicBonus
    + cropDepotBonus
    + grimoireBonus
    + upgradeVaultBonus
    + measurementBonus
    + secondCompanionDropRate
    + secondSchematicBonus
    + monumentBonus
    + emperorBonus
    + armorSetBonus
    + exoticMarketBonus
    + friendBonus
    + legendTalentBonus
    + spelunkingBonus
    + researchGridBonus
    + fifthCompanionDropRate
    + sixthCompanionDropRate
    + mamaTrollDropRate
  ) / 100 + 1;

if (dropRate < 5 && chipBonus > 0) {
  dropRate = Math.min(5, dropRate + chipBonus / 100);
}

let final = dropRate;

if (hasAnotherDrBundle) {
  final += 2;
}

final *= extraDropRate;

if (ninjaMasteryDropRate) {
  final += 0.3;
}

if (hasDrBundle) {
  final *= 1.2;
}

final *= (1 + tesseractMapBonus / 100)
  * (1 + royalStatueDropRateBonus / 100)
  * (1 + menagerieDropRateBonus / 100)
  * (1 + cardMulti / 100)
  * (1 + 0.3 * crystalGlunkoDropRate)
  * (1 + Math.min(0.5, mamaTrollDropRate))
  * (1 + sushiDropRateBonus / 100)
  * Math.max(1, glimboDRmulti)
  * (1 + tomeMulti / 100)
  * (1 + dropChanceEquip2 / 100)
  * (1 + mineheadBonusQTY0 / 100)
  * (1 + equinoxDropRateMulti / 100);

final *= (1 + charmBonus / 100)
  * (1 + equipmentDrMulti / 100)
  * (1 + vialDrMulti / 100);

final *= Math.max(1, Math.min(1.3, 1 + thirdCompanionDropRate)
  * (1 + 0.5 * seventhCompanionDropRate));
final *= Math.max(1, Math.min(1.01, 1 + fourthCompanionDropRate / 2500));`
  };
}

// game: the MonsterCash label: NotateNumber Big past 1e16 (e notation from 1e21), its own B past 1e10 and M past 1e7
const cashMultiLabel = (value: number) => {
  if (value > 1e16) return gameFill(value, 'Big', { whole: true });
  if (value > 1e10) return `${Math.floor(value / 1e8) / 10}B`;
  if (value > 1e7) return `${Math.floor(value / 1e5) / 10}M`;
  return gameFill(value, 'MultiplierInfo', { whole: true });
};

export const getCashMulti = (character: any, account: any, characters: any, playerInfo?: any) => {
  // ArbitraryCode("MonsterCash")
  // strength/agility/wisdom default to 0: a character with no stats data has none of these
  // stats, not an unknown value - without this, Math.floor(undefined / 250) is NaN and poisons
  // the whole multiplicative chain below.
  const { strength = 0, agility = 0, wisdom = 0 } = character?.stats || {};
  const cashStrBubble = getBubbleBonus(account, 'PENNY_OF_STRENGTH', false, mainStatMap?.[character?.class] === 'strength');
  const cashAgiBubble = getBubbleBonus(account, 'DOLLAR_OF_AGILITY', false, mainStatMap?.[character?.class] === 'agility');
  const cashWisBubble = getBubbleBonus(account, 'NICKEL_OF_WISDOM', false, mainStatMap?.[character?.class] === 'wisdom');
  const mealBonus = getMealsBonusByEffectOrStat(account, null, 'Cash');
  const artifactBonus = isArtifactAcquired(account?.sailing?.artifacts, 'Maneki_Kat')?.bonus ?? 0;
  const arenaWave = account?.accountOptions?.[OPT.highestArenaWave];
  const waveReqs = randomList?.[53];
  const arenaBonusUnlock = +(isArenaBonusActive(arenaWave, waveReqs, 5));
  const secondArenaBonusUnlock = +(isArenaBonusActive(arenaWave, waveReqs, 14));
  // game: MonsterCash divides the friend bonus by 100 since 2.3.564 (before it added the raw percent to the multi)
  const friendBonus = getFriendBonus(account, 5);
  const statueBonus = getStatueBonus(account, 19, character?.flatTalents);
  const labBonus = getLabBonus(account?.lab?.labBonuses, 9);
  const prayerBonus = getPrayerBonusAndCurse(character?.activePrayers, 'Jawbreaker', account)?.bonus;
  const divinityMinorBonus = getAccountMinorDivinityBonus(account, characters, GOD_INDEX.Harriep);
  const vialBonus = getVialsBonusByEffect(account?.alchemy?.vials, null, 'MonsterCash');
  const { value: cashFromGear, newBreakdown: cashFromGearBreakdown } = getStatsFromGear(character, 3, account);
  const cashFromObols = getEtcObolsBonus(character, account, 3)
  const cardBonus = getCardBonusByEffect(character?.cards?.equippedCards, 'Money_from_Monsters');
  // game: 7 * CardLv("w5b1") - Molti's passive, added next to the equipped card bonus.
  const moltiCardBonus = 7 * getCardLevel(account?.cards, 'w5b1');
  const talentBonus = getTalentBonus(character?.flatTalents, 'CHACHING!');
  const flurboBonus = getDungeonFlurboStatBonus(account?.dungeons?.upgrades, 'Monster_Cash');
  // game: ArcadeBonus(10) + ArcadeBonus(11)
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 10)?.bonus ?? 0;
  const secondArcadeBonus = getArcadeBonus(account?.arcade?.shop, 11)?.bonus ?? 0;
  const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Utilitarian_Capsule', 2)
  const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 8);
  // TalentCalc(643) = talent * multikill tiers; TalentCalc(644) = talent * (cookingLv / 10)
  const rawCoinsForCharon = getTalentBonus(character?.flatStarTalents, 'COINS_FOR_CHARON');
  // getMaxDamage records the tiers on the player info it returns, so callers without one still get them.
  const multiKillTiers = (playerInfo ?? getMaxDamage(character, characters, account))?.multiKillTiers ?? 1;
  const coinsForCharonBonus = rawCoinsForCharon * multiKillTiers;
  const cookingLvPer10 = (character?.skillsInfo?.cooking?.level ?? 0) / 10;
  const americanTipperBonus = getTalentBonus(character?.flatStarTalents, 'AMERICAN_TIPPER') * cookingLvPer10;
  const goldFoodBonus = getGoldenFoodBonus('Golden_Bread', character, account, characters)
  const achievementBonus = getAchievementStatus(account?.achievements, 235);
  const secondAchievementBonus = getAchievementStatus(account?.achievements, 350);
  const thirdAchievementBonus = getAchievementStatus(account?.achievements, 376);
  const voteBonus = getVoteBonus(account, 34);
  const kangarooBonus = getKangarooBonus(account?.kangaroo?.bonuses, 'Cash');
  const eventBonus = getEventShopBonus(account, 9);
  const eventBonus2 = getEventShopBonus(account, 20);
  const { value: gearBonusMoney, newBreakdown: gearBonusMoneyBreakdown } = getStatsFromGear(character, 77, account);
  const { value: gearExtraMoney, newBreakdown: gearExtraMoneyBreakdown } = getStatsFromGear(character, 100, account);
  const hasCashBundle = isBundlePurchased(account, 'bun_y') ? 1 : 0;
  const charmBonus = getCharmBonus(account, 'Gumball_Necklace');
  const starTalent = getTalentBonus(character?.flatStarTalents, 'CASH_MONEY');
  const armorSetBonus = getArmorSetBonus(account, 'GOLD_SET');
  const companionBonus = isCompanionBonusActive(account, 24) ? account?.companions?.list?.at(24)?.bonus : 0;
  const companionBonus38 = isCompanionBonusActive(account, 38) ? (account?.companions?.list?.at(38)?.bonus ?? 0) : 0;
  const companionBonus45 = isCompanionBonusActive(account, 45) ? account?.companions?.list?.at(45)?.bonus : 0;
  const companionBonus159 = isCompanionBonusActive(account, 159) ? account?.companions?.list?.at(159)?.bonus : 0;
  const gambitBonus = getGambitBonus(account, 7);
  const dustWalker = getHighestTalentAcrossCharacters(characters, 'DUSTWALKER', character);
  const researchBonus = getResearchGridBonus(account, 149, 0) + getResearchGridBonus(account, 169, 0);
  const cropDepotBonus = account?.farming?.cropDepot?.cash?.value ?? 0;
  // SushiStuff("RoG_BonusQTY", 18) and (…, 37) - both are "}x extra coins dropped by monsters",
  // applied by the game as two separate multipliers rather than one summed term.
  const sushiCashBonus18 = getSushiBonus(account, 18);
  const sushiCashBonus37 = getSushiBonus(account, 37);

  // Vault bonuses - game uses VaultKillzTotal indices
  const vaultKills = account?.upgradeVault?.vaultTotalKills || [];
  const vault34 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 34);
  const vault37 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 37);
  const vault17 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 17);
  const vault2 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 2);
  const vault14 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 14);
  const vault31 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 31);
  const vault70 = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 70);
  const cardsCollected = Object.values(account?.cards || {}).filter((c: any) => c?.amount > 0).length;
  const ninjaExtraCash = account?.accountOptions?.[OPT.hoopsCashBonus] ?? 0;

  const dustWalkerBonus = Math.max(1, dustWalker) * lavaLog(account?.accountOptions?.[OPT.compassTotalDustCollected] ?? 0);
  const bubbles = cashStrBubble * Math.floor(strength / 250)
    + cashAgiBubble * Math.floor(agility / 250)
    + cashWisBubble * Math.floor(wisdom / 250);

  const cashMulti = (1 + bubbles / 100)
    * (1 + Math.min(4, companionBonus))
    * (1 + companionBonus38)
    * (1 + Math.min(4, companionBonus45))
    * (1 + Math.min(4, companionBonus159))
    * (1 + 0.5 * eventBonus)
    * (1 + 0.6 * eventBonus2)
    * (1 + gearBonusMoney / 100)
    * (1 + sushiCashBonus18 / 100)
    * (1 + sushiCashBonus37 / 100)
    * (1 + researchBonus / 100)
    * (1 + gearExtraMoney / 100)
    * (1 + armorSetBonus / 100)
    * (1 + gambitBonus / 100)
    * (1 + (250 * hasCashBundle) / 100)
    * (1 + dustWalkerBonus / 100)
    * (1 + (mealBonus + artifactBonus + kangarooBonus + voteBonus) / 100)
    * (1 + (0.5 * arenaBonusUnlock + friendBonus / 100 + secondArenaBonusUnlock + statueBonus / 100))
    * (1 + (labBonus + vault34 * (vaultKills[8] ?? 0) + vault37 * (account?.alchemy?.totalBubbleLevelsTill100 ?? 0)) / 100)
    * (1 + charmBonus / 100)
    * (1 + prayerBonus / 100)
    * (1 + (divinityMinorBonus + cropDepotBonus) / 100)
    * (1 + (starTalent
      + vialBonus
      + (cashFromGear + cashFromObols)
      + cardBonus
      + moltiCardBonus
      + talentBonus
      + flurboBonus
      + (arcadeBonus + secondArcadeBonus)
      + postOfficeBonus
      + guildBonus * (1 + Math.floor((character?.mapIndex ?? 0) / 50))
      + coinsForCharonBonus
      + americanTipperBonus
      + goldFoodBonus
      + vault17 * lavaLog(account?.accountOptions?.[OPT.vaultOresMined] ?? 0)
      + 5 * achievementBonus
      + 10 * secondAchievementBonus
      + 20 * thirdAchievementBonus
      + vault2
      + vault14 * (vaultKills[4] ?? 0)
      + vault31 * (vaultKills[7] ?? 0)
      + ninjaExtraCash
      + vault70 * cardsCollected) / 100);

  const breakdown = createBreakdown('Cash multi', cashMultiLabel(cashMulti), [
    productGroup(NUMBERED_GROUP, [
      additiveGroup('Cash bubbles', [
        percent('Penny of Strength', cashStrBubble * Math.floor(strength / 250)),
        percent('Dollar of Agility', cashAgiBubble * Math.floor(agility / 250)),
        percent('Nickel of Wisdom', cashWisBubble * Math.floor(wisdom / 250))
      ]),
      multiplier(companionLineName(24), 1 + Math.min(4, companionBonus), { note: 'Max ×5' }),
      multiplier('Coin Drop Multi (38)', 1 + companionBonus38),
      multiplier('Equinox Broadbass', 1 + Math.min(4, companionBonus45), { note: 'Max ×5' }),
      multiplier('Potluck', 1 + Math.min(4, companionBonus159), { note: 'Max ×5' }),
      multiplier('Event shop', 1 + 0.5 * eventBonus),
      multiplier('Event shop 2', 1 + 0.6 * eventBonus2),
      additiveGroup('Bonus money gear', [gearGroup(gearBonusMoneyBreakdown)]),
      multiplier('Sushi (Tobo Twins)', 1 + sushiCashBonus18 / 100),
      multiplier('Sushi (Aji Sashimi)', 1 + sushiCashBonus37 / 100),
      multiplier('Research', 1 + researchBonus / 100),
      additiveGroup('Extra money gear', [gearGroup(gearExtraMoneyBreakdown)]),
      multiplier('Gold set', 1 + armorSetBonus / 100),
      multiplier('Gambit', 1 + gambitBonus / 100),
      multiplier('Bundle', 1 + (250 * hasCashBundle) / 100),
      multiplier('Dust Walker', 1 + dustWalkerBonus / 100),
      additiveGroup(NUMBERED_GROUP, [
        percent('Meal', mealBonus),
        percent('Artifact', artifactBonus),
        percent('Kangaroo', kangarooBonus),
        percent('Vote', voteBonus)
      ]),
      additiveGroup(NUMBERED_GROUP, [
        percent('Pet Arena', 100 * (0.5 * arenaBonusUnlock + secondArenaBonusUnlock)),
        percent('Friend', friendBonus),
        percent('Statues', statueBonus)
      ]),
      additiveGroup(NUMBERED_GROUP, [
        percent('Lab', labBonus),
        percent('Vault Tasks', vault34 * (vaultKills[8] ?? 0)),
        percent('Vault Cauldron', vault37 * (account?.alchemy?.totalBubbleLevelsTill100 ?? 0))
      ]),
      multiplier('Charm', 1 + charmBonus / 100),
      multiplier('Prayers', 1 + prayerBonus / 100),
      additiveGroup(NUMBERED_GROUP, [
        percent('Divinity', divinityMinorBonus),
        percent('Crop Depot', cropDepotBonus)
      ])
    ]),
    additiveGroup(NUMBERED_GROUP, [
      percent('Star talent', starTalent),
      percent('Vials', vialBonus),
      gearGroup(cashFromGearBreakdown),
      percent('Obols (cash)', cashFromObols),
      percent('Cards', cardBonus),
      percent('Molti card', moltiCardBonus),
      percent('Talents', talentBonus + coinsForCharonBonus + americanTipperBonus),
      percent('Dungeons', flurboBonus),
      percent('Arcade', arcadeBonus + secondArcadeBonus),
      percent('Post Office', postOfficeBonus),
      percent('Guild', guildBonus * (1 + Math.floor((character?.mapIndex ?? 0) / 50))),
      percent('Golden Food', goldFoodBonus),
      percent('Vault Ores', vault17 * lavaLog(account?.accountOptions?.[OPT.vaultOresMined] ?? 0)),
      percent('Achievements', 5 * achievementBonus + 10 * secondAchievementBonus + 20 * thirdAchievementBonus),
      percent('Vault Tax', vault2),
      percent('Vault Portal Kills', vault14 * (vaultKills[4] ?? 0)),
      percent('Vault Poop', vault31 * (vaultKills[7] ?? 0)),
      percent('Ninja Extra Cash', ninjaExtraCash),
      percent('Vault Cards', vault70 * cardsCollected)
    ])
  ]);

  return {
    cashMulti,
    breakdown,
    expression: `(1 + (cashStrBubble * Math.floor(strength / 250)
    + cashAgiBubble * Math.floor(agility / 250)
    + cashWisBubble * Math.floor(wisdom / 250)) / 100)
* (1 + Math.min(4, companionBonus))
* (1 + Math.min(4, companionBonus45))
* (1 + Math.min(4, companionBonus159))
* (1 + 0.5 * eventBonus)
* (1 + 0.6 * eventBonus2)
* (1 + gearBonusMoney / 100)
* (1 + sushiCashBonus18 / 100)
* (1 + sushiCashBonus37 / 100)
* (1 + researchBonus / 100)
* (1 + gearExtraMoney / 100)
* (1 + armorSetBonus / 100)
* (1 + gambitBonus / 100)
* (1 + (250 * hasCashBundle) / 100)
* (1 + (Math.max(1, dustWalker) * lavaLog(accountOptions[OPT.compassTotalDustCollected])) / 100)
* (1 + (mealBonus + artifactBonus + kangarooBonus + voteBonus) / 100)
* (1 + (0.5 * arenaBonusUnlock + friendBonus / 100 + secondArenaBonusUnlock + statueBonus / 100))
* (1 + (labBonus + vault34 * vaultKills[8] + vault37 * totalBubbleLevelsTill100) / 100)
* (1 + charmBonus / 100)
* (1 + prayerBonus / 100)
* (1 + (divinityMinorBonus + cropDepotBonus) / 100)
* (1 + (starTalent
    + vialBonus
    + (cashFromGear + cashFromObols)
    + cardBonus
    + talentBonus
    + flurboBonus
    + (arcadeBonus + secondArcadeBonus)
    + postOfficeBonus
    + guildBonus * (1 + Math.floor((character?.mapIndex ?? 0) / 50))
    + coinsForCharonBonus
    + americanTipperBonus
    + goldFoodBonus
    + vault17 * lavaLog(accountOptions[OPT.vaultOresMined])
    + 5 * achievementBonus
    + 10 * secondAchievementBonus
    + 20 * thirdAchievementBonus
    + vault2
    + vault14 * vaultKills[4]
    + vault31 * vaultKills[7]
    + ninjaExtraCash
    + vault70 * cardsCollected) / 100)`
  }
}
const getPrinterSampleRate = (character: any, account: any) => {
  const printerSamplingTalent = getTalentBonus(character?.flatStarTalents, 'PRINTER_SAMPLING');
  const saltLickBonus = getSaltLickBonus(account?.saltLick, 0);
  const { value: equipSampling } = getStatsFromGear(character, 60, account);
  const sampleItBubble = getBubbleBonus(account, 'SAMPLE_IT', false);
  const superSampleTalent = getTalentBonus(character?.flatStarTalents, 'SUPER_SAMPLES');
  const sampleAchievement = getAchievementStatus(account?.achievements, 158);
  const vialBonus = getVialsBonusByEffect(account?.alchemy?.vials, 'Printer_sample');
  const theRoyalSamplerPrayer = getPrayerBonusAndCurse(character?.activePrayers, 'The_Royal_Sampler', account)?.bonus;
  const stampBonus = getStampsBonusByEffect(account, '3D_Printer_Sampling_Size');
  const meritBonus = account?.tasks?.[2]?.[2]?.[4] ?? 0;
  // FamBonusQTYs[6], as the played character sees it
  const familyPrinterSample = getCharacterFamilyBonus(character, CLASSES.Maestro);
  const arcadeSampleBonus = getArcadeBonus(account?.arcade?.shop, 'Sample_Size')?.bonus;
  const postofficeSampleBonus = getPostOfficeBonus(character?.postOffice, 'Utilitarian_Capsule', 0);

  const printerSample = (printerSamplingTalent
    + (saltLickBonus + equipSampling)
    + (sampleItBubble + (superSampleTalent + Math.min(1, sampleAchievement)))
    + (vialBonus)
    + (theRoyalSamplerPrayer)
    + (stampBonus)
    + (Math.min(5, 0.5 * meritBonus))
    + (Math.min(5, familyPrinterSample))
    + (arcadeSampleBonus + postofficeSampleBonus)) / 100
    ;

  return Math.floor(1e3 * printerSample) / 10;
}
// Boss, dungeon and arena maps: they count like any other (below), but a list of monsters to farm leaves them out until
// they have a kill.
const SIDE_MAPS = new Set(["Grandfrog's_Gazebo", "Grandfrog's_Backyard", 'Gravel_Tomb', 'Heaty_Hole', "Igloo's_Basement",
  'Inside_the_Igloo', 'End_Of_The_Road', "Efaunt's_Tomb", "Eycicles's_Nest", 'Enclave_a_la_Troll', "Chizoar's_Cavern",
  "KattleKruk's_Volcano", 'Castle_Interior', "Emperor's_Castle"]);

// game "CanWeSpawnMobs": a boss scene never spawns its AFK target, so its kill counter never moves (Chizoar's Cavern
// reads 999 from its unlock flag); a kill count set in the save still counts. The list's other scenes (Meel's Crypt,
// Equinox Valley, The Clamworks) spawn through their own mechanics
const isBossScene = (scene: string | undefined) => !!scene && scene.toLowerCase().includes('boss');

// game TalentCalc (N.js CalcTalentMAP 110/146/"49_4"/209): every map whose AFK target is a FIGHTING monster counts, boss,
// dungeon and arena maps included; a map's kills are MapDetails[r][0][0] - KillsLeft2Advance[r][0]
export const getBarbarianZowChow = (allKills: any, thresholds: any) => {
  const list = Object.values(mapNames).map((mapName, index) => {
    const rawName = mapEnemiesArray?.[index];
    const { MonsterFace, Name, AFKtype } = monsters?.[rawName] || {};
    const kills = mapDetails?.[index]?.[0]?.[0] - allKills?.[index]?.[0];
    return {
      mapName,
      afkTarget: rawName,
      kills: Number.isFinite(kills) ? kills : 0,
      monsterFace: MonsterFace,
      name: Name,
      afkType: AFKtype,
      sideMap: SIDE_MAPS.has(mapName as string) || `${mapName}`.includes('Colosseum'),
      bossMap: isBossScene(rawMapNames?.[index]),
      done: thresholds?.map((threshold: any) => kills >= threshold)
    }
  }).filter(({ afkType }) => afkType === 'FIGHTING');

  const finished = list?.reduce((sum, { done }) => [done?.[0] ? sum?.[0] + 1 : sum?.[0],
  done?.[1] ? sum?.[1] + 1 : sum?.[1]], [0, 0]);
  return {
    finished,
    list
  }
}
// game: "CrystalSpawnCAP". The spawn roll is min(CAP, CrystalSpawn) > randomFloat(), so chance
// above this never improves how often a crystal mob appears.
const CRYSTAL_SPAWN_CAP = 0.1;
// With no bonuses one mob in this many is a crystal
const CRYSTAL_SPAWN_DIVISOR = 2000;

export const getPlayerCrystalChance = (character: any, account: any, idleonData: any) => {
  const sailingRaw = saveField(idleonData, 'Sailing') || idleonData?.Sailing;
  const acquiredArtifacts = sailingRaw?.[3];
  const moaiiHead = acquiredArtifacts?.[0] > 0;
  const crystalShrineBonus = getShrineBonus(account?.shrines, 6, character.mapIndex, account.cards, moaiiHead);
  const crystallinStampBonus = getStampBonus(account, 'misc', 'StampC3', character);
  const poopCard = character?.cards?.equippedCards?.find(({ cardIndex }: any) => cardIndex === 'A10');
  const poopCardBonus = poopCard ? calcCardBonus(poopCard) : 0;
  const demonGenie = character?.cards?.equippedCards?.find(({ cardIndex }: any) => cardIndex === 'G4');
  const demonGenieBonus = demonGenie ? calcCardBonus(demonGenie) : 0;

  const crystals4DaysBonus = getTalentBonus(character?.flatStarTalents, 'CRYSTALS_4_DAYYS');
  const cmonOutCrystalsBonus = getTalentBonus(character?.flatTalents, 'CMON_OUT_CRYSTALS');
  const nonPredatoryBoxBonus = getPostOfficeBonus(character?.postOffice, 'Non_Predatory_Loot_Box', 2);
  // Companion 171 = Armadillo, a new raid pet: base 100 (+100% additive), upgraded 175.
  const companion171Bonus = isCompanionBonusActive(account, 171) ? account?.companions?.list?.at(171)?.bonus ?? 0 : 0;

  const eventShop42 = getEventShopBonus(account, 42);

  const jellyBonus8 = getJellyBonus(account, 8);
  const cardBonus = poopCardBonus + demonGenieBonus;

  const guaranteedCrystalMobs = getGuaranteedCrystalMobs(account);
  const remainingCrystalKills = guaranteedCrystalMobs - account?.accountOptions?.[OPT.dailyCrystalKills];

  // 2.3.531: the card term (game CardBonusREAL(14)) is its own multiplier again, Jelly bonus 8 took its additive slot.
  const product = (1 + cmonOutCrystalsBonus / 100)
    * (1 + (nonPredatoryBoxBonus + crystalShrineBonus + companion171Bonus + jellyBonus8) / 100)
    * (1 + crystals4DaysBonus / 100)
    * (1 + crystallinStampBonus / 100)
    * (1 + cardBonus / 100);
  const value = (5 * eventShop42 + product) / CRYSTAL_SPAWN_DIVISOR;
  // Chance past the cap is not wasted, it becomes game: "CrystalEmbiggener" = max(1, spawn / CAP),
  // which scales the EXP a crystal mob gives (ExpGiven = 30 * embiggener * base). Their HP is a
  // flat 15x and is NOT affected. So `value` stays the raw number the breakdown adds up to, and
  // `effectiveValue` is how often one actually spawns.
  const effectiveValue = Math.min(CRYSTAL_SPAWN_CAP, value);
  const embiggener = Math.max(1, value / CRYSTAL_SPAWN_CAP);

  // In percent points: the base chance times the multipliers, plus the event shop, less what the cap cuts off
  const breakdown = createBreakdown('Crystal Chance', notateNumber(effectiveValue * 100, 'MultiplierInfo'), [
    listGroup('Crystal kills', [info('Remaining Crystal kills', Math.max(0, remainingCrystalKills), { formatted: gameFill(Math.max(0, remainingCrystalKills) || 0, 'Comma', { whole: true }) })]),
    productGroup(NUMBERED_GROUP, [
      flat('Base chance', 100 / CRYSTAL_SPAWN_DIVISOR, { formatted: `${100 / CRYSTAL_SPAWN_DIVISOR}%` }),
      productGroup(NUMBERED_GROUP, [
        ownTalentLine(character, 'CMON_OUT_CRYSTALS', multiplier('Cmon Out Crystals', 1 + cmonOutCrystalsBonus / 100)),
        additiveGroup(NUMBERED_GROUP, [
          percent('Crystal Shrine Crescent', crystalShrineBonus),
          percent('Post Office', nonPredatoryBoxBonus),
          percent(companionLineName(171), companion171Bonus),
          percent('Jelly Operator', jellyBonus8)
        ]),
        multiplier('Crystals 4 Days', 1 + crystals4DaysBonus / 100),
        multiplier('Crystallin Stamp', 1 + crystallinStampBonus / 100),
        additiveGroup('Cards', [
          percent('Poop Card', poopCardBonus),
          percent('Demon Genie Card', demonGenieBonus)
        ])
      ])
    ], { unit: 'percent' }),
    percent('Event Shop', 100 * 5 * eventShop42 / CRYSTAL_SPAWN_DIVISOR),
    percent('Spawn cap', 100 * (effectiveValue - value), {
      note: `Spawns stop at ${CRYSTAL_SPAWN_CAP * 100}%, the rest makes crystal mobs give more EXP`
    })
  ], { combine: 'sum' });

  return {
    breakdown,
    value,
    effectiveValue,
    // game: PlayerInfo shows "Crystal_Guaranteed: N_LEFT" instead of the chance while OLA[101] < GuaranteedCrystalMobs
    guaranteedLeft: Math.max(0, Math.round(remainingCrystalKills) || 0),
    cap: CRYSTAL_SPAWN_CAP,
    capped: value > CRYSTAL_SPAWN_CAP,
    embiggener,
    expression: `(5 * eventShop42 + product) / 2000
 product = (1 + cmonOutCrystalsBonus / 100)
 * (1 + (nonPredatoryBoxBonus + crystalShrineBonus + companion171Bonus + jellyBonus8) / 100)
 * (1 + crystals4DaysBonus / 100)
 * (1 + crystallinStampBonus / 100)
 * (1 + (poopCardBonus + demonGenieBonus) / 100)`
  }
}

export const getPlayerFoodBonus = (character: any, account: any, isHealth?: any) => {
  const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Carepack_From_Mum', 2)
  const statuePower = getStatueBonus(account, 3, character?.flatTalents);
  const { value: equipmentFoodEffectBonus } = getStatsFromGear(character, 9, account);
  const stampBonus = getStampsBonusByEffect(account, 'Effect_from_Boost_Food', character)
  const starSignBonus = getStarSignBonus(character, account, 'All_Food_Effect');
  const cardBonus = getEquippedCardBonus(character?.cards, 'Y5' as any);
  const cardSet = character?.cards?.cardSet?.rawName === 'CardSet1' ? character?.cards?.cardSet?.bonus : 0;
  const talentBonus = getTalentBonus(character?.flatStarTalents, 'FROTHY_MALK');

  if (isHealth) {
    const goldenHealthFood = 1;
    const secondPostOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Carepack_From_Mum', 1);
    const stampBonus = getStampsBonusByEffect(account, 'Boost_Health_Effect', character)
    return goldenHealthFood
      + (secondPostOfficeBonus
        + (statuePower
          + (equipmentFoodEffectBonus
            + (stampBonus
              + (starSignBonus
                + cardSet))))) / 100;
  }
  return 1 + (postOfficeBonus + (statuePower +
    (equipmentFoodEffectBonus + (stampBonus + ((starSignBonus) +
      (cardBonus + (cardSet + talentBonus))))))) / 100;
}
export const getPlayerSpeedBonus = (character: any, characters: any, account: any) =>
  getPlayerSpeedInfo(character, characters, account).value;

export const getPlayerSpeedInfo = (character: any, characters: any, account: any) => {
  let finalSpeed;
  const featherWeight = getTalentBonus(character?.flatTalents, 'FEATHERWEIGHT');
  const featherFlight = getTalentBonus(character?.flatTalents, 'FEATHER_FLIGHT');
  const stampBonus = getStampsBonusByEffect(account, 'Movement_Speed', character)
  const strafe = getTalentBonusIfActive(character?.activeBuffs, 'STRAFE');
  const foodBonus = getFoodBonus(character, account, 'MoveSpdBoosts')
  let baseMath = foodBonus + featherWeight + stampBonus + strafe;
  let agiMulti;
  if (character.stats?.agility < 1000) {
    agiMulti = (Math.pow(character.stats?.agility + 1, .4) - 1) / 40;
  }
  else {
    agiMulti = (character.stats?.agility - 1e3) / (character.stats?.agility + 2500) * .5 + .371;
  }
  const statuePower = getStatueBonus(account, 1, character?.flatTalents);
  // const speedFromStatue = 1 + (speedBonusFromPotions + (statuePower) / 2.2);
  const speedStarSign = getStarSignBonus(character, account, 'Movement_Speed');
  const { value: equipmentSpeedEffectBonus } = getStatsFromGear(character, 1, account);
  const obolsBonus = getEtcObolsBonus(character, account, 1);
  const cardBonus = getCardBonusByEffect(character?.cards?.equippedCards, 'Move_Spd');
  finalSpeed = (baseMath + (statuePower + ((speedStarSign) + (equipmentSpeedEffectBonus + obolsBonus + (cardBonus + featherFlight))))) / 100; // 1.708730398284699
  finalSpeed = 1 + (finalSpeed + (agiMulti) / 2.2); // 2.829035843985983
  const tipToeQuickness = getTalentBonus(character?.flatStarTalents, 'TIPTOE_QUICKNESS');
  const lines = [
    percent('Base', 100),
    percent('AGI', 100 * agiMulti / 2.2),
    percent('Food', foodBonus),
    ownTalentLine(character, 'FEATHERWEIGHT', percent(sourceName('Talent', 'FEATHERWEIGHT'), featherWeight)),
    ownTalentLine(character, 'FEATHER_FLIGHT', percent(sourceName('Talent', 'FEATHER_FLIGHT'), featherFlight)),
    ownTalentLine(character, 'STRAFE', percent(sourceName('Talent', 'STRAFE'), strafe)),
    getStampNode(account, { effect: 'Movement_Speed' }, stampBonus, character),
    percent(sourceName('Statue', account?.statues?.[1]?.name), statuePower),
    percent('Star Sign', speedStarSign),
    percent('Equipment', equipmentSpeedEffectBonus),
    percent('Obols', obolsBonus),
    percent('Cards', cardBonus)
  ];
  // Before the game rounds down and caps it, in percent
  let uncapped;
  let cap;
  if (finalSpeed > 2) {
    uncapped = 100 * finalSpeed;
    finalSpeed = Math.floor(100 * finalSpeed) / 100;
  }
  else if (finalSpeed > 1.75) {
    uncapped = 100 * finalSpeed + tipToeQuickness;
    cap = 200;
    lines.push(percent(sourceName('Talent', 'TIPTOE_QUICKNESS'), tipToeQuickness));
    finalSpeed = Math.min(2, Math.floor(100 * ((finalSpeed) + tipToeQuickness / 100)) / 100)
  }
  else {
    const saltLickBonus = getSaltLickBonus(account?.saltLick, 7);
    const groundedMotherboard = account?.lab?.playersChips?.[character?.playerId]?.find((chip: any) => chip.index === 15)?.baseVal ?? 0;
    const sigilBonus = getSigilBonus(account?.alchemy?.p2w?.sigils, 'TUFT_OF_HAIR');
    uncapped = 100 * finalSpeed + saltLickBonus + groundedMotherboard + tipToeQuickness + sigilBonus;
    cap = 175;
    lines.push(
      percent('Salt Lick', saltLickBonus),
      percent('Lab Chip', groundedMotherboard),
      percent(sourceName('Talent', 'TIPTOE_QUICKNESS'), tipToeQuickness),
      percent(sourceName('Sigil', 'TUFT_OF_HAIR'), sigilBonus)
    );
    finalSpeed = Math.min(1.75, Math.floor(100 * (finalSpeed + (saltLickBonus + groundedMotherboard + (tipToeQuickness + sigilBonus)) / 100)) / 100)
  }
  const value = Math.round(finalSpeed * 100);
  const capped = cap !== undefined && value >= cap && uncapped > cap;
  const breakdown = createBreakdown('Movement speed', `${value}%`, [
    ...lines,
    percent(capped ? 'Cap' : 'Rounded down', value - uncapped,
      { note: capped ? `Max ${cap}%` : 'The game rounds down to a whole percent' })
  ], { combine: 'sum' });
  return { value, breakdown };
}
// Every AFK type gains at least 1%
const MIN_AFK_GAINS = 0.01;

// afkTypeOverride rates a skill the character is not doing. Its map is then unknown, so the bonuses that depend on the
// map it stands on (Shrine, Tesseract Map) apply only where they apply off-map.
// What the ore muncher maps raise AFK gains past 100% to
const MUNCHER_MAP_AFK_POWER = 0.2;

export const getAfkGain = (character: any, characters: any, account: any, afkTypeOverride?: string) => {
  // null until a branch below claims the afkType, so an unhandled type stays distinguishable from a real 0
  let gains: number | null = null;
  const afkType = afkTypeOverride ?? character.afkType;
  const offTarget = afkType !== character.afkType;
  const mapIndex = offTarget ? -1 : character?.mapIndex;
  const mapNote = offTarget ? { note: 'Depends on the map: shown as 0 until the character does this skill' } : {};
  const { guild, bribes, shrines, tasks } = account;
  const afkGainsTaskBonus = tasks?.[2]?.[1]?.[2] > character?.playerId ? 2 : 0;
  // FamBonusQTYs[50], as the played character sees it
  const familyBonus = getCharacterFamilyBonus(character, CLASSES.Beast_Master);
  const cardBonus = getCardBonusByEffect(character?.cards?.equippedCards, 'Skill_AFK_gain_rate');
  const cardPassiveBonus = getCardBonusByEffect(account?.cards, 'All_AFK_Gains(Passive)');
  let guildBonus = 0;
  if (guild?.guildBonuses?.length > 0) {
    guildBonus = getGuildBonusBonus(guild?.guildBonuses, 7);
  }
  const cardSetBonus = character?.cards?.cardSet?.rawName === 'CardSet5' ? character?.cards?.cardSet?.bonus : 0;
  const voidWalkerEnhancementEclipse = getHighestTalentAcrossCharacters(characters, 'ENHANCEMENT_ECLIPSE', character);
  const enhancementBonus = getVoidWalkerTalentEnhancements(characters, account, voidWalkerEnhancementEclipse, 79);
  const sleepinOnTheJob = enhancementBonus ? getTalentBonus(character?.flatTalents, 'SLEEPIN\'_ON_THE_JOB') : 0;
  const sigilBonus = getSigilBonus(account?.alchemy?.p2w?.sigils, 'DREAM_CATCHER');
  const chipBonus = getPlayerLabChipBonus(character, account, 8);
  const obolsAfkBonus = getEtcObolsBonus(character, account, 59);
  const { value: afkBonuses } = getStatsFromGear(character, 59, account);
  const { value: skillAfkBonuses } = getStatsFromGear(character, 24, account);
  const skillAfkObols = getEtcObolsBonus(character, account, 24);
  const prayerBonus = getPrayerBonusAndCurse(character?.activePrayers, 'Zerg_Rushogen', account)?.bonus;
  const prayerCurse = getPrayerBonusAndCurse(character?.activePrayers, 'Ruck_Sack', account)?.curse;
  const eventBonus = getEventShopBonus(account, 5);

  const baseAfkGains = afkGainsTaskBonus +
    (familyBonus +
      (2 + cardBonus) + (guildBonus
        + cardSetBonus + (sleepinOnTheJob +
          (sigilBonus + chipBonus)
          + (skillAfkBonuses + afkBonuses + skillAfkObols + obolsAfkBonus + (prayerBonus - prayerCurse)))));
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'AFK_Gains_Rate')?.bonus;
  const flurboBonus = getDungeonFlurboStatBonus(account?.dungeons?.upgrades, 'AFK_Gains');
  const majorBonus = isMajorDivinityActive(character, account, GOD_INDEX.Snehebatu) ? 1 : 0;
  const divinityMinorBonus = getAccountMinorDivinityBonus(account, characters, GOD_INDEX.Goharut);
  const compBonus = isCompanionBonusActive(account, 6) ? account?.companions?.list?.at(6)?.bonus : 0;
  const compBonus25 = isCompanionBonusActive(account, 25) ? account?.companions?.list?.at(25)?.bonus : 0;
  const randomItemsFound = getRandomEventItems(account);
  const randoEventLooty = getTalentBonus(character?.flatStarTalents, 'RANDO_EVENT_LOOTY');
  const summoningBonus = getWinnerBonus(account, '+{% AFK Gains');
  const compassBonus = getCompassBonus(account, 57);
  const voidSetBonus = getArmorSetBonus(account, 'VOID_SET');
  const shrineBonus = getShrineBonus(shrines, 8, mapIndex, account.cards, account?.sailing?.artifacts);
  const goldenFoodBonus = getGoldenFoodBonus('Golden_Dumpling', character, account, characters);
  const voteBonus = getVoteBonus(account, 6);
  const vaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 23);
  const bundleBonus = isBundlePurchased(account, 'bun_u') ? 30 : 0;
  const kangarooAfkBonus = getKangarooBonus(account?.kangaroo?.bonuses, 'AFK Gains') || 0;

  const additionalAfkGains =
    +(arcadeBonus
      + ((compassBonus + voidSetBonus)
        + (flurboBonus
          + (30 * majorBonus
            + (divinityMinorBonus
              + (compBonus + compBonus25 + shrineBonus
                + (randoEventLooty * randomItemsFound
                  + (summoningBonus
                    + (goldenFoodBonus
                      + (cardPassiveBonus
                        + (kangarooAfkBonus
                          + (voteBonus
                            + (20 * eventBonus
                              + vaultBonus)))))))))))))
    + bundleBonus;
  const actualBaseAfkGains = baseAfkGains + additionalAfkGains;
  // baseAfkGains minus its task bonus: the pool every skilling type adds, fighting does not
  const skillAfkPool = sumGroup('Skill AFK gains', [
    percent('Base', 2),
    percent('Family', familyBonus),
    percent('Card', cardBonus),
    percent('Guild', guildBonus),
    percent('Card Set', cardSetBonus),
    percent('Sleepin On The Job (VW Eclipse)', sleepinOnTheJob),
    percent('Sigil', sigilBonus),
    percent('Chips', chipBonus),
    percent('Gear (AFK gains)', afkBonuses),
    percent('Gear (Skill AFK gains)', skillAfkBonuses),
    percent('Obols (AFK gains)', obolsAfkBonus),
    percent('Obols (Skill AFK gains)', skillAfkObols),
    percent('Prayers', prayerBonus - prayerCurse)
  ]);
  // The task bonus plus additionalAfkGains: added to every AFK type
  const allAfkPool = sumGroup('All AFK gains', [
    percent('Tasks', afkGainsTaskBonus),
    percent('Arcade', arcadeBonus),
    percent('Compass', compassBonus),
    percent('Void Set', voidSetBonus),
    percent('Dungeons', flurboBonus),
    percent('Divinity Major', majorBonus * 30),
    percent('Divinity Minor', divinityMinorBonus),
    percent(companionLineName(6), compBonus),
    percent(companionLineName(25), compBonus25),
    percent('Shrine', shrineBonus, shrineBonus ? {} : mapNote),
    percent('Rando Event Looty', randoEventLooty * randomItemsFound),
    percent('Summoning', summoningBonus),
    percent('Golden Food', goldenFoodBonus),
    percent('Passive cards', cardPassiveBonus),
    percent('Kangaroo', kangarooAfkBonus),
    percent('Vote', voteBonus),
    percent('Event Shop', 20 * eventBonus),
    percent('Vault', vaultBonus),
    percent('Bundle', bundleBonus)
  ]);
  const bribeAfkGains = bribes?.[24]?.done ? bribes?.[24]?.value : 0;
  const tickTockTalentBonus = getTalentBonus(character?.flatStarTalents, 'TICK_TOCK');
  // AFKgainzzALLmulti - multiplier applied to all AFK types
  const tesseractMapBonus = offTarget ? 0 : getTesseractMapBonus(account, characters, character, 2);
  const { value: equipmentAfkMulti } = getStatsFromGear(character, 92, account);
  const afkMulti = (1 + tesseractMapBonus! / 100) * (1 + equipmentAfkMulti / 100);
  // Every type is (base + additive%) / 100 * afkMulti
  const afkMultipliers = productGroup(NUMBERED_GROUP, [
    multiplier('Tesseract Map', 1 + tesseractMapBonus! / 100, mapNote),
    multiplier('Equipment AFK multi', 1 + equipmentAfkMulti / 100)
  ]);
  const afkCategories = (base: number, entries: BreakdownNode[]) => [
    sumGroup(NUMBERED_GROUP, [
      flat('Base rate', base, { formatted: `${base}%` }),
      sumGroup(NUMBERED_GROUP, entries)
    ], { unit: 'percent' }),
    afkMultipliers
  ];
  let categories: BreakdownNode[] = afkCategories(0, [skillAfkPool, allAfkPool]);
  const idleSkillingBonus = getTalentBonus(character?.flatTalents, 'IDLE_SKILLING');
  const activeAfkerBonus = getTalentBonus(character?.flatTalents, 'ACTIVE_AFK\'ER');
  const catchingSomeZzzBonus = getTalentBonus(character?.flatTalents, 'CATCHING_SOME_ZZZ\'S');
  const trappingBonus = getTrappingStuff('TrapMGbonus', 8, account)
  const starSignBonus = getStarSignBonus(character, account, 'Skill_AFK_Gain');

  // Fighting AFK Gains
  if (afkType === 'FIGHTING') {
    // FamBonusQTYs[8], as the played character sees it
    const familyEffBonus = getCharacterFamilyBonus(character, CLASSES.Voidwalker);
    const postOfficeBonus = getPostOfficeBonus(character?.postOffice, 'Civil_War_Memory_Box', 1);
    const firstTalentBonus = getTalentBonus(character?.flatTalents, 'IDLE_BRAWLING');
    const secondTalentBonus = getTalentBonus(character?.flatTalents, 'IDLE_CASTING');
    const thirdTalentBonus = getTalentBonus(character?.flatTalents, 'IDLE_SHOOTING');
    const fourthTalentBonus = getTalentBonus(character?.flatTalents, 'SLEEPIN\'_ON_THE_JOB');
    const bribeBonus = bribes?.[3]?.done ? bribes?.[3]?.value : 0;
    const cardSetBonus = character?.cards?.cardSet?.rawName === 'CardSet8' ? character?.cards?.cardSet?.bonus : 0;
    const equippedCardBonus = getCardBonusByEffect(character?.cards?.equippedCards, cardBonuses[43]);
    const { value: fightBonuses } = getStatsFromGear(character, 20, account);
    const fightObols = getEtcObolsBonus(character, account, 20);
    const starSignBonus = getStarSignBonus(character, account, 'Fight_AFK_Gain');
    let guildBonus = 0;
    if (guild?.guildBonuses?.length > 0) {
      guildBonus = getGuildBonusBonus(guild?.guildBonuses, 4);
    }
    const chipBonus = account?.lab?.playersChips?.[character?.playerId]?.find((chip: any) => chip.index === 7)?.baseVal ?? 0;
    const fightPassiveCardBonus = getCardBonusByEffect(account?.cards, 'Fighting_AFK_(Passive)');
    gains = (0.4 + (familyEffBonus + postOfficeBonus
      + firstTalentBonus + bribeBonus + (thirdTalentBonus + cardSetBonus
        + (secondTalentBonus + (tickTockTalentBonus + ((afkGainsTaskBonus + additionalAfkGains)
          + (equippedCardBonus + (fourthTalentBonus + (fightBonuses + afkBonuses + fightObols
            + (starSignBonus + (guildBonus + (prayerBonus - prayerCurse + chipBonus + fightPassiveCardBonus))))))))))) / 100) * afkMulti;

    categories = afkCategories(40, [
      percent('Family', familyEffBonus),
      percent('Post Office', postOfficeBonus),
      percent('Talents', firstTalentBonus + secondTalentBonus + thirdTalentBonus + fourthTalentBonus + tickTockTalentBonus),
      percent('Bribe', bribeBonus),
      percent('Card Set', cardSetBonus),
      percent('Cards', equippedCardBonus + fightPassiveCardBonus),
      percent('Gear (Fight AFK gains)', fightBonuses),
      percent('Gear (AFK gains)', afkBonuses),
      percent('Obols', fightObols),
      percent('Prayers', prayerBonus - prayerCurse),
      percent('Chips', chipBonus),
      percent('Guild', guildBonus),
      percent('Star sign', starSignBonus),
      allAfkPool
    ]);
  }
  else if (afkType === 'COOKING') {
    const secondTalentBonus = getTalentBonus(character?.flatTalents, 'WAITING_TO_COOL')
    gains = (0.5
      + (idleSkillingBonus
        + tickTockTalentBonus
        + (actualBaseAfkGains
          + (trappingBonus
            + (starSignBonus
              + (bribeAfkGains + secondTalentBonus))))) / 100) * afkMulti;
    categories = afkCategories(50, [
      percent('Talents', idleSkillingBonus + secondTalentBonus + tickTockTalentBonus),
      percent('Star sign', starSignBonus),
      percent('Trapping Bonus', trappingBonus),
      percent('Bribe', bribeAfkGains),
      skillAfkPool,
      allAfkPool
    ]);
  }
  else if (afkType === 'MINING') {
    const dwarvenSupliesBonus = getPostOfficeBonus(character?.postOffice, 'Dwarven_Supplies', 2);
    const cardBonus = getSkillCardBonus(character, account, 'mining', 'Mining_Away_Gains');

    const mainStat = mainStatMap?.[character?.class];
    const bubbleBonus = getBubbleBonus(account, 'DREAM_OF_IRONFISH', false, mainStat === 'strength');
    const fundBonus = getResourceFundBonus(account, FUND_TAB.mining, FUND_MINING.afkPct);
    const { value: miningAfkGear } = getStatsFromGear(character, 111, account);
    const giftBonus = getDailyGiftBonus(account, 0, GIFT_BONUS.miningAfk);
    // game: "AFKgainrates:Mining"
    gains = (0.5 + (idleSkillingBonus
      + (dwarvenSupliesBonus
        + (trappingBonus
          + tickTockTalentBonus
          + (actualBaseAfkGains
            + (cardBonus
              + (starSignBonus
                + (bribeAfkGains
                  + (bubbleBonus
                    + fundBonus + miningAfkGear + giftBonus)))))))) / 100) * afkMulti;

    categories = afkCategories(50, [
      percent('Talents', idleSkillingBonus + tickTockTalentBonus),
      percent('Star sign', starSignBonus),
      percent('Trapping Bonus', trappingBonus),
      percent('Bribe', bribeAfkGains),
      percent('Card', cardBonus),
      percent('Post Office', dwarvenSupliesBonus),
      percent(bubbleLineName('DREAM_OF_IRONFISH'), bubbleBonus),
      percent('Resource fund', fundBonus),
      percent('Gear (Mining AFK gains)', miningAfkGear),
      percent('Daily gifts', giftBonus),
      skillAfkPool,
      allAfkPool
    ]);
    // game: "AFK_Hardmode"
    if (isOreMuncherMap(character?.mapIndex) && gains > 1) {
      const before: number = gains;
      gains = 1 + Math.pow(before - 1, MUNCHER_MAP_AFK_POWER);
      categories.push(softcapLine(gains, before, 'Ore muncher maps shrink AFK gains past 100%', 'Ore muncher map'));
    }
  }
  else if (afkType === 'CHOPPIN') {
    const tapedUpTimberBonus = getPostOfficeBonus(character?.postOffice, 'Taped_Up_Timber', 2);
    const cardBonus = getSkillCardBonus(character, account, 'chopping', cardBonuses[36]);

    const mainStat = mainStatMap?.[character?.class];
    const bubbleBonus = getBubbleBonus(account, 'TREE_SLEEPER', false, mainStat === 'wisdom');

    gains = (0.5 + (activeAfkerBonus
      + (tapedUpTimberBonus
        + (trappingBonus
          + tickTockTalentBonus
          + (actualBaseAfkGains
            + (cardBonus
              + (starSignBonus
                + (bribeAfkGains
                  + bubbleBonus))))))) / 100) * afkMulti;

    categories = afkCategories(50, [
      percent('Talents', activeAfkerBonus + tickTockTalentBonus),
      percent('Star sign', starSignBonus),
      percent('Trapping Bonus', trappingBonus),
      percent('Bribe', bribeAfkGains),
      percent('Card', cardBonus),
      percent('Post Office', tapedUpTimberBonus),
      percent(bubbleLineName('TREE_SLEEPER'), bubbleBonus),
      skillAfkPool,
      allAfkPool
    ]);
  }
  else if (afkType === 'FISHING') {
    const sealedFishheadsBonus = getPostOfficeBonus(character?.postOffice, 'Sealed_Fishheads', 2);
    const cardBonus = getSkillCardBonus(character, account, 'fishing', cardBonuses[39]);
    const mainStat = mainStatMap?.[character?.class];
    const bubbleBonus = getBubbleBonus(account, 'DREAM_OF_IRONFISH', false, mainStat === 'strength');
    const { value: gearBonus } = getStatsFromGear(character, 64, account);
    const obolsBonus = getEtcObolsBonus(character, account, 64);

    gains = (0.5 +
      (idleSkillingBonus
        + (catchingSomeZzzBonus
          + (trappingBonus
            + sealedFishheadsBonus
            + (tickTockTalentBonus
              + (actualBaseAfkGains
                + (cardBonus
                  + (starSignBonus
                    + (bribeAfkGains
                      + (bubbleBonus
                        + (gearBonus + obolsBonus)))))))))) / 100) * afkMulti;

    categories = afkCategories(50, [
      percent('Talents', idleSkillingBonus + catchingSomeZzzBonus + tickTockTalentBonus),
      percent('Star sign', starSignBonus),
      percent('Trapping Bonus', trappingBonus),
      percent('Bribe', bribeAfkGains),
      percent('Card', cardBonus),
      percent('Post Office', sealedFishheadsBonus),
      percent(bubbleLineName('DREAM_OF_IRONFISH'), bubbleBonus),
      percent('Gear (Fishing AFK gains)', gearBonus),
      percent('Obols', obolsBonus),
      skillAfkPool,
      allAfkPool
    ]);
  }
  else if (afkType === 'CATCHING') {
    const bugHuntingSuppliesBonus = getPostOfficeBonus(character?.postOffice, 'Bug_Hunting_Supplies', 2);
    const sunsetOnTheHivesBonus = getTalentBonus(character?.flatTalents, 'SUNSET_ON_THE_HIVES');
    const cardBonus = getSkillCardBonus(character, account, 'catching', cardBonuses[41]);
    const mainStat = mainStatMap?.[character?.class];
    const bubbleBonus = getBubbleBonus(account, 'FLY_IN_MIND', false, mainStat === 'agility');
    const { value: catchingEquipmentBonus } = getStatsFromGear(character, 97, account);
    gains = (0.5
      + (sunsetOnTheHivesBonus
        + (trappingBonus
          + bugHuntingSuppliesBonus
          + (tickTockTalentBonus
            + (actualBaseAfkGains
              + (cardBonus
                + (starSignBonus
                  + (bribeAfkGains
                    + bubbleBonus + catchingEquipmentBonus))))))) / 100) * afkMulti;

    categories = afkCategories(50, [
      percent('Talents', sunsetOnTheHivesBonus + tickTockTalentBonus),
      percent('Star sign', starSignBonus),
      percent('Trapping Bonus', trappingBonus),
      percent('Bribe', bribeAfkGains),
      percent('Card', cardBonus),
      percent('Post Office', bugHuntingSuppliesBonus),
      percent(bubbleLineName('FLY_IN_MIND'), bubbleBonus),
      percent('Gear (Catching AFK gains)', catchingEquipmentBonus),
      skillAfkPool,
      allAfkPool
    ]);
  }
  else if (afkType === 'LABORATORY') {
    gains = (0.5
      + (tickTockTalentBonus
        + (actualBaseAfkGains
          + (trappingBonus
            + (starSignBonus
              + bribeAfkGains)))) / 100) * afkMulti;

    categories = afkCategories(50, [
      percent('Talents', tickTockTalentBonus),
      percent('Star sign', starSignBonus),
      percent('Trapping Bonus', trappingBonus),
      percent('Bribe', bribeAfkGains),
      skillAfkPool,
      allAfkPool
    ]);
  }
  else if (afkType === 'DIVINITY') {
    // DIVINITY returns a flat 1 multiplier
    gains = 1;
    categories = [flat('Flat divinity rate', 100, { formatted: '100%' })];
  }
  else if (afkType === 'SPELUNKING') {
    // game: Spelunk("BigFishBonuses", 2, 0)
    const bigFishBonus = getAdviceFishBonus(account, 2);
    const spelunkingCompBonus = isCompanionBonusActive(account, 28) ? account?.companions?.list?.at(28)?.bonus : 0;
    // game: CardBonusREAL(99)
    const spelunkingCardBonus = getSkillCardBonus(character, account, 'spelunking', cardBonuses[99]);
    const spelunkingVialBonus = getVialsBonusByStat(account?.alchemy?.vials, '7skillw7afk');
    // game: Spelunk("SpelunkingAFKgains_PCTofALL") is a stub returning 0, so no share of the other AFK gains applies
    const spelunkingAfkPct = 0;

    const baseSpelunkingGains = (bigFishBonus
      + (spelunkingCompBonus
        + (spelunkingCardBonus
          + spelunkingVialBonus))) / 100;

    const scaledGains = (spelunkingAfkPct / 100) * ((tickTockTalentBonus
      + (actualBaseAfkGains
        + (trappingBonus
          + (starSignBonus
            + bribeAfkGains)))) / 100);

    gains = (0.5 + baseSpelunkingGains + scaledGains) * afkMulti;

    // The share of the other AFK gains is always 0, so only the spelunking sources show
    categories = afkCategories(50, [
      percent('Big Fish', bigFishBonus),
      percent(companionLineName(28), spelunkingCompBonus),
      percent('Card', spelunkingCardBonus),
      percent('Vial', spelunkingVialBonus)
    ]);
  }

  // The game shows no AFK gains rate for these targets, so neither do we: a 1% floor would be a made-up number
  if (gains === null) {
    const reason = getAfkGainsUnavailableReason(afkType);
    return {
      afkGains: null,
      afkGainsUnavailableReason: reason,
      // The shared pools still show, under the reason
      breakdown: createBreakdown('AFK Gains', 'N/A', [listGroup(reason, [skillAfkPool, allAfkPool]), afkMultipliers],
        { combine: 'list' })
    };
  }

  const afkGains = Math.max(MIN_AFK_GAINS, gains);
  return {
    afkGains,
    breakdown: createBreakdown('AFK Gains', `${notateNumber(afkGains * 100, 'MultiplierInfo')}%`, categories,
      { min: MIN_AFK_GAINS * 100 })
  };
}

const getAfkGainsUnavailableReason = (afkType: string) => {
  if (afkType === 'Paying_Respect') return 'No AFK gains rate: paying respect at a monument';
  if (afkType === 'Nothing') return 'No AFK gains rate: character has no AFK target';
  return 'No AFK gains rate: unrecognized AFK target';
}

export const getTrappingStuff = (type: any, index: any, account: any) => {
  if (type === 'TrapMGbonus') {
    const value = account?.accountOptions?.[99];
    if (value >= 25 * (index + 1)) {
      const parsed = randomList?.[59]?.map((num: any) => parseFloat(num));
      return parsed?.[index];
    }
    return 0;
  }
  return 1;
}
const getNonConsumeChance = (character: any, account: any) => {
  const { starSigns, cards, postOffice, talents, flatTalents, equippedBubbles } = character;
  const { lab } = account;
  const spelunkerObolMulti = getLabBonus(lab?.labBonuses, 8); // gem multi
  const nonConsumeJewelBonus = getJewelBonus(lab?.jewels, 8, spelunkerObolMulti);
  const baseMath = 90 + 5 * nonConsumeJewelBonus;
  const biteButNotChewBubbleBonus = getActiveBubbleBonus(equippedBubbles, 'BITE_BUT_NOT_CHEW', account);
  const bubbleMath = Math.min(baseMath, 98 + Math.min(biteButNotChewBubbleBonus, 1));
  const jewelMath = Math.max(1, nonConsumeJewelBonus);
  const freeMealBonus = getTalentBonus(flatTalents, 'FREE_MEAL');
  const carePackFromMumBonus = getPostOfficeBonus(postOffice, 'Carepack_From_Mum', 0);
  const crabCakeBonus = getEquippedCardBonus(cards, 'B3' as any);
  const starSingBonus = getStarSignByEffect(starSigns, account, 'chance_to_not');
  const value = Math.min(bubbleMath, jewelMath * (freeMealBonus + (carePackFromMumBonus + (crabCakeBonus + starSingBonus + biteButNotChewBubbleBonus))));
  const jewelName = sourceName('Jewel', 'Pyrite_Navette');
  return {
    value,
    breakdown: createBreakdown('Non consume chance', formatNum(value, 'pct'), [
      productGroup('Uncapped chance', [
        multiplier(jewelName, jewelMath),
        sumGroup(NUMBERED_GROUP, [
          ownTalentLine(character, 'FREE_MEAL', percent(sourceName('Talent', 'FREE_MEAL'), freeMealBonus)),
          percent(sourceName('Post Office', 'Carepack_From_Mum'), carePackFromMumBonus),
          percent(sourceName('Card', 'Crabcake'), crabCakeBonus),
          percent('Star Sign', starSingBonus),
          percent(bubbleLineName('BITE_BUT_NOT_CHEW'), biteButNotChewBubbleBonus)
        ])
      ], { unit: 'percent' }),
      minGroup('Non consume chance cap', [
        sumGroup(NUMBERED_GROUP, [percent('Base', 90), percent(jewelName, 5 * nonConsumeJewelBonus)]),
        sumGroup(NUMBERED_GROUP, [percent('Max', 98), percent(bubbleLineName('BITE_BUT_NOT_CHEW'), Math.min(biteButNotChewBubbleBonus, 1))])
      ])
    ], { combine: 'min' })
  };
}
// VaultKillzTotal(11): floor(log10) of the W5 portal kills
const VAULT_PORTAL_KILLS_LOG_INDEX = 11;
// game: WorkbenchStuff("PlayerBuildSpd"). EtcBonuses("30") (gear and obol build speed) is the LOGGED-IN
// character's DNSM.TotalStatsETCmap, applied to every character's rate; the rest is the character's own.
export const getPlayerConstructionSpeed = (character: any, account: any, characters?: any[]) =>
  getPlayerConstructionSpeedParts(character, account, characters).value;

// The same build speed with its sources, as a product tree (Construction's breakdowns)
export const getPlayerConstructionSpeedParts = (character: any, account: any, characters?: any[]) => {
  const loggedInCharacter = getBestActiveCharacter(characters) ?? character;
  const constructionLevel = character?.skillsInfo?.construction?.level;
  const baseMath = 3 * Math.pow((constructionLevel) / 2 + 0.7, 1.6);
  const bubbleBonus = getBubbleBonus(account, 'CARPENTER', false);
  const stampsBonus = getStampsBonusByEffect(account, 'Building_Speed', character);
  const postOffice = getPostOfficeBoxLevel(character?.postOffice, 'Construction_Container');
  const guildBonus = getGuildBonusBonus(account?.guild?.guildBonuses, 5);
  const { value: equipmentConstructionEffectBonus } = getStatsFromGear(loggedInCharacter, 30, account);
  const obolsBonus = getEtcObolsBonus(loggedInCharacter, account, 30);
  const constructionAchievement = getAchievementStatus(account?.achievements, 153);
  const constructMastery = getConstructionMasteryBonus(account, CONSTRUCT_MASTERY.BUILD_SPEED);
  const vialBonus = getVialsBonusByEffect(account?.alchemy?.vials, null, 'Contspd');
  const arcadeBonus = getArcadeBonus(account?.arcade?.shop, 'Construction_Build')?.bonus ?? 0;
  const voteBonus = getVoteBonus(account, 18);
  const vaultBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 48)
    * (account?.upgradeVault?.vaultTotalKills?.[VAULT_PORTAL_KILLS_LOG_INDEX] ?? 0);
  const bubbaBonus = account?.bubba?.bonuses?.buildRate?.bonus ?? 0;
  const moreMath = 1 + (stampsBonus + 0.25 * postOffice + (guildBonus + (equipmentConstructionEffectBonus + obolsBonus) + Math.min(5, 5 * constructionAchievement) + constructMastery + vialBonus
    + arcadeBonus + voteBonus + vaultBonus + bubbaBonus)) / 100;
  const multipliers = (1 + getWinnerBonus(account, '<x Construct SPD') / 100)
    * (1 + getPaletteBonus(account, 25) / 100)
    * (1 + getVialsBonusByStat(account?.alchemy?.vials, '6turtle') / 100);
  const talentBonus = getBaseTalentBonus(character?.flatTalents, 'REDOX_RATES');
  const atomBonus = getAtomBonus(account, 'Helium_-_Talent_Power_Stacker');
  const redSaltAmount = calculateItemTotalAmount([...(account?.storage?.list ?? []),
  ...(account?.refinery?.refineryStorage || [])], 'Refinery1', true, true);
  const carpenter = 1 + (constructionLevel * bubbleBonus) / 100;
  const redox = 1 + (talentBonus * (atomBonus + lavaLog(redSaltAmount))) / 100;
  const value = baseMath * carpenter * moreMath * multipliers * redox;
  const tree: BreakdownNode[] = [
    flat('Construction level', baseMath),
    multiplier(bubbleLineName('CARPENTER'), carpenter),
    additiveGroup(NUMBERED_GROUP, [
      getStampNode(account, { effect: 'Building_Speed' }, stampsBonus, character),
      percent('Post office', 0.25 * postOffice),
      percent('Guild', guildBonus),
      percent('Gear and obols', equipmentConstructionEffectBonus + obolsBonus),
      percent('Achievement', Math.min(5, 5 * constructionAchievement)),
      percent('Construction mastery', constructMastery),
      percent('Vial', vialBonus),
      percent('Arcade', arcadeBonus),
      percent('Vote', voteBonus),
      percent('Upgrade vault', vaultBonus),
      percent('Bubba', bubbaBonus)
    ]),
    multiplier('Summoning winner bonus', 1 + getWinnerBonus(account, '<x Construct SPD') / 100),
    multiplier('Gaming palette', 1 + getPaletteBonus(account, 25) / 100),
    multiplier('Turtle vial', 1 + getVialsBonusByStat(account?.alchemy?.vials, '6turtle') / 100),
    ownTalentLine(character, 'REDOX_RATES', multiplier(sourceName('Talent', 'REDOX_RATES'), redox))
  ];
  return { value, tree };
}
// The first class index past the warriors (beginner tree and warriors sit below it)
const FIRST_ARCHER_CLASS_INDEX = 18;
// Seesaw statue: Construction EXP
const CONSTRUCTION_STATUE_INDEX = 18;
// Call Me Bob shares the Bubble line with the vial: both come from Companions(4) or the equipped bubble
const CALL_ME_BOB_COMPANION_INDEX = 4;
// game: WorkbenchStuff("PlayerConExp") without its per-hour base - the construction EXP multiplier.
// The small cog EXP total comes from the board, so the first serialize pass reads 1 for it.
// For a character other than the logged-in one the game takes a separate branch: Call Me Bob (scaled
// by Warriors Rule below the archers) and the vial only with the bubble equipped or Companions(4),
// Sharper Saws at its raw level, no Tempestuous Emotions, the bare statue level x bonus, and no star sign
// total. Game bug: its Sawsaw Salala check never matches, so that sign gives a logged-out character nothing.
export const getConstructionExpMulti = (character: any, account: any, isLoggedIn = true) => {
  const callMeBob = getActiveBubbleBonus(character?.equippedBubbles, 'CALL_ME_BOB', account);
  const hasCallMeBob = isCompanionBonusActive(account, CALL_ME_BOB_COMPANION_INDEX)
    || !!character?.equippedBubbles?.some(({ bubbleName }: any = {}) => bubbleName === 'CALL_ME_BOB');
  const warriorsRule = !isLoggedIn && character?.classIndex < FIRST_ARCHER_CLASS_INDEX
    ? Math.max(1, getBubbleBonus(account, 'WARRIORS_RULE', false))
    : 1;
  const activeBubbleBonus = callMeBob * warriorsRule;
  const talentBonus = isLoggedIn
    ? getTalentBonus(character?.flatTalents, 'SHARPER_SAWS')
    : getBaseTalentBonus(character?.flatTalents, 'SHARPER_SAWS');
  const secondTalentBonus = isLoggedIn ? getTalentBonus(character?.flatTalents, 'TEMPESTUOUS_EMOTIONS') : 0;
  const vialBonus = isLoggedIn || hasCallMeBob ? getVialsBonusByEffect(account?.alchemy?.vials, null, 'ConsExp') : 0;
  const statueBonus = isLoggedIn
    ? getStatueBonus(account, CONSTRUCTION_STATUE_INDEX, character?.flatTalents)
    : (character?.statues?.[CONSTRUCTION_STATUE_INDEX]?.[0] ?? 0) * (account?.statues?.[CONSTRUCTION_STATUE_INDEX]?.bonus ?? 0);
  const stampBonus = getStampsBonusByEffect(account, '+{%_Construction_Exp_Gain', character);
  const voteBonus = getVoteBonus(account, 18);
  const starSignBonus = isLoggedIn ? getStarSignBonus(character, account, 'Construct_Exp') : 0;
  const postOfficeBonus = Math.max(0, 0.5 * (getPostOfficeBoxLevel(character?.postOffice, 'Construction_Container') - 100));
  // game: "WorkbenchStuff:ExtraConEXPmulti" (2.3.540) = small cogs x (1 + MenagerieStuff("ConstBuildBONUSES", 1) / 100)
  const smallCogMulti = account?.construction?.boardMultipliers?.exp ?? 1;
  const menagerieConExpBonus = account?.construction?.menagerieConExpBonus ?? 0;
  const extraConExpMulti = account?.construction?.extraConExpMulti ?? smallCogMulti * (1 + menagerieConExpBonus / 100);
  const value = (1 + (activeBubbleBonus + (talentBonus + secondTalentBonus + (vialBonus + (statueBonus
    + (stampBonus + voteBonus + (starSignBonus + postOfficeBonus)))))) / 100) * extraConExpMulti;
  const tree = [
    productGroup(NUMBERED_GROUP, [
      multiplier('Small cogs', smallCogMulti),
      multiplier('Yellow Jelly', 1 + menagerieConExpBonus / 100)
    ]),
    additiveGroup(NUMBERED_GROUP, [
      percent(bubbleLineName('CALL_ME_BOB'), activeBubbleBonus),
      percent('Talents', talentBonus + secondTalentBonus),
      percent('Vial', vialBonus),
      percent('Statue', statueBonus),
      getStampNode(account, { effect: '+{%_Construction_Exp_Gain' }, stampBonus, character),
      percent('Vote', voteBonus),
      percent('Star sign', starSignBonus),
      percent('Post office', postOfficeBonus)
    ])
  ];
  return { value, tree };
}

export const getPlayerConstructionExpPerHour = (character: any, account: any, characters: any) => {
  const playerBuildSpeed = character?.constructionSpeed;
  return (Math.pow(playerBuildSpeed, 0.7) / 2 + (2 + 6 * character?.skillsInfo?.construction?.level))
    * getConstructionExpMulti(character, account, isActiveCharacter(character, characters)).value;
}