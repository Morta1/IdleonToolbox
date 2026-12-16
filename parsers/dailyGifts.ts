import { dailyGifts as dailyGiftsData } from '@website-data';
import type { Account, IdleonData } from './types';
import { saveField } from '@parsers/saveField';

export const GIFT_BONUS = { miningEfficiency: 0, miningExp: 1, oreCapacity: 2, miningAfk: 3 } as const;
const BONUSES_PER_SET = 4;
// game: "SetsAvailable": only Mining gifts drop for now, the Choppin set is in the data but not in the game yet
const SETS_AVAILABLE = 1;
// game: "PlushieLvMax"
const PLUSHIE_MAX_LEVEL = 2;
const MOONMOON = 4;
const DAY_SECONDS = 86400;
// The calendar's day turns at 08:00 UTC
const DAY_OFFSET_SECONDS = 28800;
const DOUBLE_GIFT_DAYS = 3;
const NAMETAG_COPIES = 5;
// The dev code the patch notes give out, with its slot in the redeemed list. The game's other codes are secrets
const KNOWN_CODES = [{ code: 'DIGDUGWOW', index: 1, gifts: 5 }];

// game: "PlushieLvREQ"
const getCopiesRequired = (level: number) => [1, 2, 3, 4, 2, 3][level] ?? 1;

// game: "Calendar_CurrentDay"
export const getGiftDay = (globalTimeSeconds: number) =>
  Math.floor((globalTimeSeconds - DAY_OFFSET_SECONDS) / DAY_SECONDS);
// game: "Calendar_RootDay": the Sunday a calendar week starts on
export const getGiftWeekStart = (day: number) => 7 * Math.floor((day + 4) / 7) - 4;
// The moment (ms) the next gift can be claimed
export const getNextGiftTime = (nowMs: number) =>
  ((getGiftDay(nowMs / 1000) + 1) * DAY_SECONDS + DAY_OFFSET_SECONDS) * 1000;

// Whether today's gift is still waiting, at the time asked and not at the time of the save: the week's flags reset
// when the calendar opens in a new week
export const isGiftUnclaimed = (dailyGifts: any, nowMs: number): boolean => {
  if (!dailyGifts?.unlocked) return false;
  const day = getGiftDay(nowMs / 1000);
  const weekStart = getGiftWeekStart(day);
  return weekStart !== dailyGifts.weekStart || !dailyGifts.claimed?.[day - weekStart];
};

const isDaily = ({ description }: any) => String(description).includes('(Daily)');

// game: "PlushieOwned": the highest level of each plushie over every slot, -1 for one never found
const getPlushieLevels = (rawPlush: any): number[] => {
  const owned = dailyGiftsData.plushies.map(() => -1);
  (rawPlush ?? []).forEach((slots: any) => {
    for (let i = 0; i + 1 < (slots?.length ?? 0); i += 3) {
      const id = Number(slots[i]);
      if (id >= 0 && id < owned.length) owned[id] = Math.max(owned[id], Number(slots[i + 1]) || 0);
    }
  });
  return owned;
};

// game: "BonusQtyTOTAL": what the daily plushies banked so far plus the flat plushie bonuses. Only needs the save, so
// every formula it feeds can read it (getStaticData)
export const getDailyGiftTotals = (idleonData: IdleonData): number[][] => {
  const banked = saveField(idleonData, 'DailyGift')?.[0] ?? [];
  const levels = getPlushieLevels(saveField(idleonData, 'DailyGiftPlush'));
  const totals = dailyGiftsData.sets.map((_: any, set: number) =>
    Array.from({ length: BONUSES_PER_SET }, (__, bonus) => Number(banked?.[BONUSES_PER_SET * set + bonus]) || 0));
  dailyGiftsData.plushies.forEach((plushie: any, id: number) => {
    plushie.levels.forEach((effect: any, level: number) => {
      if (level > levels[id] || effect.bonusIndex === undefined || isDaily(effect)) return;
      totals[plushie.set][effect.bonusIndex] += effect.amount;
    });
  });
  return totals;
};

export const getDailyGiftBonus = (account: any, set: number, bonus: number): number =>
  account?.dailyGiftTotals?.[set]?.[bonus] ?? 0;

// game: "RewardOdds": a legendary the account no longer needs hands its odds to the legendary plushie
const getRewardOdds = (idleonData: IdleonData, rewards: string[]) => {
  const spelunk = saveField(idleonData, 'Spelunk');
  const [, nametag, cape, hat] = rewards;
  const odds = [0.03, 0.02, 0.01, 0.01, 0.07, 0.09, 0.09, 0.13, 0.55];
  const nametagId = Number(String(nametag).replace('EquipmentNametag', ''));
  const done = [
    { slot: 3, when: (spelunk?.[46] ?? []).includes(hat) },
    { slot: 2, when: (spelunk?.[54] ?? []).includes(cape) },
    { slot: 1, when: (Number(spelunk?.[17]?.[nametagId]) || 0) >= NAMETAG_COPIES }
  ];
  done.forEach(({ slot, when }) => {
    if (!when) return;
    odds[0] += odds[slot];
    odds[slot] = 0;
  });
  return rewards.map((reward, index) => ({ reward, chance: odds[index] }));
};

export const getDailyGifts = (idleonData: IdleonData, account: Account) => {
  const raw = saveField(idleonData, 'DailyGift');
  const rawPlush = saveField(idleonData, 'DailyGiftPlush');
  const levels = getPlushieLevels(rawPlush);
  const streak = Number(raw?.[1]?.[3]) || 0;
  const unopened = Math.floor((raw?.[3]?.length ?? 0) / 2);

  // Slots still climbing to their max level: the copies merged so far toward the next one
  const copies = dailyGiftsData.plushies.map(() => 0);
  (rawPlush ?? []).forEach((slots: any) => {
    for (let i = 0; i + 2 < (slots?.length ?? 0); i += 3) {
      const id = Number(slots[i]);
      if (id >= 0 && id < copies.length && Number(slots[i + 1]) === levels[id]) {
        copies[id] = Math.max(copies[id], Number(slots[i + 2]) || 0);
      }
    }
  });
  const moonmoonDoubles = levels[MOONMOON] >= PLUSHIE_MAX_LEVEL;

  return {
    // Older saves have no calendar at all
    unlocked: Array.isArray(raw),
    streak,
    weekStart: Number(raw?.[1]?.[4]) || 0,
    claimed: Array.from({ length: 7 }, (_, day) => Number(raw?.[2]?.[day]) === 1),
    unopened,
    daysToDoubleGift: DOUBLE_GIFT_DAYS * Math.ceil((streak + 1) / DOUBLE_GIFT_DAYS) - streak,
    codes: KNOWN_CODES.map((code) => ({ ...code, redeemed: Number(raw?.[6]?.[code.index]) === 1 })),
    sets: dailyGiftsData.sets.slice(0, SETS_AVAILABLE).map(({ rewards, bonuses }: any, set: number) => {
      const plushies = dailyGiftsData.plushies.map((plushie: any, id: number) => ({
        ...plushie,
        id,
        icon: `DG_Plushie${id}`,
        level: levels[id],
        owned: levels[id] >= 0,
        maxed: levels[id] >= PLUSHIE_MAX_LEVEL,
        copies: copies[id],
        copiesRequired: getCopiesRequired(Math.max(0, levels[id])),
        levels: plushie.levels.map((effect: any, level: number) => ({
          ...effect,
          daily: isDaily(effect),
          active: levels[id] >= level
        }))
      })).filter((plushie: any) => plushie.set === set);
      return {
        rewards: getRewardOdds(idleonData, rewards),
        plushies,
        bonuses: bonuses.map((bonus: any, index: number) => ({
          ...bonus,
          value: getDailyGiftBonus(account, set, index),
          // game: "GiveDailyPlushGains": added on every claim; a maxed Moonmoon doubles the mining set
          perDay: (set === 0 && moonmoonDoubles ? 2 : 1) * plushies.reduce((sum: number, plushie: any) =>
            sum + plushie.levels.reduce((res: number, effect: any) =>
              effect.daily && effect.active && effect.bonusIndex === index ? res + effect.amount : res, 0), 0)
        }))
      };
    })
  };
};
