import '../../polyfills';
import { describe, expect, it } from 'vitest';
import {
  getArmoryCostReduction,
  getArmoryUpgradeBonus,
  getArmoryUpgradeCost,
  getOptimizedArmoryUpgrades,
  getOrbletMarketBonus,
  getOutpostRogBonus,
  getRoyalGuardian,
  getRoyalStatueBonus,
  getStatueFlairExpMulti,
  getStatueFlairMarbleTotals
} from '@parsers/class-specific/royalGuardian';
import { lavaLog } from '@utility/helpers';
import { liveCount } from '@parsers/catalog';
import { armoryUpgrades, orbletMarket, research, royalResources, statues } from '@website-data';

// Every number in GAME was read out of the running game (patch 2.3.525) over the debug server, on
// the save reproduced by buildRoyalG()/buildRoyalMaps() below. Handlers: ArmoryUpgCost (by display
// slot), ArmoryUpgBonus, OrbletMarketCost, OrbletMarketBonus, ResNodeQTYmax, OutpostROGbon,
// ArmoryUpgUNLOCKED, ArmoryUpgTotal, SF_unlocked, StatueBon, StatueUpgOdds, OutpostKillsReq,
// TotalStatz.
//
// 2.3.527 re-baseline. Three groups moved, each traced to a specific patch-note change rather than
// re-captured on this save (the fixture is synthetic, so re-capturing means overwriting a real
// kingdom in the live client):
//   costs   - ArmoryUpgCost went 35/1.28^slot/(3+6*slot) -> 25/1.24^slot/(3+5*slot). The new
//             formula was verified against the live game across all 69 display slots on a real
//             save before these were regenerated from it.
//   bonuses - index 58 Solo_Militia_Status dropped 5%/lv -> 4%/lv, so 11 levels pay 44 not 55.
//   resMax  - RoyalResources baseMaxQuantity rose for two W2 sand nodes (6x on 23, 2x on 26).
const GAME = {
  total: 26,
  unlocked: 7,
  sf: 0,
  costs: [0, 42.99846915390149, 51.14399023006808, 0, 407.8268736, 410.427508736, 599.8104877670401,
    856.4566722297856, 1201.7439411392677, 1663.437194804865, 2277.5227592203278, 3090.5554121344526,
    4162.658427516266, 1392.8387246356015, 741.6456550236155, 9826.296952586863, 12965.672850772304,
    17045.954475617757, 22337.948524184543, 29188.252738267805, 38040.037140117995, 49459.43469713206,
    64169.03694224207, 83090.3848264501, 107397.84316720482, 138586.8753455183, 178560.52720299122,
    57434.731983037316, 295197.8746444109, 378844.1535296664, 485637.24870032637, 621869.6063095945,
    795520.7900461723, 1016704.8526528749, 1298235.2678041353, 1656338.0827151951, 2111551.8973580454,
    2689863.269465069, 3424138.710895639, 4355930.239891696, 5537751.313058271, 7035944.919527042,
    8934296.981468663, 11338587.605777508, 14382322.223622004, 18233946.81193907, 23105929.4425677,
    29266188.39953039, 37052470.11994325, 46890434.61434136, 59316399.78714182, 75005939.20910046,
    94809832.92585982, 119799253.52821954, 151322549.64318237, 191076590.89010194, 241196393.07609558,
    304367688.6760963, 383968293.92291427, 484245610.8204617, 610539466.0988721, 769561824.7276608,
    969747842.2509731, 1221696387.0811617, 1538722757.7161856, 1937552074.360145, 2439189032.148754,
    307000873.01927495, 3863124595.0460954],
  bonuses: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 44, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  orbCost: [2, 3, 5, 10, 25, 20, 50, 100, 200, 500],
  orbBon: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  resMax: [5000000, 75000, 7500, 250000, 250000, 150000, 350000, 10000, 50000, 100000, 25000, 20000,
    200000, 60000, 1000000, 25000, 0, 0, 0, 0, 75000, 75000000, 1250000, 150000, 18750000, 6250,
    25000, 50000, 2000000, 125000, 625000, 250000, 3750000, 37500000, 7500000, 12500000, 25000000,
    0, 0, 0, 125000000, 62500000, 93750, 156250, 250000, 37500, 25000000, 625000, 1250000,
    100000000, 375000000, 3750000, 40000000, 625000000, 12500000, 9375000, 6250000, 62500000, 0, 0,
    2500000000, 1562500000, 93750000, 187500000, 31250000, 3750000000, 6250000, 625000000,
    62500000, 15625000, 3125000, 625000, 1875000, 312500000, 625000000, 937500000, 6250000000, 0,
    0, 0],
  rog: [1.2439024390243902, 1, 1, 1],
  statueBon: [0, 0, 0, 0, 0, 0, 0, 0],
  statueOdds: [0.04, 0.02, 0.01, 0.004, 0.002, 0.001, 0.0004, 0.0001],
  killReq: [156.39405897989235, 188.29877301257415, 500, 1000, 2000, 7500, 20000],
  // Index 3 (TotalStatz(3)) is deliberately not captured: the game caches it in DNSM, so a
  // captured value can disagree with the fixture's own resource array. The test recomputes it.
  statz: [0, 5, 0, null, 7]
};

// AllMasterclassCostRedux was 0.2 on that save: legend talent 23 active, no bon_p bundle, orblet
// BARGAIN still at level 0.
const account = {
  bundles: [],
  accountOptions: { 480: 0, 499: 0 },
  legendTalents: { talents: [{ originalIndex: 23, bonus: 5 }] }
};

const buildRoyalG = () => {
  const armory = new Array(99).fill(0);
  armory[9] = 1;
  armory[30] = 1;
  armory[31] = 1;
  armory[46] = 12;
  armory[58] = 11;
  return [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [394.300168856871, ...new Array(79).fill(0)],
    armory,
    [340, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    new Array(160).fill(0),
    new Array(160).fill(0),
    [], [], [], [], [], [], [], [], [], [], [], [], [], [], [], [],
    new Array(50).fill(0),
    new Array(15).fill(0)
  ];
};

const OUTPOST_MAPS = [1, 2, 14, 16, 19, 24, 26];

const buildRoyalMaps = () => {
  const maps = new Array(400).fill(null).map(() => []);
  OUTPOST_MAPS.forEach((mapIndex) => {
    maps[mapIndex] = [0, 0, 0, 0, 0, 0, 0, 0, -1, -1, 0, 211111111, 0];
  });
  maps[1][1] = 1;
  maps[1][8] = 7;
  maps[2][1] = 1;
  maps[2][8] = 8;
  maps[16][1] = 1;
  maps[19][1] = 1;
  maps[24][1] = 1;
  maps[27] = [3772.9037558687082]; // kill progress towards an outpost, not an outpost yet
  return maps;
};

const parse = (royalG) => getRoyalGuardian(
  { RoyalG: JSON.stringify(royalG), RoyalMaps: JSON.stringify(buildRoyalMaps()) },
  account,
  []
);

const close = (actual, expected) =>
  expect(Math.abs(actual - expected) / Math.max(1, Math.abs(expected))).toBeLessThan(1e-9);

describe('royal guardian parser matches the live game', () => {
  const parsed = parse(buildRoyalG());

  it('armory totals and unlocked shelf count', () => {
    expect(parsed.armory.totalLevels).toBe(GAME.total);
    expect(parsed.armory.unlockedSlots).toBe(GAME.unlocked);
  });

  it('every ArmoryUpgBonus', () => {
    GAME.bonuses.forEach((expected, index) => close(parsed.armory.upgrades[index].bonus, expected));
  });

  it('every ArmoryUpgCost, keyed by display slot', () => {
    GAME.costs.forEach((expected, slot) => {
      close(parsed.armory.upgrades.find((upgrade) => upgrade.slot === slot).cost, expected);
    });
  });

  it('orblet market costs and bonuses', () => {
    GAME.orbCost.forEach((expected, index) => close(parsed.orbletMarket[index].cost, expected));
    GAME.orbBon.forEach((expected, index) => close(parsed.orbletMarket[index].bonus, expected));
  });

  it('royal statue bonuses and upgrade odds', () => {
    GAME.statueBon.forEach((expected, index) => close(parsed.royalStatues[index].bonus, expected));
    GAME.statueOdds.forEach((expected, index) => close(parsed.royalStatues[index].upgradeOdds, expected));
  });

  it('statue flair stays locked without ArmoryUpgBonus(78)', () => {
    expect(parsed.statueFlair.unlocked).toBe(GAME.sf === 1);
  });

  it('every ResNodeQTYmax', () => {
    GAME.resMax.forEach((expected, index) => close(parsed.resources[index].maxQuantity, expected));
  });

  it('OutpostROGbon for all four stats', () => {
    GAME.rog.forEach((expected, index) => close(parsed.outpostStats.rogBonuses[index].value, expected));
  });

  it('TotalStatz aggregates', () => {
    expect(parsed.outpostStats.totalNodeLevels).toBe(GAME.statz[0]);
    expect(parsed.outpostStats.totalUpgradeLevels).toBe(GAME.statz[1]);
    expect(parsed.outpostStats.purifiedMaps).toBe(GAME.statz[2]);
    expect(parsed.outpostStats.built).toBe(GAME.statz[4]);
    // TotalStatz(3) is cached in DNSM and lags the live resource count, so recompute it here.
    close(parsed.outpostStats.resourceLogTotal, lavaLog(394.300168856871));
  });

  it('OutpostKillsReq, both the override table and the fallback', () => {
    OUTPOST_MAPS.forEach((mapIndex, i) => {
      close(parsed.outposts.find((outpost) => outpost.mapIndex === mapIndex).killsRequired, GAME.killReq[i]);
    });
  });

  it('only maps with a 13-slot entry count as outposts', () => {
    expect(parsed.outposts.map((outpost) => outpost.mapIndex)).toEqual(OUTPOST_MAPS);
    parsed.outposts.forEach((outpost) => expect(outpost.ranks).toEqual([0, 0, 0, 0, 0]));
  });
});

describe('royal guardian parser matches the live game, with levels seeded in', () => {
  // Read back out of the game with a synchronous set/read/restore, so the save never saw them.
  const royalG = buildRoyalG();
  royalG[0][0] = 3;   // royal statue 0
  royalG[2][45] = 5;  // Royal Reverence
  royalG[2][78] = 1;  // Statue Flair unlock
  royalG[22][3] = 2;  // statue flair on statue 3
  royalG[23][1] = 4;  // orblet HYDRATION
  const parsed = parse(royalG);

  it.each([
    ['StatueBon(0)', () => parsed.royalStatues[0].bonus, 241.5],
    ['StatueUpgOdds(0)', () => parsed.royalStatues[0].upgradeOdds, 0.025],
    ['ArmoryUpgBonus(45)', () => parsed.armory.upgrades[45].bonus, 5],
    ['OrbletMarketCost(1)', () => parsed.orbletMarket[1].cost, 8],
    ['OrbletMarketBonus(1)', () => parsed.orbletMarket[1].bonus, 20],
    ['SF_costo(3)', () => parsed.statueFlair.statues[3].cost, 1000],
    ['SF_bonus(3)', () => parsed.statueFlair.statues[3].bonus, 1400],
    ['StatueEXPmulti(3)', () => parsed.statueFlair.statues[3].expMulti, 15],
    ['SF_unlocked flips on ArmoryUpgBonus(78)', () => parsed.statueFlair.unlocked, true]
  ])('%s', (_label, read, expected) => {
    if (typeof expected === 'boolean') expect(read()).toBe(expected);
    else close(read(), expected);
  });
});

describe('ArmoryUpgCost applies the Jelly Operator armory discounts (2.3.531)', () => {
  // Jelly bonus 11 is 50 and 26 is 30 once every obstruction is down.
  const jellyAccount = { ...account, jellyOperator: { obstructionsDefeated: 72 } };
  const royalG = buildRoyalG();
  const armoryLevels = royalG[2];
  const slotToId = parse(royalG).armory.slotToId;
  const costReduction = getArmoryCostReduction(account);
  const ratio = (slot) => getArmoryUpgradeCost(slot, slotToId, armoryLevels, costReduction, jellyAccount)
    / getArmoryUpgradeCost(slot, slotToId, armoryLevels, costReduction);

  // The game looks the SLOT number up in the slot -> id list, so the discount follows where that
  // number happens to sit as an id, not the shelf position. Replicated as-is.
  it.each([
    [9, 'listed at position 4: both discounts', 1 / 1.8],
    [35, 'listed at position 9: only the first-10 discount', 1 / 1.3],
    [2, 'listed at position 17: neither', 1],
    [5, 'not listed, indexOf -1: both discounts twice', 1 / 2.6]
  ])('slot %i (%s)', (slot, _label, expected) => close(ratio(slot), expected));
  it('the parsed armory prices every shelf the same way', () => {
    const jellyParsed = getRoyalGuardian(
      { RoyalG: JSON.stringify(royalG), RoyalMaps: JSON.stringify(buildRoyalMaps()) },
      jellyAccount,
      []
    );
    close(jellyParsed.armory.upgrades.find((upgrade) => upgrade.slot === 9).cost, GAME.costs[9] / 1.8);
  });
});

describe('royal guardian with no save', () => {
  const parsed = getRoyalGuardian({}, { bundles: [] }, []);

  it('still renders the whole catalog', () => {
    expect(parsed.armory.upgrades).toHaveLength(liveCount(armoryUpgrades));
    expect(parsed.armory.slotToId).toEqual(research[43].map(Number));
    expect(parsed.royalStatues).toHaveLength(GAME.statueBon.length);
    expect(parsed.statueFlair.statues).toHaveLength(liveCount(statues));
    expect(parsed.orbletMarket).toHaveLength(liveCount(orbletMarket));
    expect(parsed.resources).toHaveLength(liveCount(royalResources));
    expect(parsed.outposts).toEqual([]);
    expect(parsed.unlocked).toBe(false);
    expect(parsed.outpostStats.unitsUnlocked).toBe(1);
    expect(parsed.outpostStats.gedUnlocked).toBe(false);
    expect(parsed.outpostStats.barsUnlocked).toEqual([false, false, false, false, false]);
  });

  it('leaves the fourteen upgrades with no shelf at slot -1', () => {
    expect(parsed.armory.upgrades.filter((upgrade) => upgrade.slot === -1).map((upgrade) => upgrade.index))
      .toEqual([5, 6, 7, 8, 13, 14, 15, 16, 34, 54, 64, 65, 66, 67]);
  });

  it('the exported helpers fall back to their neutral values', () => {
    const emptyAccount = { royalGuardian: parsed };
    expect(getArmoryUpgradeBonus(emptyAccount, 45)).toBe(0);
    expect(getRoyalStatueBonus(emptyAccount, 0)).toBe(0);
    expect(getOrbletMarketBonus(emptyAccount, 1)).toBe(0);
    expect(getOutpostRogBonus(emptyAccount, 0)).toBe(1);
    expect(getArmoryUpgradeBonus({}, 45)).toBe(0);
    expect(getRoyalStatueBonus({}, 0)).toBe(0);
    expect(getOrbletMarketBonus({}, 1)).toBe(0);
    expect(getOutpostRogBonus({}, 0)).toBe(1);
  });
});

// game: the kill roll is MarbleDrop(floor(CurrentMap / 50)) * max(1, 100 - RoyalG[3][5]). Read on a
// live save (2.3.531) with 52 marbles found: boost 48, W1 base 0.002499780740740741 -> 1 in 8.
describe('royal marble drop chance', () => {
  const withMarbles = (dropped) => {
    const royalG = buildRoyalG();
    royalG[3][5] = dropped;
    // game: no marble drops until the Royal Marble shelf (armory 41) has a level
    royalG[2][41] = Math.max(1, royalG[2][41] ?? 0);
    return parse(royalG).guardian;
  };

  it('drops nothing until the Royal Marble shelf is bought', () => {
    const royalG = buildRoyalG();
    royalG[2][41] = 0;
    expect(parse(royalG).guardian.marbleDropChanceEffective.every((chance) => chance === 0)).toBe(true);
  });

  it('keeps the per-world base chance on the game curve', () => {
    const { marbleDropChance } = withMarbles(0);
    expect(marbleDropChance.length).toBeGreaterThanOrEqual(7);
    marbleDropChance.forEach((chance, world) =>
      close(chance * (1000 + 300 * world ** 2), marbleDropChance[0] * 1000));
  });

  it('boosts the roll by 100 - marbles found, bottoming out at 1x', () => {
    expect(withMarbles(0).marbleEarlyBoost).toBe(100);

    const early = withMarbles(52);
    expect(early.marblesDropped).toBe(52);
    expect(early.marbleEarlyBoost).toBe(48);
    early.marbleDropChanceEffective.forEach((chance, world) => close(chance, early.marbleDropChance[world] * 48));

    const late = withMarbles(140);
    expect(late.marbleEarlyBoost).toBe(1);
    expect(late.marbleDropChanceEffective).toEqual(late.marbleDropChance);
  });
});

describe('the contract helpers key off the entry index, not the array position', () => {
  // liveEntries() drops placeholder catalog rows, so a future patch adding one would shift every
  // array position. Simulate that by deleting the rows in front of the ones being looked up.
  //
  // Every assertion below has to discriminate, which means two things. The row being looked up must
  // carry a NON-neutral value, or a broken lookup returning undefined would pass anyway. And the row
  // sitting at the matching array POSITION must carry a different non-neutral value, or a lookup
  // that reads the wrong row would pass anyway. Both halves are seeded here on purpose.
  const royalG = buildRoyalG();
  royalG[2][49] = 3;   // Royal Talent Points IV, x1  -> 3.  Position 9 of the shifted armory list.
  royalG[23][1] = 4;   // orblet HYDRATION,       x5  -> 20. Dropped from the shifted orblet list.
  royalG[23][6] = 2;   // orblet STRONK_RANK,     x5  -> 10. Position 1 of the shifted orblet list.
  royalG[23][7] = 3;   // orblet BARGAIN,         x10 -> 30.
  royalG[23][9] = 7;   // orblet PARCHMORE,       x1  -> 7.
  royalG[22][10] = 2;  // flair on statue 10, lv 2 -> multi 15. Position 0 of the shifted flair list.
  royalG[22][12] = 3;  // flair on statue 12, lv 3 -> multi 25.

  const parsed = parse(royalG);
  const shifted = {
    royalGuardian: {
      ...parsed,
      armory: { ...parsed.armory, upgrades: parsed.armory.upgrades.filter((u) => u.index >= 40) },
      orbletMarket: parsed.orbletMarket.filter((o) => o.index >= 5),
      statueFlair: {
        ...parsed.statueFlair,
        statues: parsed.statueFlair.statues.filter((s) => s.index >= 10)
      }
    }
  };

  it('the fixture really is discriminating', () => {
    // Guard the guard: if a catalog change ever flattens these to the neutral value, the three
    // tests below would start passing vacuously, which is the exact failure mode this block exists
    // to prevent.
    expect(getArmoryUpgradeBonus({ royalGuardian: parsed }, 49)).toBe(3);
    expect(getOrbletMarketBonus({ royalGuardian: parsed }, 6)).toBe(10);
    expect(getStatueFlairExpMulti({ royalGuardian: parsed }, 10)).toBe(15);
  });

  it('still finds the right armory upgrade', () => {
    expect(getArmoryUpgradeBonus(shifted, 46)).toBe(12);        // positional would read index 86 -> 0
    expect(getArmoryUpgradeBonus(shifted, 58)).toBe(44);        // positional would read index 98 -> 0
    expect(getArmoryUpgradeBonus(shifted, 9)).toBe(0);          // dropped; positional would read 49 -> 3
  });

  it('still finds the right orblet upgrade', () => {
    expect(getOrbletMarketBonus(shifted, 7)).toBe(30);          // positional would run off the end -> 0
    expect(getOrbletMarketBonus(shifted, 9)).toBe(7);           // positional would run off the end -> 0
    expect(getOrbletMarketBonus(shifted, 1)).toBe(0);           // dropped; positional would read 6 -> 10
  });

  it('still finds the right statue flair row', () => {
    expect(getStatueFlairExpMulti(shifted, 12)).toBe(25);       // positional would read index 22 -> 1
    expect(getStatueFlairExpMulti(shifted, 0)).toBe(1);         // dropped; positional would read 10 -> 15
  });
});

describe('a brand new Royal Guardian with nothing bought yet', () => {
  // The character-class branch of `unlocked` is the only thing standing between 1x and 1.2439x on
  // the selected ROG bonus for an account with no armory levels and no outposts.
  const empty = getRoyalGuardian(
    { RoyalG: JSON.stringify(buildRoyalG().map((sub, i) => (i === 2 ? new Array(99).fill(0) : sub))), RoyalMaps: JSON.stringify(new Array(400).fill(null).map(() => [])) },
    account,
    [{ class: 'Royal_Guardian' }]
  );
  const withGuardian = { royalGuardian: empty };

  it('counts as unlocked through the character class alone', () => {
    expect(empty.hasRoyalGuardian).toBe(true);
    expect(empty.armory.totalLevels).toBe(0);
    expect(empty.outposts).toEqual([]);
    expect(empty.unlocked).toBe(true);
  });

  it('gives the selected ROG bonus the game floor of 1.2439024390243902', () => {
    close(getOutpostRogBonus(withGuardian, 0), 1.2439024390243902);
    expect(getOutpostRogBonus(withGuardian, 1)).toBe(1);
    expect(getOutpostRogBonus(withGuardian, 2)).toBe(1);
    expect(getOutpostRogBonus(withGuardian, 3)).toBe(1);
  });

  it('a non-Royal-Guardian account with the same save stays at the identity', () => {
    const noGuardian = getRoyalGuardian(
      { RoyalG: JSON.stringify(buildRoyalG().map((sub, i) => (i === 2 ? new Array(99).fill(0) : sub))), RoyalMaps: JSON.stringify(new Array(400).fill(null).map(() => [])) },
      account,
      [{ class: 'Divine_Knight' }]
    );
    expect(noGuardian.unlocked).toBe(false);
    expect(getOutpostRogBonus({ royalGuardian: noGuardian }, 0)).toBe(1);
  });
});

describe('the Armory Upgrade Optimizer unlocks by shelf position, not by a per-row threshold', () => {
  // Zero every armory level. ArmoryUpgUNLOCKED then clears exactly one catalog threshold - id 0
  // ("Resource_Grades", unlockTotalLevels 0) - so unlockedSlots is 1: only shelf POSITION 0 is
  // open. research[43] (slotToId) puts id 30 ("Collect_Resources_Tool", own unlockTotalLevels
  // 550) at that position, and puts id 0 itself at slot 22. The game reveals shelf positions in a
  // fixed order that has nothing to do with the occupant's own threshold, so id 30 is purchasable
  // immediately (550 levels away from its own gate) while id 0 stays locked (slot 22 >> 1) despite
  // clearing its own threshold on level zero. A "per-row" gate - checking each upgrade's own
  // unlockTotalLevels instead of counting shelf positions - would get this exactly backwards.
  const zeroedRoyalG = buildRoyalG().map((sub, i) => (i === 2 ? new Array(99).fill(0) : sub));
  const parsedRG = parse(zeroedRoyalG);
  const optAccount = { ...account, royalGuardian: parsedRG };

  it('the fixture really is discriminating: slot 0 and id 0 disagree with each other', () => {
    // Guard the guard: if this ever stops holding, the purchase test below would pass no matter
    // whether the shelf-position rule or a per-row rule is implemented.
    expect(parsedRG.armory.unlockedSlots).toBe(1);
    expect(parsedRG.armory.slotToId[0]).toBe(30);
    // 2.3.527 lowered the shelf unlock totals and moved Resource_Grades from shelf 23 to 22.
    expect(parsedRG.armory.upgrades.find((u) => u.index === 30)?.unlockTotalLevels).toBe(480);
    expect(parsedRG.armory.upgrades.find((u) => u.index === 0)?.unlockTotalLevels).toBe(0);
    expect(parsedRG.armory.upgrades.find((u) => u.index === 0)?.slot).toBe(21);
  });

  it('buys the shelf-position-unlocked upgrade, not the one whose own threshold is already met', () => {
    const results = getOptimizedArmoryUpgrades({}, optAccount, 'all', 1);
    expect(results).toHaveLength(1);
    expect(results[0].index).toBe(30);
    expect(results[0].slot).toBe(0);
    close(results[0].cost, 0);
  });
});

describe('the Armory Upgrade Optimizer decays the Legend-Talent-23 discount across a buy sequence', () => {
  // account (module-level, above) has accountOptions[480]=0 < getLegendTalentBonus(account,23),
  // no bon_p bundle and orblet BARGAIN at level 0 - the same non-neutral state the "matches the
  // live game" describe block above confirms gives AllMasterclassCostRedux = 0.2.
  const parsedRG = parse(buildRoyalG());
  const optAccount = { ...account, royalGuardian: parsedRG };
  const slotToId = parsedRG.armory.slotToId;

  const reductionWith = getArmoryCostReduction(optAccount, true);
  const reductionWithout = getArmoryCostReduction(optAccount, false);

  it('the fixture really is discriminating: forceLegendTalent actually flips the reduction factor', () => {
    // Guard the guard: with reductionWith === reductionWithout, the decay assertion below would
    // pass whether or not forceLegendTalent ever reached getArmoryUpgradeCost.
    close(reductionWith, 0.2);
    close(reductionWithout, 1);
  });

  it('prices a later step without the discount once masterClassReduction runs out', () => {
    const masterClassReduction = 2; // discount covers exactly steps 0 and 1; step 2 must decay
    const results = getOptimizedArmoryUpgrades({}, optAccount, 'all', 3, { masterClassReduction });
    expect(results).toHaveLength(3);
    expect(results.map((r) => r.hadReduction)).toEqual([true, true, false]);

    // Reconstruct the armory levels the walk had reached right before step 2's purchase: the
    // fixture's own baseline (buildRoyalG()[2]), with steps 0-1's reported post-purchase levels
    // laid on top.
    const armoryLevels = [...buildRoyalG()[2]];
    armoryLevels[results[0].index] = results[0].level;
    armoryLevels[results[1].index] = results[1].level;

    const expectedUndiscounted = getArmoryUpgradeCost(results[2].slot, slotToId, armoryLevels, reductionWithout);
    const expectedStillDiscounted = getArmoryUpgradeCost(results[2].slot, slotToId, armoryLevels, reductionWith);

    // Step 2's real cost must match the undiscounted recompute...
    close(results[2].cost, expectedUndiscounted);
    // ...and must NOT match what it would have been had forceLegendTalent stayed frozen at the
    // account's own (still-discounted) state - the exact defect the first half of this fix
    // addressed. reductionWith !== reductionWithout is pinned above, so these two expected values
    // are themselves far apart; this is not a tolerance-only check.
    expect(Math.abs(expectedStillDiscounted - expectedUndiscounted) / expectedUndiscounted)
      .toBeGreaterThan(0.5);
    expect(Math.abs(results[2].cost - expectedStillDiscounted) / expectedStillDiscounted)
      .toBeGreaterThan(0.5);
  });
});

// game: "HasOutpost" (N.js) - a map can hold an outpost only when it is drawn on the kingdom
// screen AND is none of the blacklisted ids, the world's town (index % 50 == 0), or a
// NonAFKscreens entry. World 1 carries six of those (0, 8, 9, 39, 41, 43), so counting every
// drawn map left `hasClearableMap` permanently true and the idle-units alert never went quiet.
describe('a world whose every outpost slot is claimed has nothing left to clear', () => {
  // Read out of the running game: every world 1 map with HasOutpost == 1.
  const WORLD_1_SLOTS = [1, 2, 3, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 24, 25, 26, 27, 28, 30,
    31, 32, 33, 34, 35, 42, 44, 45];
  // Blacklisted (8, 9, 39, 41, 43), the town (0), and the non-AFK screens (36, 40).
  const NOT_SLOTS = [0, 8, 9, 36, 39, 40, 41, 43];

  const parseWithClaimed = (claimed, characters = []) => {
    const maps = new Array(400).fill(null).map(() => []);
    claimed.forEach((mapIndex) => {
      maps[mapIndex] = [0, 0, 0, 0, 0, 0, 0, 0, -1, -1, 0, 211111111, 0];
    });
    const royalG = buildRoyalG();
    royalG[6] = [4];
    royalG[7] = [1];
    return getRoyalGuardian(
      { RoyalG: JSON.stringify(royalG), RoyalMaps: JSON.stringify(maps) },
      account,
      characters
    );
  };

  it('ignores towns, blacklisted maps and non-AFK screens', () => {
    const parsed = parseWithClaimed(WORLD_1_SLOTS);
    // The unit sits on map 1, which it already owns, and world 1 holds nothing else to clear.
    expect(parsed.deployments[0].idle).toBe(true);
    expect(parsed.deployments[0].hasClearableMap).toBe(false);
    // None of these can ever hold an outpost, so leaving them unclaimed changes nothing.
    NOT_SLOTS.forEach((mapIndex) => {
      expect(parseWithClaimed(WORLD_1_SLOTS.concat(mapIndex)).deployments[0].hasClearableMap)
        .toBe(false);
    });
  });

  it('still reports a unit while a real slot is unclaimed', () => {
    const parsed = parseWithClaimed(WORLD_1_SLOTS.filter((mapIndex) => mapIndex !== 12));
    expect(parsed.deployments[0].hasClearableMap).toBe(true);
  });

  it('skips a map no Royal Guardian has the door open to', () => {
    // The last two mines, behind the 750 and 1000 Mining doors of maps 35 and 44.
    const claimed = WORLD_1_SLOTS.filter((mapIndex) => mapIndex !== 44 && mapIndex !== 45);
    const guardian = (doors, className = 'Royal_Guardian') => {
      const doorsLeft = new Array(400).fill(null).map(() => [0]);
      Object.entries(doors).forEach(([mapIndex, left]) => {
        doorsLeft[mapIndex] = [left];
      });
      return { class: className, doorsLeft };
    };
    const shut = guardian({ 35: 750, 44: 1000, 45: 1500 });
    const hasClearableMap = (characters) => parseWithClaimed(claimed, characters).deployments[0].hasClearableMap;

    expect(hasClearableMap([shut])).toBe(false);
    // Another class being able to enter does not let a unit in.
    expect(hasClearableMap([shut, guardian({}, 'Death_Bringer')])).toBe(false);
    expect(hasClearableMap([guardian({ 44: 1000, 45: 1500 })])).toBe(true);
  });
});

describe('statue flair marble totals', () => {
  const statue = (index, level, shardIndex) => ({ index, level, maxLevel: 3, shardIndex, costItem: `RGshard${shardIndex}` });
  const totals = getStatueFlairMarbleTotals([
    statue(0, 0, 0), // steps 10, 50, 250, 1250
    statue(1, 2, 0), // steps 20 * 25 = 500, 20 * 125 = 2500
    statue(2, 3, 0), // at max 3: only the locked step to Lv 4, 30 * 125 = 3750
    statue(5, 1, 1), // steps 60 * 5 = 300, 60 * 25 = 1500, 60 * 125 = 7500
    statue(6, 4, 2) // at the Lv 4 cap, so marble 2 gets no row
  ], (costItem) => ({ RGshard0: 123 })[costItem] ?? 0);

  it('groups by marble, counts only statues below their max, and skips capped statues', () => {
    expect(totals.map(({ shardIndex, statuesLeft }) => [shardIndex, statuesLeft])).toEqual([[0, 2], [1, 1]]);
  });
  it('tiers are cumulative from each statue current level, up to the Lv 4 cap', () => {
    expect(totals[0].tiers).toEqual([10, 60, 810, 8310]);
    expect(totals[1].tiers).toEqual([0, 300, 1800, 9300]);
  });
  it('prices the locked Lv 4 for a marble whose statues are all at max 3', () => {
    const [row] = getStatueFlairMarbleTotals([statue(6, 3, 2)]);
    expect(row.statuesLeft).toBe(0);
    expect(row.tiers).toEqual([0, 0, 0, 70 * 125]);
  });
  it('carries the owned balance per marble', () => {
    expect(totals.map(({ owned }) => owned)).toEqual([123, 0]);
  });
});
