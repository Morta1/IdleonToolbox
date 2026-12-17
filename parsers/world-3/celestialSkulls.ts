import { deathNote as deathNoteMobs, mapEnemies, monsters, randomList } from '@website-data';
import type { Account, IdleonData } from '../types';
import { saveField } from '@parsers/saveField';
import { OPT } from '@parsers/accountOptions';
import { isRiftBonusUnlocked } from '@parsers/world-4/rift';

export const CELESTIAL_BONUS = { classExp: 0, dropRate: 1, researchExp: 2 } as const;
// What each skull adds to its multiplier, and how many skulls are claimed before it starts
const SKULL_BONUSES = [
  { perSkull: 5, after: 0 },
  { perSkull: 1, after: 19 },
  { perSkull: 3, after: 39 }
];
const BASE_OVERKILL_TIERS = 49;

export const getCelestialSkullsClaimed = (account: any): number =>
  Number(account?.accountOptions?.[OPT.celestialSkullsClaimed]) || 0;

export const isCelestialSkullsUnlocked = (account: any): boolean =>
  !!isRiftBonusUnlocked(account?.rift, 'Celestial_Skulls');

// game: "CelestialSkullBonus"
export const getCelestialSkullBonus = (account: any, bonus: number, skulls = getCelestialSkullsClaimed(account)): number => {
  const { perSkull, after } = SKULL_BONUSES[bonus];
  return Math.max(1, 1 + perSkull * (skulls - after) / 100);
};

// game: "Celestial_KillsREQ"
export const getCelestialKillsRequired = (skulls: number) => 1e12 * Math.pow(1.2, skulls);

// A kill drops a crystal skull at drop rate / this
// game: "Celestial_SkullDR"
export const getCrystalSkullRarity = (skulls: number) =>
  (1e4 + Math.min(3e4, 5e3 * skulls)) * Math.pow(1.15, skulls);

// game: "Celestial_SkullsReq"
export const getCrystalSkullsRequired = (skulls: number) => Math.round(1 + skulls + 2 * Math.floor(skulls / 10));

// game: "MaxOverkillTierz"
export const getMaxOverkillTiers = (account: any) => Math.round(BASE_OVERKILL_TIERS + getCelestialSkullsClaimed(account));

// The skulls go down the Death Note in its own order, one monster at a time
// game: "Celestial_TargetName"
export const getCelestialTarget = (skulls: number): string | undefined => (deathNoteMobs as any[])?.[skulls]?.rawName;

// The order Deathbringer knocks monsters out in: one counts once the knockouts pass its place in the list
const KNOCKOUT_ORDER = 104;

// The kills a monster's own skull needs: its place in the Death Note is the number of skulls claimed before it
const KILLS_BY_MONSTER = new Map((deathNoteMobs as any[]).map(({ rawName }, index) => [rawName, getCelestialKillsRequired(index)]));
export const getCelestialKillsOf = (rawName: string): number | undefined => KILLS_BY_MONSTER.get(rawName);

export const getCelestialSkulls = (idleonData: IdleonData, account: Account) => {
  const claimed = getCelestialSkullsClaimed(account);
  const rawName = getCelestialTarget(claimed);
  const name = (monsters as any)?.[rawName ?? '']?.Name;
  const mapIndex = (mapEnemies as any)?.[rawName ?? ''];
  const kills = Object.values((account as any)?.deathNote ?? {}).flatMap(({ mobs }: any) => mobs ?? [])
    .find((mob: any) => mob.rawName === rawName)?.kills ?? 0;
  const killsRequired = getCelestialKillsRequired(claimed);
  const skullsFound = Number((account as any)?.accountOptions?.[OPT.crystalSkullsFound]) || 0;
  const skullsRequired = getCrystalSkullsRequired(claimed);
  const knockoutIndex = (randomList as any)?.[KNOCKOUT_ORDER]?.indexOf(rawName);
  const knockouts = Number((account as any)?.accountOptions?.[OPT.grimoireKnockouts]) || 0;
  const medallions: string[] = saveField(idleonData, 'Compass')?.[3] ?? [];
  const cultistMaps: string[] = saveField(idleonData, 'Tess')?.[0] ?? [];
  const tasks = [
    { id: 'kills', done: kills > killsRequired, value: kills, goal: killsRequired },
    { id: 'knockout', done: knockouts > (knockoutIndex ?? 0) },
    { id: 'medallion', done: medallions.includes(rawName as string) },
    { id: 'cultistMap', done: cultistMaps.includes(`${mapIndex}_0`) },
    { id: 'crystalSkulls', done: skullsFound >= skullsRequired, value: skullsFound, goal: skullsRequired }
  ];
  const unlocked = isCelestialSkullsUnlocked(account);
  return {
    unlocked,
    claimed,
    total: (deathNoteMobs as any[]).length,
    target: rawName ? { rawName, name } : null,
    crystalSkullRarity: getCrystalSkullRarity(claimed),
    tasks,
    ready: unlocked && !!rawName && tasks.every(({ done }) => done),
    maxOverkillTiers: getMaxOverkillTiers(account),
    bonuses: Object.entries(CELESTIAL_BONUS).map(([id, index]) => ({
      id, startsAt: SKULL_BONUSES[index].after + 1, value: getCelestialSkullBonus(account, index, claimed)
    }))
  };
};
