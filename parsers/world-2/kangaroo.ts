import { getOreMuncherMulti } from '@parsers/world-1/oreMunchers';
import { poppyBonuses, poppyTarBonuses } from '@website-data';
import { gameFill } from '@utility/helpers';
import { getUpgradeVaultBonus } from '@parsers/misc/upgradeVault';
import { getGambitBonus } from '@parsers/world-5/caverns/gambit';
import { getLegendTalentBonus } from '@parsers/world-7/legendTalents';
import { getEventShopBonus, isCompanionBonusActive } from '@parsers/misc';
import { getFountainBonusTotal } from '@parsers/world-5/caverns/the-fountain';
import { getMeritocracyBonus } from '@parsers/world-2/voteBallot';
import { getJellyBonus } from '@parsers/world-7/jellyOperator';
import { getClickerCheapener } from '@parsers/world-7/menagerie';
import { getPetArenaCrucBonus } from '@parsers/world-4/breeding';
import { OPT } from '@parsers/accountOptions';

// Menagerie boost 18 makes Poppy's first upgrade cheaper
const POPPY_CHEAPENER_BOOST = 18;

export const getKangaroo = (idleonData: any, accountData: any) => {
  return parseKangaroo(accountData);
}

const megaFishDesc = [
  'Unlocks_the_first_3_upgrades_in_the_Tar_Pit,_visit_through_top_left_corner',
  'Boosts_all_of_Poppy\'s_Bonuses_by_1.5x_their_base_amount',
  'Adds_two_more_Reset_Spirals_to_upgrade,_and_gives_+5_Pts_when_Fisheroo_Resetting',
  'Boosts_all_of_Poppy\'s_Bonuses_by_2x_their_base_amount.',
  'Unlocks_another_3_upgrades_in_the_Tar_Pit,_and_boosts_Tartar_Fish_gain_by_3x',
  'The_Fishing_Buddy_upgrade_now_gives_+50%_Bluefin_caught_and_+50%_Shiny_Speed_per_Lv_past_Lv.5!',
  'Boosts_all_of_Poppy\'s_Bonuses_by_2.5x_their_base_amount',
  'Unlocks_the_final_2_upgrades_in_the_Tar_Pit,_and_boosts_Tartar_Fish_gain_by_another_3x',
  'Boosts_all_of_Poppy\'s_Bonuses_by_3x_their_base_amount',
  'Shiny_fishing_is_1%_faster_per_upgrade_LV_of_the_Tasty_Fishbait_upgrade',
  'All_upgrades,_including_Tar_Pit_upgrades,_are_5%_cheaper_per_LV_of_King_Worm_upgrade',
  'Poppy\'s_bonuses_are_now_{x_higher_than_they_were_at_first'
];

// game: the Megafish names list (N.js, the Poppy menu's GenINFO[17])
const MEGAFISH_NAMES = ['Squid', 'Sequin', 'Nautilus', 'Koi', 'Angler', 'Leech', 'Aquaray', 'Jettison', 'Shoal', 'Eel', 'Marlin', 'Eclectic'];

const resetBonusesDesc = [
  '{x_bluefin_fish_caught',
  '{x_shiny_fishing_speed_and_luck',
  'All_upgrades_are_{x_cheaper',
  'Other_Reset_bonuses_are_{x_higher',
  '{x_Tartar_fish_caught'
];

const parseKangaroo = (account: any) => {
  const fish = account?.accountOptions?.[OPT.kangarooFish] ?? 0;
  const progress = account?.accountOptions?.[OPT.kangarooFishCaught];
  // Event shop 52 "Fishmaxxing" - one flag worth 5x fish and 75% off every Poppy upgrade.
  const fishmaxxing = getEventShopBonus(account, 52);
  const megaFishCount = account?.accountOptions?.[OPT.kangarooMegaFish] ?? 0;
  const fishingBuddyLevel = account?.accountOptions?.[OPT.kangarooFishingBuddyLevel] ?? 0;
  const vaultUpgradeBonus = getUpgradeVaultBonus(account?.upgradeVault?.upgrades, 45);
  const fountainPoppyBonus = getFountainBonusTotal(account?.hole?.holesObject, 1, 18);
  // game: "Summoning:RooCatchFishQTY"
  const baseFishRate = (1 + Math.min(5, fishingBuddyLevel))
    * Math.max(1, 1 + 0.5 * (fishingBuddyLevel - 5)
      * getMegaFish(account, 5)) * getResetBonuses(account, 0)
    * (1 + vaultUpgradeBonus / 100)
    * (1 + 3 * getPetArenaCrucBonus(account, 7))
    * (1 + getGambitBonus(account, 8) / 100)
    * getOreMuncherMulti(account, 4, 2)
    * (1 + getJellyBonus(account, 20) / 100)
    * (1 + fountainPoppyBonus / 100)
    // Meritocracy Bonus 12 (2.3.525 fix): was missing from Poppy's fish gain, only boosted Orion.
    * (1 + getMeritocracyBonus(account, 12) / 100)
    * (1 + 4 * fishmaxxing)
    * (10 * (account?.accountOptions?.[OPT.kangarooTastyFishbaitLevel] ?? 0) + (100 * (account?.accountOptions?.[OPT.kangarooSuperYummyBaitLevel] ?? 0) +
      1e3 * (account?.accountOptions?.[OPT.kangarooKingWormLevel] ?? 0)) + (50 * (account?.accountOptions?.[OPT.kangarooJuicyWormLevel] ?? 0)
      + 200 * (account?.accountOptions?.[OPT.kangarooMultihookFishingLevel] ?? 0))) * getShinyMulti(account, -1)
    * (1 + (8 * (account?.accountOptions?.[OPT.kangarooBluefinFrenzyLevel] ?? 0)) / 100);
  const catchReq = 30 / (1 + (5 * (account?.accountOptions?.[OPT.kangarooQuickReelingLevel] ?? 0)) / 100)
  const fishRate = baseFishRate * (60 / catchReq)

  // Fish don't accrue straight into the fish counter. Elapsed seconds bank into accountOptions[288]
  // (online and offline alike), and only convert to fish while the Poppy menu is actually open in
  // game. A player who hasn't visited Poppy in days carries a bank worth days of fish that the raw
  // counter doesn't show, so any timer using `fish` alone stays frozen instead of counting down.
  const pendingFish = Math.floor((account?.accountOptions?.[OPT.kangarooFishCatchBank] ?? 0) / catchReq) * baseFishRate;
  const totalFish = fish + pendingFish;
  // The bank converts into fish caught too, and the game opens upgrades from that (N.js RooCatchREQ conversion)
  const fishCaught = progress == null ? undefined : progress + pendingFish;

  const respec = getBestRespec(account);
  const currentDiscount = Math.max(1, getResetBonuses(account, 2));

  const upgrades = poppyBonuses.map((upgrade, i) => {
    const base = i === 0 ? 1 + (account?.accountOptions?.[OPT.kangarooTastyFishbaitLevel] ?? 0) : 1;
    const commonFactor = base
      * (1 / (1 + (10 * (account?.accountOptions?.[OPT.kangarooFishyDiscountLevel] ?? 0)) / 100))
      * (1 / (1 + 3 * fishmaxxing))
      * (1 / (1 + (15 * (account?.accountOptions?.[OPT.kangarooFishyReductionsLevel] ?? 0)) / 100))
      * (1 / (1 + (5 * getMegaFish(account, 10)
        * (account?.accountOptions?.[OPT.kangarooKingWormLevel] ?? 0)) / 100));

    // game: "Summoning:RooCost"
    const cost = commonFactor
      * (1 / Math.max(1, getResetBonuses(account, 2)))
      * getClickerCheapener(account, POPPY_CHEAPENER_BOOST, i)
      * upgrade?.x1
      * Math.pow(upgrade?.x2, account?.accountOptions?.[268 + i] ?? 0)

    const level = account?.accountOptions?.[268 + i]
    const nextLvReq = poppyBonuses?.[i + 1]?.x3;
    // Fishing Buddy past Lv 5 adds nothing until Megafish 6, and the game says so in place of its text
    const pondFull = i === 7 && fishingBuddyLevel > 4 && megaFishCount < 6;
    const newDesc = pondFull
      ? 'Pond_full,_no_space_for_more_buddies.'
      : formatDescription(account, level, upgrade?.desc, 0, i, poppyBonuses);

    return {
      ...upgrade,
      cost,
      // What it costs after respeccing every reset point into Cheaper and Other, when that is cheaper
      respecCost: respec && respec.discount > currentDiscount ? cost * currentDiscount / respec.discount : null,
      level,
      nextLvReq,
      desc: newDesc,
      unlocked: i === 0 || fishCaught >= upgrade?.x3
    }
  });
  // The first upgrade is always open, so the next goal is the first later one still short
  const nextLvReqIndex = upgrades?.findIndex(({ x3 }, i) => i > 0 && !(fishCaught >= x3));
  // null with no save: no fish caught, so no next upgrade to count toward. 0 is every upgrade unlocked
  const nextLvReq = progress == null ? null : poppyBonuses?.[nextLvReqIndex]?.x3 ?? 0;

  // TAR
  const tarFishUnlocked = Math.min(8, Math.round(3 * getMegaFish(account, 0)
    + (3 * getMegaFish(account, 4) + 2 * getMegaFish(account, 7))));
  const tarFishOwned = account?.accountOptions?.[OPT.kangarooTarFish] ?? 0;
  const tarFishRate = (1 / (1 + 0.05 *
      (account?.accountOptions?.[OPT.kangarooSuperTarbaitLevel] ?? 0)))
    * 1800 * (1 / Math.max(1, getResetBonuses(account, 4) * (1 + getJellyBonus(account, 39) / 100)))
    * (1 / (1 + 2 * getMegaFish(account, 4)))
    * (1 / (1 + 2 * getMegaFish(account, 7)));

  // Same banked-then-converted pattern as fish, via accountOptions[305].
  const pendingTarFish = Math.floor((account?.accountOptions?.[OPT.kangarooTarFishBank] ?? 0) / tarFishRate);
  const totalTarFishOwned = tarFishOwned + pendingTarFish;

  const tarUpgrades = poppyTarBonuses.map((tarUpgrade, i) => {
    const base = (1 / (1 + (5 * getMegaFish(account, 10) * (account?.accountOptions?.[OPT.kangarooKingWormLevel] ?? 0)) / 100));
    const cost = (account?.accountOptions?.[297 + i] ?? 0)
      + base * tarUpgrade?.x1
      * Math.pow(tarUpgrade?.x2, account?.accountOptions?.[297 + i] ?? 0);

    const level = account?.accountOptions?.[297 + i];
    const newDesc = formatDescription(account, level, tarUpgrade?.desc, 1, i, poppyTarBonuses);

    return {
      ...tarUpgrade,
      cost,
      level,
      desc: newDesc,
      unlocked: i < tarFishUnlocked
    }
  });

  const baseShinyRate = getResetBonuses(account, 1)
    * (account?.accountOptions?.[OPT.kangarooShinyLureLevel] ?? 0) * (1 + (getMegaFish(account, 9) * (account?.accountOptions?.[OPT.kangarooTastyFishbaitLevel] ?? 0)) / 100)
    * Math.max(1, 1 + 0.5 * ((account?.accountOptions?.[OPT.kangarooFishingBuddyLevel] ?? 0) - 5) * getMegaFish(account, 5));
  const shinyRate = .05 * baseShinyRate * 1200;
  const shinyReq = 7200 / (1 + (4 * (account?.accountOptions?.[OPT.kangarooLightningQuicknessLevel] ?? 0)) / 100);
  const shinyRatePercent = 100 * Math.max(0, shinyRate / shinyReq)
  const shinyProgress = 100 * Math.max(0, (account?.accountOptions?.[OPT.kangarooShinyProgress] ?? 0) / shinyReq);
  const legendTalentBonus = getLegendTalentBonus(account, 26);

  const totalFishRate = 50 * getMegaFish(account, 1)
    + (50 * getMegaFish(account, 3)
      + (50 * getMegaFish(account, 6)
        + (50 * getMegaFish(account, 8)
          + (50 * Math.min(1, getMegaFish(account, 11))
            + 25 * Math.max(0, getMegaFish(account, 11) - 1)))));

  const companionBonus = isCompanionBonusActive(account, 51) ? account?.companions?.list?.at(51)?.bonus : 0;

  // 1. Calculate the shared multiplier first
  const baseMultiplier = (1 + legendTalentBonus / 100) * (1 + totalFishRate / 100) * (1 + companionBonus);
  const upgradeLevel = account?.accountOptions?.[OPT.kangarooBonusesFromPoppyLevel] || 0;

// 2. Define the unique data for each bonus
  const bonusData = [
    { name: 'Fishing Eff', base: 3, offset: 0, percentage: true },
    { name: 'Defence', base: 3, offset: 1, percentage: false },
    { name: 'Fishing XP', base: 5, offset: 2, percentage: true },
    { name: 'Accuracy', base: 2, offset: 3, percentage: true },
    { name: 'Total DMG', base: 2, offset: 4, percentage: true },
    { name: 'AFK Gains', base: 0.5, offset: 5, percentage: true },
    { name: 'Cash', base: 3, offset: 6, percentage: true }
  ];

// 3. Construct the final array
  const bonuses = [
    { name: 'Fish/minute', bonus: fishRate }, // Keep the unique one at the top
    ...bonusData.map(({ name, base, offset, percentage }) => ({
      name,
      bonus: base * baseMultiplier * Math.max(0, Math.ceil((upgradeLevel - offset) / 7)),
      percentage,
      // Bonus k opens at Bonuses from Poppy Lv k + 1, where its value turns positive; the game draws a lock before
      unlocked: upgradeLevel > offset,
      unlockLevel: offset + 1
    }))
  ];

  const megaFish = megaFishDesc.map((description, index) => ({
    description,
    name: MEGAFISH_NAMES[index],
    // game: "X_Megafish", the last one "N_Eclectic_Megafish" past 12 (ActorEvents_670 _event_8)
    title: index === 11 && megaFishCount > 12
      ? `${megaFishCount - 11} ${MEGAFISH_NAMES[index]} Megafish`
      : `${MEGAFISH_NAMES[index]} Megafish`,
    unlocked: index + 1 <= account?.accountOptions?.[OPT.kangarooMegaFish],
    ...(index === 11 ? {
      // game: ActorEvents_670 _event_8 draws (OLA[279] - 11) + "_Megafish" once 11 < OLA[279] (2.3.540, was 12)
      amount: (account?.accountOptions?.[OPT.kangarooMegaFish] ?? 0) - 11,
      totalBonus: 1 + totalFishRate / 100
    } : {})
  }));
  const resetBonuses = resetBonusesDesc.map((desc, i) => ({
    desc: desc.replace('{', '' + Math.round(100 * getResetBonuses(account, i)) / 100),
    level: account?.accountOptions?.[291 + i],
    // game draws min(3 + 2 * Megafish(2), 5) spirals: the last two come with Megafish 3 (N.js RooReset images)
    unlocked: i < 3 || getMegaFish(account, 2) > 0
  }));
  const unspentResetPoints = account?.accountOptions?.[OPT.kangarooResetPointsUnspent] ?? 0;
  // game: each Fisheroo Reset or Greatest Catch adds 10 + 5 * Megafish(2) + Tarrific Resets Lv + Fisheroo Investing Lv
  const nextResetPoints = 10 + 5 * getMegaFish(account, 2)
    + (tarUpgrades?.[5]?.level ?? 0) + (upgrades?.[9]?.level ?? 0);
  const totalMulti = getShinyMulti(account, -1);
  const allMultipliers = [0, 1, 2, 3, 4, 5].map((index) => ({
    multi: getShinyMulti(account, index),
    amount: account?.accountOptions?.[281 + index] ?? 0
  }));

  return {
    resetBonuses,
    upgrades,
    bonuses,
    fish,
    pendingFish,
    totalFish,
    progress,
    nextLvReq,
    megaFish,
    fishRate,
    tarFishRate,
    tarFishOwned,
    pendingTarFish,
    totalTarFishOwned,
    totalMulti,
    allMultipliers,
    tarUpgrades,
    shinyProgress,
    shinyRate,
    shinyRatePercent,
    fishCaught,
    unspentResetPoints,
    nextResetPoints,
    respec
  }
}

// game: with 1 Megafish, Poppy's reset menu has a free button that returns every spent reset point (N.js: OLA[290] +=
// OLA[291 + r], OLA[291 + r] = 0). Upgrades cost / ((1 + 0.15 Cheaper) * (1 + 0.04 Other)), the Other part only while
// Cheaper > 0, and the Other spiral opens at Megafish 3. The product peaks at Cheaper = (N + 1/0.04 - 1/0.15) / 2.
const getBestRespec = (account: any) => {
  if (getMegaFish(account, 0) < 1) return null;
  const points = [290, 291, 292, 293, 294, 295]
    .reduce((sum, index) => sum + (account?.accountOptions?.[index] ?? 0), 0);
  if (!(points > 0)) return null;
  const otherOpen = getMegaFish(account, 2) > 0;
  const discountAt = (cheaper: number) => (1 + 0.15 * cheaper) * (cheaper > 0 && otherOpen ? 1 + 0.04 * (points - cheaper) : 1);
  let cheaper = points;
  if (otherOpen) {
    const peak = Math.round((points + 1 / 0.04 - 1 / 0.15) / 2);
    cheaper = [peak - 1, peak, peak + 1]
      .map((value) => Math.min(points, Math.max(1, value)))
      .reduce((best, value) => discountAt(value) > discountAt(best) ? value : best);
  }
  return { cheaper, other: points - cheaper, discount: discountAt(cheaper) };
}

const formatDescription = (account: any, level: any, desc: any, upgradesIndex: any, i: any, data: any) => {
  const index = Math.round(268 + 29 * upgradesIndex + i);
  const optionValue = account?.accountOptions?.[index] ?? 0;
  const lvl = level ?? 0;
  let newDesc = desc;
  newDesc = newDesc.replace('{', gameFill(optionValue * (data[i]?.x6), 'Comma'));
  newDesc = newDesc.replace(']', '' + Math.round(100 + (lvl * (data[i]?.x6))) / 100);
  newDesc = newDesc.replace('~', gameFill(100 * (1 - 1 / (1 + lvl * (data[i]?.x6) / 100)), 'Small'));
  newDesc = newDesc.replace('?', gameFill((data[i]?.x6) * (lvl / (40 + lvl)), 'Small'));
  return newDesc;
}

const getMegaFish = (account: any, i: any) => {
  return (account?.accountOptions?.[OPT.kangarooMegaFish]) > i ? (11 === i
    ? (account?.accountOptions?.[OPT.kangarooMegaFish]) - 11
    : 1) : 0;
}

const getShinyMulti = (account: any, i: any) => {
  let base = 1;
  if (i < 0) {
    base *= getShinyMulti(account, 0);
    base *= getShinyMulti(account, 1);
    base *= getShinyMulti(account, 2);
    base *= getShinyMulti(account, 3);
    base *= getShinyMulti(account, 4);
    base *= getShinyMulti(account, 5);
    return base;
  }
  else {
    if (i === 0) base = 30;
    if (i === 1) base = 50;
    if (i === 2) base = 100;
    if (i === 3) base = 150;
    if (i === 4) base = 250;
    if (i === 5) base = 500;
  }
  return 1 + (base * Math.log(Math.max(1, account?.accountOptions?.[Math.round(281 + i)] ?? 0))) / 100;
}

const getResetBonuses = (account: any, i: any) => {
  const base = 0 === i
    ? (1 + 0.4 * (account?.accountOptions?.[OPT.kangarooResetBluefin] ?? 0))
    : 1 === i
      ? (1 + 0.3 * (account?.accountOptions?.[OPT.kangarooResetShiny] ?? 0))
      : 2 === i
        ? (1 + 0.15 * (account?.accountOptions?.[OPT.kangarooResetCheaper] ?? 0))
        : 3 === i
          ? (1 + 0.04 * (account?.accountOptions?.[OPT.kangarooResetOtherBonuses] ?? 0))
          : (1 + 0.2 * (account?.accountOptions?.[OPT.kangarooResetTartar] ?? 0));
  const secondBase = i !== 3 && 0 < (account?.accountOptions?.[291 + i] ?? 0) ? 1 + .04 * (account?.accountOptions?.[OPT.kangarooResetOtherBonuses] ?? 0) : 1;
  return base * secondBase;
}
export const getKangarooBonus = (bonuses: any, bonusName: any) => {
  return bonuses?.find(({ name }: any) => name === bonusName)?.bonus;
}