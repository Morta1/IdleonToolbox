import { getOreMuncherMulti } from '@parsers/world-1/oreMunchers';
import { gameFill } from '@utility/helpers';
import { mineheadUpgrades, upgradeVault, research as researchData, researchGridSquares, items, gameTables } from '@website-data';
import { getAtomBonus } from '@parsers/world-3/atomCollider';
import { getMealsBonusByEffectOrStat } from '@parsers/world-4/cooking';
import { companionLineName, isCompanionBonusActive, isCompanionLvl2Active, getEventShopBonus, isBundlePurchased } from '@parsers/misc';
import { getResearchGridBonus } from '@parsers/world-7/research';
import { getSushiBonus } from '@parsers/world-7/sushiStation';
import { getButtonBonus } from '@parsers/world-7/button';
import { getJellyBonus } from '@parsers/world-7/jellyOperator';
import { isArtifactAcquired } from '@parsers/world-5/sailing';
import { isSuperbitUnlocked } from '@parsers/world-5/gaming';
import { isJadeBonusUnlocked } from '@parsers/world-6/sneaking';
import { getOutpostRogBonus } from '@parsers/class-specific/royalGuardian';
import { getArcadeBonus } from '@parsers/world-2/arcade';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { DOUBLER_SPELUNK_ROW, getDoublerMulti, isDoublerEligible } from '@parsers/world-7/menagerie';
import { getBestActiveCharacter } from '@parsers/talents';
import { getGildedBoostioBonus } from '@parsers/world-3/construction';
import { EQUINOX_CLOUD, getCloudBonus } from '@parsers/world-3/equinox';
import { NUMBERED_GROUP, additiveGroup, createBreakdown, flat, multiplier, percent, productGroup, sumGroup } from '@parsers/breakdown';
import { saveField } from '@parsers/saveField';

// The player's lives before Minehead upgrade 6
export const MINEHEAD_BASE_LIVES = 3;

// The three mine currency gain upgrades (Miney Farmey I/II, Miney Damagey Synergy). The dashboard
// alert filter and its `MineUpg{n}` config keys derive from this list; the currency formula below
// spells the indices out because 28 scales with log10(bestHit) while 5 and 22 do not.
export const MINE_CURRENCY_UPGRADE_INDICES = [5, 22, 28];
const MINEHEAD_CURRENCY_ARCADE_BONUS = 62;
const BLUECROWN_ODDS_CAP = 0.1;

const getRawMinehead = (idleonData: any) => {
  const raw = saveField(idleonData, 'Research') || idleonData?.Research;
  return Array.isArray(raw) ? raw : [];
};

export const getMinehead = (idleonData: any, account: any, serverVars: any, characters: any[] = []) => {
  const raw = getRawMinehead(idleonData);
  const spelunkRaw = saveField(idleonData, 'Spelunk') || idleonData?.Spelunk;

  // raw[7] = minehead game-state array:
  //   [4] = opponents beaten, [5] = mine currency, [6] = best hit ever, [8] = daily tries left
  const mineheadState = raw[7] ?? [];
  const opponentsBeat = Number(mineheadState[4]) || 0;
  const mineCurrency = Number(mineheadState[5]) || 0;
  const bestHit = Number(mineheadState[6]) || 0;
  const dailyTriesLeft = Number(mineheadState[8]) || 0;

  // raw[8] = upgrade levels, one entry per upgrade index
  const upgradeLevels = raw[8] ?? [];

  // raw[12] = glimbo trade counts per item
  const glimboRaw = raw[12] ?? [];

  // Server vars - only affect high-index upgrades/opponents (index > 9). Default 1 if absent.
  const A_MineCost = Math.max(1, serverVars?.A_MineCost ?? 1);
  const A_MineHP = Math.max(1, serverVars?.A_MineHP ?? 1);

  // researchData[20] = per-opponent bonus values (array, 32 entries)
  const opponentBonusValues = researchData?.[20] ?? [];

  // researchData[19] = per-opponent bonus descriptions (array, 32 entries)
  // NOTE: These use underscores instead of spaces inside each description.
  const opponentBonusDescs = researchData?.[19] ?? [];

  // researchData[11] = opponent names (array, 32 entries) - NOT in opponent order
  // researchData[10] = name index per opponent slot (array, 32 entries)
  const opponentNamePool = researchData?.[11] ?? [];
  const opponentNameOrder = (researchData?.[10] ?? []).map(Number);
  const opponentNames = opponentNameOrder.map((i: any) => opponentNamePool[i] ?? '');

  // researchData[15] = ordinal strings ("first second third ... permanent")
  const ordinals = researchData?.[15] ?? [];

  // researchData[16] = title strings ("the_honorable ... the_never_ending")
  const titles = researchData?.[16] ?? [];

  // researchData[9] = grid expansion sizes "cols,rows" pairs (array)
  const gridSizes = researchData?.[9] ?? [];

  // researchData[27] = Glimbo item raw names (array, 13 items)
  const glimboItemNames = researchData?.[27] ?? [];

  // researchData[28] = Glimbo cost base values (array, 13 items)
  const glimboCostBases = researchData?.[28] ?? [];

  // researchData[26] = upgradeVault index per glimbo trade (array, 13 items)
  const glimboVaultIndices = (researchData?.[26] ?? []).map(Number);

  // researchData[29] = flag per glimbo trade: '1' means Grid_Bonus[169] multiplies extra levels
  const glimboFlags = researchData?.[29] ?? [];

  // Grid square 169 level - each level adds +1 to the per-trade multiplier for flagged glimbo trades
  // Formula: extraLevels = (1 + level) * (trades + 1). Uses mode 1 (level), NOT mode 0 (bonus)
  const grid169Level = getResearchGridBonus(account, 169, 1);

  // Note: `levelReq` in website-data is the per-level effect value (misleadingly named).
  // game: "Minehead:UpgradeQTY" (2x when a Menagerie doubler sits on it, Spelunk[51])
  // assumeDoubledIdx previews an upgrade as if a doubler sat on it
  const getUpgradeQTY = (idx: any, assumeDoubledIdx?: number) => {
    const upgrade = mineheadUpgrades?.[idx];
    if (!upgrade) return 0;
    const bonusPerLevel = Number(upgrade.levelReq) || 0;
    const level = Number(upgradeLevels[idx]) || 0;
    const doublerMulti = idx === assumeDoubledIdx ? 2 : getDoublerMulti(idleonData, DOUBLER_SPELUNK_ROW.minehead, idx);
    return doublerMulti * bonusPerLevel * level;
  };

  // --- Opponent bonus reward helper ---
  // handleBonusQTY: returns researchData[20][t] if opponentsBeat > t, else 0
  const getBonusQTY = (opponentIdx: any) => {
    if (opponentsBeat > opponentIdx) {
      return Number(opponentBonusValues[opponentIdx]) || 0;
    }
    return 0;
  };

  // --- Research level (from account, populated by previous pass via research.js) ---
  const researchLevel = account?.research?.researchLevel ?? 0;

  // --- Upgrade cost ---
  // handleUpgCost: base formula using upgrade index + per-level exponent scaling
  const getUpgradeCost = (idx: any) => {
    const upgrade = mineheadUpgrades?.[idx];
    if (!upgrade) return 0;
    const level = Number(upgradeLevels[idx]) || 0;
    const costExponent = Number(upgrade.exponent) || 1;
    const base = (5 + idx + Math.pow(Math.max(0, idx - 2), 1.3))
      * Math.pow(2, Math.max(0, idx - 4))
      * Math.pow(A_MineCost, Math.max(0, idx - 9));
    const costReductionDiscount = 1 / (1 + getUpgradeQTY(26) / 100);
    return base * costReductionDiscount * Math.pow(costExponent, level) * Math.max(0.1, 1 - Math.max(getSushiBonus(account, 1), getSushiBonus(account, 16)) / 100);
  };

  // --- Research level requirement per upgrade index ---
  // handleUpgLvREQ: 1 + (3*t + floor(t/3) + floor(t/11))
  const getResearchLvReq = (idx: any) =>
    1 + (3 * idx + (Math.floor(idx / 3) + Math.floor(idx / 11)));

  // --- Opponent max HP ---
  // handleMaxHP_Opp
  const getMaxHPOpp = (t: any) =>
    (5 + (2 * t + t * t))
    * Math.pow(1.8, t)
    * Math.pow(1.85, Math.floor(Math.max(0, t - 4) / 3))
    * Math.pow(4, Math.floor(Math.max(0, t - 5) / 7))
    * Math.pow(A_MineHP, Math.max(0, t - 9));

  // --- Opponent mine count (depth charges) ---
  // handleMines_Opp
  const superbitReduction = Math.min(1, isSuperbitUnlocked(account, 'Less_Charge') ? 1 : 0);
  const cloud41Reduction = Math.min(1, getCloudBonus(account?.equinox?.challenges, EQUINOX_CLOUD.MINEHEAD_DEPTH_CHARGE));
  const jadeReduction = Number(isJadeBonusUnlocked(account, 'Depth_Charge_Disposal'));
  // game: Math.min(3, Math.ceil(GA.Spelunk[18][40] / 2)), Minehead My Beloved's raw level
  const legendTalent40Reduction = Math.min(3, Math.ceil((Number(spelunkRaw?.[18]?.[40]) || 0) / 2));
  // game: "Minehead:Mines_Opp"
  const getMinesOpp = (t: any) =>
    Math.round(Math.min(40, Math.max(1,
      1 - (superbitReduction + cloud41Reduction + jadeReduction + legendTalent40Reduction)
      + (Math.floor(t / 3) + Math.floor(t / 7) + Math.floor(t / 13)
        + Math.min(1, Math.floor(t / 15)) + Math.floor(t / 17))
    )));

  // --- Computed stats ---

  // Daily tries max: 3 + Grid_Bonus(147, 1) - game uses mode 1 (level) here
  const grid147Level = getResearchGridBonus(account, 147, 1);
  const dailyTriesMax = Math.round(3 + grid147Level);

  // Max HP for player: 3 + upgradeQTY(6)
  const maxHP_You = Math.round(MINEHEAD_BASE_LIVES + getUpgradeQTY(6));

  // Base DMG:
  //   (1 + QTY(0) + QTY(7) + QTY(25) + dancingCoral(5)) * (1 + (QTY(4)+QTY(21)+QTY(27)) / 100)
  //   * (1 + grid167 / 100)
  const grid167Bonus = getResearchGridBonus(account, 167, 0);
  const nomenclatureAcquired = isArtifactAcquired(account?.sailing?.artifacts, 'Nomenclature')?.acquired ?? 0;
  // game: Thingies("DancingCoralBonus", 5, 0) - the Aegean Coral tier feeds Minehead DMG and
  // Minehead currency with the same number. Read off the account rather than imported: coralReef
  // parses immediately before minehead in every serializeData pass, and importing it back here
  // would close a cycle (coralReef already imports getMineheadBonusQTY from this file).
  const dancingCoral5 = account?.coralReef?.dancingCoral?.[5]?.bonus ?? 0;
  // Minehead My Beloved
  const legendTalent40Bonus = getLegendTalentBonus(account, 40) ?? 0;
  // game: "Minehead:BaseDMG"
  const baseDMG =
    (1 + getUpgradeQTY(0) + getUpgradeQTY(7) + getUpgradeQTY(25) + dancingCoral5)
    * (1 + (getUpgradeQTY(4) + getUpgradeQTY(21) + getUpgradeQTY(27)) / 100)
    * (1 + grid167Bonus / 100)
    * (1 + (50 * nomenclatureAcquired) / 100)
    * (1 + legendTalent40Bonus / 100)
    * (1 + getJellyBonus(account, 9) / 100);

  const upgradeName = (idx: number) => (mineheadUpgrades?.[idx]?.name ?? `Upgrade ${idx}`).replace(/_/g, ' ');
  const baseDamageBreakdown = createBreakdown('Base damage', baseDMG, [
    sumGroup(NUMBERED_GROUP, [
      flat('Base', 1),
      flat(upgradeName(0), getUpgradeQTY(0)),
      flat(upgradeName(7), getUpgradeQTY(7)),
      flat(upgradeName(25), getUpgradeQTY(25)),
      flat('Dancing Coral (Aegean)', dancingCoral5)
    ]),
    productGroup(NUMBERED_GROUP, [
      additiveGroup(NUMBERED_GROUP, [
        percent(upgradeName(4), getUpgradeQTY(4)),
        percent(upgradeName(21), getUpgradeQTY(21)),
        percent(upgradeName(27), getUpgradeQTY(27))
      ]),
      multiplier((researchGridSquares?.[167]?.name ?? 'Grid 167').replace(/_/g, ' '), 1 + grid167Bonus / 100),
      multiplier('Nomenclature (Artifact)', 1 + (50 * nomenclatureAcquired) / 100),
      multiplier('Minehead My Beloved', 1 + legendTalent40Bonus / 100),
      multiplier('Jelly Operator', 1 + getJellyBonus(account, 9) / 100)
    ])
  ]);

  // Currency gain per hour:
  //   grid129 * (1+grid148/100) * companionMulti * min(3, 1+BonusQTY(6)/100)
  //   * (1 + (QTY(5)+QTY(22)+QTY(28)*log10(bestHit)+dancingCoral(5)) / 100)
  //   * (1 + arcade62 / 100) * (1 + atom13 / 100) * (1 + LT40 / 100)
  //   * (1 + (grid147 + mealMineCurr) / 100)
  const grid129Bonus = getResearchGridBonus(account, 129, 0);
  const grid148Bonus = getResearchGridBonus(account, 148, 0);
  const grid147Bonus = getResearchGridBonus(account, 147, 0); // CurrencyGain uses mode 0
  const grid166Bonus = getResearchGridBonus(account, 166, 0);
  const arcade62Bonus = getArcadeBonus(account?.arcade?.shop, MINEHEAD_CURRENCY_ARCADE_BONUS)?.bonus ?? 0;
  const atom13Bonus = getAtomBonus(account, 'Silicon_-_Minehead_Currency_Printer') ?? 0;
  const mealMineCurrBonus = getMealsBonusByEffectOrStat(account, null, 'MineCurr') ?? 0;

  // A max 2x multiplier to mine currency gain, from Boomy_Mine (143) ("2x Minehead Currency Gain").
  // Pet Mart+: upgraded adds a flat +1 (CompLV2 flag) inside the outer max but outside the inner
  // min - it deliberately lets the multiplier exceed the old 2x cap (upgraded effect is "3x").
  const companionLvl2Bonus = isCompanionLvl2Active(account, 143) ? 1 : 0;
  const companionMulti = Math.max(1, Math.min(2, isCompanionBonusActive(account, 143) ? 2 : 1) + companionLvl2Bonus);

  // game: (1 + 100 * EventShopOwned(44) / 100) - a flat 2x once owned.
  const eventShop44 = getEventShopBonus(account, 44);
  // game: W7 merit 4 ("+{% Minehead Currency Gain!"), 10 per level, its own multiplier.
  const meritBonus = 10 * (account?.tasks?.[2]?.[6]?.[4] ?? 0);
  // ROG bonus 3 is "Minehead Currency Gain"; only the selected one is ever above the 1x identity.
  const outpostRogBonus = Math.max(1, getOutpostRogBonus(account, 3));
  const jellyBonus8 = getJellyBonus(account, 8);
  const banJBundle = isBundlePurchased(account, 'ban_j') ? 1 : 0;

  // game: "Minehead:CurrencyGain"
  const currencyGain =
    grid129Bonus
    * (1 + eventShop44)
    * (1 + grid148Bonus / 100)
    * outpostRogBonus
    * (1 + meritBonus / 100)
    * companionMulti
    * Math.min(3, 1 + getBonusQTY(6) / 100)
    * (1 + (
        getUpgradeQTY(5)
        + getUpgradeQTY(22)
        + getUpgradeQTY(28) * Math.log10(Math.max(1, bestHit))
        + dancingCoral5
      ) / 100)
    * (1 + arcade62Bonus / 100)
    * (1 + atom13Bonus / 100)
    * (1 + legendTalent40Bonus / 100)
    * (1 + (grid147Bonus + grid166Bonus + mealMineCurrBonus) / 100)
    * (1 + getSushiBonus(account, 12) / 100)
    * getOreMuncherMulti(account, 2, 4)
    * (1 + jellyBonus8 / 100)
    * (1 + banJBundle)
    * (1 + getButtonBonus(account, 1) / 100);

  const getGridName = (idx: number) => (researchGridSquares?.[idx]?.name ?? `Grid ${idx}`).replace(/_/g, ' ');
  const currencyGainBreakdown = createBreakdown('Currency / hr', currencyGain, [
    flat(`${getGridName(129)} (Base)`, grid129Bonus),
    productGroup(NUMBERED_GROUP, [
      multiplier('Event Shop', 1 + eventShop44),
      multiplier(getGridName(148), 1 + grid148Bonus / 100),
      multiplier('Royal Guardian Outpost', outpostRogBonus),
      multiplier('Merit (Tasks)', 1 + meritBonus / 100),
      multiplier(companionLineName(143), companionMulti),
      multiplier('Opponent Bonus (capped 3x)', Math.min(3, 1 + getBonusQTY(6) / 100)),
      additiveGroup(NUMBERED_GROUP, [
        percent('Miney Farmey I', getUpgradeQTY(5)),
        percent('Miney Farmey II', getUpgradeQTY(22)),
        percent('Miney Damagey Synergy', getUpgradeQTY(28) * Math.log10(Math.max(1, bestHit))),
        percent('Dancing Coral (Aegean)', dancingCoral5)
      ]),
      multiplier('Arcade Shop', 1 + arcade62Bonus / 100),
      multiplier('Atom Collider (Silicon)', 1 + atom13Bonus / 100),
      multiplier('Minehead My Beloved', 1 + legendTalent40Bonus / 100),
      additiveGroup(NUMBERED_GROUP, [
        percent(getGridName(147), grid147Bonus),
        percent(getGridName(166), grid166Bonus),
        percent('Cooking Meal', mealMineCurrBonus)
      ]),
      multiplier('Sushi Station', 1 + getSushiBonus(account, 12) / 100),
      multiplier('Ore muncher', getOreMuncherMulti(account, 2, 4)),
      multiplier('Jelly Operator', 1 + jellyBonus8 / 100),
      multiplier('Bundle', 1 + banJBundle),
      multiplier('Button Upgrade', 1 + getButtonBonus(account, 1) / 100)
    ])
  ]);

  // Bluecrown multiplier - used in description for upgrade 14
  const getBluecrownMulti = (qty = getUpgradeQTY) => 1.5 + qty(14) / 100;

  // game: "BluecrownOdds" - capped at 10%, so Crown Craze (15) stops helping past QTY 50
  const getBluecrownOdds = (qty = getUpgradeQTY) =>
    qty(14) === 0 ? 0 : Math.min(BLUECROWN_ODDS_CAP, (1 / 15) * (1 + qty(15) / 100));

  // Jackpot odds - used in description for upgrade 23
  const getJackpotOdds = (qty = getUpgradeQTY) =>
    qty(23) === 0 ? 0 : 0.01 * (1 + qty(23) / 100);

  // --- Upgrades ---
  const upgrades = (mineheadUpgrades ?? []).map((upgrade, idx) => {
    const level = Number(upgradeLevels[idx]) || 0;
    // `baseCost` field in website-data = max level cap in game (misleadingly named)
    const maxLevel = Number(upgrade.baseCost);
    const isMaxed = maxLevel < 999 && level >= maxLevel;
    const bonusPerLevel = Number(upgrade.levelReq) || 0;
    const doubled = getDoublerMulti(idleonData, DOUBLER_SPELUNK_ROW.minehead, idx) > 1;
    const upgradeQTY = getUpgradeQTY(idx);
    const researchLvReq = getResearchLvReq(idx);
    const isLocked = researchLevel < researchLvReq;
    const cost = getUpgradeCost(idx);
    const canAfford = !isMaxed && !isLocked && mineCurrency >= cost;

    const description = formatUpgradeDescription(
      upgrade.description ?? '',
      idx,
      upgradeQTY,
      level,
      getUpgradeQTY,
      getBluecrownMulti,
      getBluecrownOdds,
      getJackpotOdds,
      gridSizes,
      bestHit
    );

    const doublerEligible = isDoublerEligible('minehead', idx);
    let doubledDescription = null;
    if (doublerEligible && !doubled && upgradeQTY > 0) {
      const doubledQTY = (id: any) => getUpgradeQTY(id, idx);
      doubledDescription = formatUpgradeDescription(
        upgrade.description ?? '',
        idx,
        doubledQTY(idx),
        level,
        doubledQTY,
        () => getBluecrownMulti(doubledQTY),
        () => getBluecrownOdds(doubledQTY),
        () => getJackpotOdds(doubledQTY),
        gridSizes,
        bestHit
      );
    }

    return {
      index: idx,
      name: upgrade.name ?? '',
      level,
      maxLevel,
      isMaxed,
      researchLvReq,
      isLocked,
      bonusPerLevel,
      doubled,
      doublerEligible,
      doubledDescription,
      upgradeQTY,
      cost,
      // UpgCost grows by this per level; nothing else in it depends on the upgrade's own level
      costExponent: Number(upgrade.exponent) || 1,
      canAfford,
      description,
    };
  });

  // game: three rewards' sentences also name a live number (the opponent's hover text). Bleckhead's reads the logged-in
  // character's weapon ("WepPowDmgPCT"), Gemhead's reads floor(100 * AFKgainrates("Research")).
  const getOpponentDollar = (idx: number) => {
    if (idx === 1) return Math.floor(account?.research?.researchAFKrate ?? 0);
    if (idx === 4) {
      const weaponPower = getBestActiveCharacter(characters)?.equipment?.[1]?.Weapon_Power ?? 0;
      return gameFill(1 + (getBonusQTY(4) * weaponPower) / 100, 'MultiplierInfo');
    }
    if (idx === 18) return gameFill(getGildedBoostioBonus(account), 'MultiplierInfo');
    return null;
  };

  // --- Opponents ---
  const opponents = Array.from({ length: opponentNames.length }, (_, idx) => {
    const name = opponentNames[idx] ?? '';
    const ordinal = ordinals[idx] ?? '';
    const title = titles[idx] ?? '';
    const maxHP = getMaxHPOpp(idx);
    const minesCount = getMinesOpp(idx);
    const bonusValue = Number(opponentBonusValues[idx]) || 0;
    const bonusDescription = formatOpponentDescription(opponentBonusDescs[idx] ?? '', bonusValue, getOpponentDollar(idx));
    const beaten = idx < opponentsBeat;

    return {
      index: idx,
      name: name.replace(/_/g, ' '),
      ordinal: ordinal.replace(/_/g, ' '),
      title: title.replace(/_/g, ' '),
      maxHP,
      minesCount,
      bonusValue,
      bonusDescription,
      beaten,
    };
  });

  // --- Glimbo trades (13 items) ---
  const eventDiscount = Math.max(0.1, 1 - (25 * getEventShopBonus(account, 38)) / 100);
  // Companion 57 (w7b12 "Swap Meet 5x cheaper") reduces cost
  const companion57 = isCompanionBonusActive(account, 57) ? (account?.companions?.list?.at(57)?.bonus ?? 0) : 0;
  const glimbo = glimboItemNames.map((itemName: any, idx: any) => {
    const trades = Number(glimboRaw[idx]) || 0;
    const costBase = Number(glimboCostBases[idx]) || 1;
    const cost = getGlimboTradeCost(trades, costBase, eventDiscount, companion57);

    const vaultIdx = glimboVaultIndices[idx] ?? -1;
    const vaultEntry = upgradeVault?.[vaultIdx];
    const upgradeName = vaultEntry?.name ?? '';
    const baseMaxLevel = Number(vaultEntry?.maxLevel) || 0;

    // Extra max levels from trades:
    //   flag='1': (1 + grid169Bonus) * (trades + 1)
    //   flag='0': (trades + 1)
    const flag = glimboFlags[idx] === '1';
    const multiplier = flag ? (1 + grid169Level) : 1;
    const extraLevels = Math.round(multiplier * (trades + 1));
    const currentMaxLevel = baseMaxLevel + extraLevels;
    const nextExtraLevels = Math.round(multiplier * (trades + 2));
    const nextMaxLevel = baseMaxLevel + nextExtraLevels;
    const nextBonusGain = nextMaxLevel - currentMaxLevel;

    return {
      index: idx,
      rawItemName: itemName,
      itemName: items?.[itemName]?.displayName,
      trades,
      cost,
      vaultIdx,
      upgradeName,
      baseMaxLevel,
      currentMaxLevel,
      nextMaxLevel,
      nextBonusGain,
      flag,
      costBase,
      multiplier,
      eventDiscount,
      companion57,
    };
  });

  const glimboTotalTrades = glimboRaw.reduce((sum: any, v: any) => sum + (Number(v) || 0), 0);

  // NOTE: handleCurrentOutgoingDMG cannot be computed statically - it depends on the live
  // game board state (which tiles have been revealed during an active Minehead game session).
  // This value is only meaningful in real-time during gameplay.

  // NOTE: handleWepPowDmgPCT depends on equipped weapon data (Weapon_Power) which is not
  // available in the parser context. Skipped.

  return {
    opponentsBeat,
    mineCurrency,
    bestHit,
    dailyTriesLeft,
    dailyTriesMax,
    maxHP_You,
    baseDMG,
    currencyGain,
    currencyGainBreakdown,
    baseDamageBreakdown,
    bluecrownOdds: getBluecrownOdds(),
    upgrades,
    opponents,
    glimbo,
    glimboTotalTrades,
  };
};

/**
 * Formats a per-opponent bonus description, resolving game placeholders using the opponent's
 * flat bonusValue (from researchData[20]):
 *   { → bonusValue (flat number)
 *   } → multiplier string (1 + bonusValue/100), e.g. "1.10" so "}x" becomes "1.10x"
 *   $ → the live number the sentence names (getOpponentDollar)
 *   @ → stripped (in-game annotation marker)
 * Underscores are replaced with spaces.
 */
function formatOpponentDescription(template: any, bonusValue: any, dollarValue: any) {
  let desc = template;

  // Replace { with flat bonus value
  desc = desc.split('{').join(gameFill(bonusValue, 'Comma'));

  // Replace } with multiplier notation (no x - the template appends x where needed)
  const multStr = gameFill(1 + bonusValue / 100, 'MultiplierInfo');
  desc = desc.split('}').join(multStr);

  if (dollarValue !== null) desc = desc.split('$').join(String(dollarValue));

  // Strip @ annotation markers
  desc = desc.split('@').join('');

  // Replace underscores with spaces
  desc = desc.replace(/_/g, ' ').trim();

  return desc;
}

/**
 * Formats a minehead upgrade description, resolving game placeholders:
 *   { → upgradeQTY
 *   } → multiplier string (1 + upgradeQTY/100)
 *   $ → upgrade-specific special value (handled per index)
 *   @ → stripped (in-game annotation marker)
 * Underscores are replaced with spaces.
 */
function formatUpgradeDescription(
  template: any,
  idx: any,
  upgradeQTY: any,
  level: any,
  getUpgradeQTY: any,
  getBluecrownMulti: any,
  getBluecrownOdds: any,
  getJackpotOdds: any,
  gridSizes: any,
  bestHit: any
) {
  let desc = getPanelSentence(idx, level, getUpgradeQTY) ?? template;

  // Replace { with current upgrade qty
  desc = desc.split('{').join(gameFill(upgradeQTY, 'Comma'));

  // Replace } with multiplier notation
  const multStr = gameFill(1 + upgradeQTY / 100, 'MultiplierInfo');
  desc = desc.split('}').join(multStr);

  // Replace $ with upgrade-specific value
  const dollarValue = getDollarValue(idx, getUpgradeQTY, getBluecrownMulti, getJackpotOdds, gridSizes, bestHit, level);
  if (dollarValue !== null) {
    desc = desc.split('$').join(String(dollarValue));
  }

  if (idx === 15) {
    const odds = getBluecrownOdds();
    if (odds > 0) {
      desc += odds >= BLUECROWN_ODDS_CAP
        ? ` (Blue Crown chance capped at ${BLUECROWN_ODDS_CAP * 100}%, more levels do nothing)`
        : ` (current Blue Crown chance: ${Math.round(odds * 10000) / 100}%, max ${BLUECROWN_ODDS_CAP * 100}%)`;
    }
  }

  // Strip @ markers (in-game annotation/reference notation)
  desc = desc.split('@').join('');

  // Replace underscores with spaces for display
  desc = desc.replace(/_/g, ' ');

  return desc.trim();
}

// game: the panel drops the upgrade's own sentence for its own one here: a tile not unlocked yet, and the two at their cap
const getPanelSentence = (idx: any, level: any, getUpgradeQTY: any) => {
  if (idx === 1 && level >= 17) return "Your_max_possible_number_is_19,_that's_the_MAXIMUM_max_number_there_is!!!";
  if (idx === 2 && level >= 16) return "Your_grid_is_12x6,_that's_a_full_grid_right_there!_Rock_on!";
  if (idx === 12 && getUpgradeQTY(12) === 0) return 'Unlocks_the_chance_to_reveal_Multiplier_Tiles_instead_of_boring_Number_Tiles!';
  if (idx === 17 && getUpgradeQTY(17) === 0) return 'Unlocks_the_chance_to_reveal_Additive_Tiles!';
  if (idx === 23 && getUpgradeQTY(23) === 0) return 'Unlocks_the_chance_to_reveal_JACKPOT_Tiles!_These_are_awesome!';
  return null;
};

/**
 * Returns the $ replacement value for upgrades that have special descriptions.
 * Returns null if no special handling needed.
 */
function getDollarValue(idx: any, getUpgradeQTY: any, getBluecrownMulti: any, getJackpotOdds: any, gridSizes: any, bestHit: any, level: any) {
  switch (idx) {
    case 1: {
      // Numbahs: max tile number = round(1 + (QTY(1) + 1 + min(1, floor((QTY(1)+1)/9))))
      const qty1 = getUpgradeQTY(1);
      return Math.round(1 + (qty1 + 1 + Math.min(1, Math.floor((qty1 + 1) / 9))));
    }

    case 2: {
      // Grid_Expansion: shows next grid size
      // gridSizes[level] = "cols,rows" for next expansion; current is gridSizes[level]
      const nextSize = gridSizes[level + 1];
      if (!nextSize) return null;
      const [cols, rows] = nextSize.split(',').map(Number);
      const currentSize = gridSizes[level] ?? '0,0';
      const [curCols, curRows] = currentSize.split(',').map(Number);
      return `Expands_your_grid_to_${cols}x${rows}_tiles,_that's_${cols * rows}_total_tiles!_Way_more_than_your_current_${curCols}x${curRows}_grid.`;
    }

    case 12: {
      // Multiplier_Madness: shows current tile multiplier
      const qty12 = getUpgradeQTY(12);
      const multiplierTable: string[] = gameTables.mineheadUpgradeTables[12];
      return (multiplierTable[qty12] ?? '8') + 'x';
    }

    case 14: {
      // Bluecrown upgrade: shows current bluecrown multiplier
      const multi = getBluecrownMulti();
      return gameFill(multi, 'MultiplierInfo') + 'x';
    }

    case 17: {
      // Additive tiles: shows current additive %
      const qty17 = getUpgradeQTY(17);
      const additiveTable: string[] = gameTables.mineheadUpgradeTables[17];
      return (additiveTable[qty17] ?? '10000') + '%';
    }

    case 23: {
      // Jackpot odds: shows 1-in-N chance
      return Math.ceil(1 / getJackpotOdds());
    }

    case 24: {
      // Jackpot tiles: shows tile count
      return Math.round(3 + getUpgradeQTY(24));
    }

    case 26: {
      // Cost reduction: shows effective % reduction
      const qty26 = getUpgradeQTY(26);
      return Math.round(10000 * (1 - 1 / (1 + qty26 / 100))) / 100;
    }

    case 28: {
      // Miney_Farmey_III: shows per-power-10 bonus and current total
      const qty28 = getUpgradeQTY(28);
      const logBestHit = Math.log10(Math.max(1, bestHit));
      return `+${gameFill(qty28, 'Comma')}% Mine Currency per POW 10 of your best ever hit, so +${gameFill(qty28 * logBestHit, 'Big')}% total`;
    }

    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Exported helpers used by research.js to replace its internal stubs
// ---------------------------------------------------------------------------

// researchData[10]: the sprite id of each opponent slot (MineH<id>.png)
export const getMineheadOpponentSpriteId = (index: number): number | string => (researchData as any)?.[10]?.[index] ?? index;

/**
 * Returns the opponent-defeat bonus for a given minehead index.
 * Game logic: BonusQTY(t) = opponentsBeat > t ? researchData[20][t] : 0
 * This is NOT the same as upgradeQTY (bonusPerLevel * level).
 */
export const getMineheadBonusQTY = (account: any, upgradeIndex: any) => {
  const opponentsBeat = account?.minehead?.opponentsBeat ?? 0;
  if (opponentsBeat <= upgradeIndex) return 0;
  return account?.minehead?.opponents?.[upgradeIndex]?.bonusValue ?? 0;
};

/**
 * Returns the total number of Glimbo trades made across all items.
 * Used by research.js for grid square 168 (Glimbo DR multiplier).
 */
export const getMineheadGlimboTotalTrades = (account: any) =>
  account?.minehead?.glimboTotalTrades ?? 0;

/**
 * handleGlimbo_Cost for a given trade count. The 1e9 check runs BEFORE the companion discount, and the two
 * branches floor that discount differently: 0.2 under 1e9 (floored cost), 0.01 above it (since 2.3.525).
 */
export const getGlimboTradeCost = (trades: number, costBase: number, eventDiscount: number, companion57: number) => {
  const uncappedCost = (1 + trades + 1.5 * trades) * Math.pow(costBase, trades) * eventDiscount;
  return uncappedCost < 1e9
    ? Math.floor(Math.max(1, uncappedCost * Math.max(0.2, 1 - companion57 / 100)))
    : uncappedCost * Math.max(0.01, 1 - companion57 / 100);
};

const GLIMBO_AFFORD_CAP = 10000;

/**
 * Trades in a row that `have` items pay for (the game takes one trade per click, each priced off the new count),
 * and the max LV those trades add. Takes a parsed glimbo trade.
 */
export const getGlimboAffordableTrades = (trade: any, have: number) => {
  const { trades = 0, costBase = 1, eventDiscount = 1, companion57 = 0, multiplier = 1 } = trade ?? {};
  let count = 0;
  let spent = 0;
  while (count < GLIMBO_AFFORD_CAP) {
    const next = getGlimboTradeCost(trades + count, costBase, eventDiscount, companion57);
    if (spent + next > have) break;
    spent += next;
    count++;
  }
  const maxLevelGain = Math.round(multiplier * (trades + 1 + count)) - Math.round(multiplier * (trades + 1));
  return { count, maxLevelGain };
};
