import { cleanUnderscore, fillArrayToLength, lavaLog, titleCaseName } from '@utility/helpers';
import { holesBuildings, holesInfo } from '@website-data';
import {
  type BreakdownNode, createBreakdown, evaluateBreakdown, flat, multiplier, productGroup, sourceName, sumGroup
} from '@parsers/breakdown';
import { getMonumentBonus } from '@parsers/world-5/caverns/bravery';
import { getLampBonus } from '@parsers/world-5/caverns/the-lamp';
import { getMeasurementBonus, getStudyBonus } from '@parsers/world-5/hole';
import { getBellBonus } from '@parsers/world-5/caverns/the-bell';
import { getGambitBonus } from '@parsers/world-5/caverns/gambit';
import { getJarBonus } from '@parsers/world-5/caverns/the-jars';
import { getStampLineName, getStampsBonusByEffect } from '@parsers/world-1/stamps';
import { getFountainBonusTotal } from '@parsers/world-5/caverns/the-fountain';
import { getCglunkoBonus } from '@parsers/world-5/caverns/crystal-glunko-cove';

export const getTheWell = (holesObject: any, accountData: any) => {
  const { wellSediment, sedimentMulti, wellBuckets } = holesObject;
  const numberOfBuckets = getOwnedBuckets(holesObject);
  const buckets = fillArrayToLength(numberOfBuckets, wellBuckets);
  // Fountain Yellow Water idx 15 ("Golden_Bucket_Boost") makes the first bucket golden, with a faster fill rate.
  // HolezBucketGoldOwned = round(min(1, Fountain_BonTOT(0,15)) + min(B_UPG(104,1), 1))  ⇒ 0..2 golden buckets.
  // The 2nd golden bucket ("Anotha_One" schematic, idx 104) was added in 2.3.511.
  // HolezBucketGoldMult  = 1 + Fountain_BonTOT(0,15) / 100        ⇒ rate multiplier on golden buckets.
  const goldenBonus = getFountainBonusTotal(holesObject, 0, 15);
  const goldenBucketsOwned = Math.round(Math.max(0, Math.min(1, goldenBonus))
    + Math.min(getSchematicBonus({ holesObject, t: 104, i: 1 }), 1));
  const goldenBucketMulti = goldenBucketsOwned > 0 ? Math.max(1, 1 + goldenBonus / 100) : 1;
  const fillRateTree = getBucketFillRateTree(holesObject, accountData);
  const fillRateBreakdown = createBreakdown('Bucket fill rate', 0, fillRateTree, { combine: 'sum', label: 'Bucket' });
  const baseFillRate = evaluateBreakdown(fillRateBreakdown);
  fillRateBreakdown.totalValue = baseFillRate;
  const goldenFillRateBreakdown = goldenBucketsOwned > 0
    ? createBreakdown('Golden bucket fill rate', goldenBucketMulti * baseFillRate, [
      sumGroup('Bucket fill rate', fillRateTree),
      multiplier('Fountain (Golden Bucket Boost)', goldenBucketMulti)
    ], 'Golden bucket')
    : null;
  const bucketRates = Array.from({ length: numberOfBuckets }, (_, i) =>
    (i < goldenBucketsOwned ? goldenBucketMulti : 1) * baseFillRate
  );
  const totalFillRate = bucketRates.reduce((sum, r) => sum + r, 0);
  // The game's tick adds a bucket's rate only to the sediment it sits on (Holes[10][bucket])
  const sedimentFillRate = (index: number) => bucketRates
    .reduce((sum, rate, bucket) => (Number(buckets[bucket]) === index ? sum + rate : sum), 0);
  const sediments = fillArrayToLength(10).map((_, index) => {
    const fillRate = sedimentFillRate(index);
    if (0 <= wellSediment[index]) {
      return {
        current: wellSediment?.[index],
        max: getSedimentMax({ sedimentMulti, index }),
        fillRate
      }
    }
    // The rock layer is stored negative and climbs to 0 as its buckets fill it
    return { current: wellSediment[index], fillRate }
  });
  const rockLayerIndex = sediments.findIndex(({ current }) => current < 0);
  sediments.unshift(sediments[rockLayerIndex]);
  const opalCost = getOpalCost(holesObject)
  const expandWhenFull = holesObject?.extraCalculations?.[10];

  return {
    rockLayerIndex,
    sediments,
    buckets,
    // Backwards-compat: fillRate stays the AVG per-bucket rate so existing math (rate * count) still
    // approximates correctly. New consumers should prefer bucketRates / totalFillRate.
    fillRate: numberOfBuckets > 0 ? totalFillRate / numberOfBuckets : baseFillRate,
    bucketRates,
    fillRateBreakdown,
    goldenFillRateBreakdown,
    totalFillRate,
    goldenBucketsOwned,
    goldenBucketMulti,
    opalCost,
    // CanWeAfford_Well pays the opal from the first sediment (Holes[9][0])
    opalCostOwned: Math.max(0, wellSediment?.[0] ?? 0),
    expandWhenFull
  }
}

const getOpalCost = (holesObject: any) => {
  const base = (1 + (3 * (holesObject?.extraCalculations[9])
      + Math.pow((holesObject?.extraCalculations[9]), 2)))
    * Math.pow(3.5 + (holesObject?.extraCalculations[9]) / 10, (holesObject?.extraCalculations[9]));
  return 1e9 > (base)
    ? (1 === holesObject?.extraCalculations[9] ? 6 : 2 === holesObject?.extraCalculations[9]
      ? 60
      : Math.floor((base)))
    : base

}

const getOwnedBuckets = (holesObject: any) => {
  return Math.round(1 + (getSchematicBonus({ holesObject, t: 3, i: 1 })
    + (getSchematicBonus({ holesObject, t: 4, i: 1 })
      + (getSchematicBonus({ holesObject, t: 5, i: 1 })
        + (getSchematicBonus({ holesObject, t: 6, i: 1 })
          + (getSchematicBonus({ holesObject, t: 7, i: 1 })
            + (getSchematicBonus({ holesObject, t: 8, i: 1 })
              + (getSchematicBonus({ holesObject, t: 9, i: 1 })
                + (getSchematicBonus({ holesObject, t: 10, i: 1 })
                  + getSchematicBonus({ holesObject, t: 11, i: 1 }))))))))));
}
const getSedimentMax = ({ sedimentMulti, index }: any) => {
  const anotherSedimentMulti = holesInfo?.[21];
  return 100 * Math.pow(1.5, sedimentMulti?.[index]) * (1 + Number(anotherSedimentMulti?.[index]) / 100);
}
export const getSchematicBonus = ({ holesObject, t, i }: any): any => {
  const {
    wellSediment,
    sedimentMulti,
    extraCalculations,
    bellImprovementMethods,
    engineerSchematics,
    studyStuff
  } = holesObject || {};
  if (!engineerSchematics) return 0;
  if (0 === engineerSchematics?.[t]) return 0;
  if (14 === t) {
    let result = 0;

    for (let t = 0; t < 10; t++) {
      let currentValue = result;
      let holeValue = sedimentMulti[t];
      result = currentValue + holeValue;
    }
    result *= (20 + getStudyBonus({ studyStuff }, 0, 0));
    return result;
  }
  if (45 === t) {
    let result = 0;
    let holesLength = bellImprovementMethods.length;
    for (let index = 0; index < holesLength; index++) {
      let currentValue = result;
      let holeValue = bellImprovementMethods[index];
      result = currentValue + holeValue;
    }

    return Math.max(1, Math.pow(1.1, Math.floor(result / 25)));
  }
  return 46 === t ? 5 * (extraCalculations[26]) : 47 === t
    ? 25 * (extraCalculations[26])
    : 48 === t ? 10 * (extraCalculations[26]) : 49 === t
      ? i * (extraCalculations[1]
      + (extraCalculations[3]
        * getSchematicBonus({ holesObject, t: 50, i: 1 })
        + (extraCalculations[5]
          * getSchematicBonus({ holesObject, t: 79, i: 1 })
          + extraCalculations[7]
          * getSchematicBonus({ holesObject, t: 98, i: 1 }))))
      : 52 === t
        ? 60 * Math.floor(lavaLog((wellSediment[0])))
        : 53 === t
          ? 4 * Math.floor(lavaLog((wellSediment[13])))
          : 54 === t
            ? Math.pow(1.2, Math.floor(lavaLog((wellSediment[15]))))
            : 55 === t
              ? 10 * Math.floor(lavaLog((wellSediment[11])))
              : 56 === t
                ? Math.pow(1.3, Math.floor(lavaLog((wellSediment?.[2]))))
                : 57 === t
                  ? 20 * Math.floor(lavaLog((wellSediment[1])))
                  : 58 === t
                    ? 5 * lavaLog((extraCalculations[32]))
                    : 59 === t
                      ? (((extraCalculations[33]) +
                      ((extraCalculations[34])
                        + ((extraCalculations[35]) + (extraCalculations[36])))) / 100) * 10
                      : 82 === t || 83 === t || 84 === t
                        ? i * extraCalculations[55]
                        : i;
};

const schematicName = (t: number) => sourceName('Schematic', holesBuildings?.[t]?.name);

// game: "BucketFillRate", for an ordinary bucket
const getBucketFillRateTree = (holesObject: any, accountData: any): BreakdownNode[] => {
  const schematic = (t: number, i: number) => getSchematicBonus({ holesObject, t, i });
  const stampBonus = getStampsBonusByEffect(accountData, 'more_Resources_from_all_Caverns') || 0;
  const violentViolets = titleCaseName(cleanUnderscore(holesInfo?.[67]?.[8]?.split('|')?.[0] ?? 'Collectible'));
  return [
    flat(schematicName(58), schematic(58, 0)),
    flat(schematicName(59), schematic(59, 0)),
    productGroup('Fill rate', [
      sumGroup('Base fill rate', [
        flat('Base', 10),
        flat(schematicName(1), schematic(1, 5)),
        flat(schematicName(26), schematic(26, 5))
      ]),
      multiplier(schematicName(14), 1 + schematic(14, 0) / 100),
      multiplier('Gem shop', 1 + (accountData?.gemShopPurchases?.[2] ?? 0) / 2),
      multiplier('Monument', 1 + getMonumentBonus({ holesObject, t: 0, i: 1 }) / 100),
      multiplier('Lamp', 1 + getLampBonus({ holesObject, t: 99, i: 0, account: accountData }) / 100),
      multiplier('Gambit', 1 + getGambitBonus(accountData, 3) / 100),
      multiplier(schematicName(15), Math.max(1, schematic(15, 1) * Math.pow(1.1, holesObject?.extraCalculations[1]))),
      multiplier('Measurement', 1 + getMeasurementBonus({ holesObject, accountData, t: 5 }) / 100),
      multiplier('Bell', 1 + getBellBonus({ holesObject, t: 0 }) / 100),
      multiplier(`${violentViolets} (Jar)`, 1 + getJarBonus({ holesObject, i: 8, account: accountData }) / 100),
      multiplier(getStampLineName(accountData, { effect: 'more_Resources_from_all_Caverns' }), 1 + stampBonus / 100),
      multiplier('Crystal Glunko Cove', 1 + getCglunkoBonus(accountData, 14) / 100)
    ], { unit: 'flat' })
  ];
}
