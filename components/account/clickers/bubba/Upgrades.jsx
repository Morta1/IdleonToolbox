import { cleanUnderscore, formatDuration, secondsToShortDuration } from '@utility/helpers';
import CardGrid from '@components/common/cards/CardGrid';
import ItemCard from '@components/common/cards/ItemCard';
import { SMOKER_MAX_QUALITY_SECONDS, SMOKER_UPGRADE } from '@parsers/clickers/bubba';

const upgradeStatus = ({ unlocked, maxed }) => (!unlocked ? 'locked' : maxed ? 'maxed' : undefined);

// The game's own Smoker line ("smoking for ~") runs a live clock, so the card states it at the save's time
const smokerFacts = (smokerSeconds) => <ItemCard.Facts rows={[
  ['Smoking for', secondsToShortDuration(smokerSeconds)],
  ['Max quality in', formatDuration(SMOKER_MAX_QUALITY_SECONDS - smokerSeconds)]
]}/>;

// The level is the game's (bought plus prestige levels); the cap and the cost read the bought ones. A locked upgrade waits
// on the page's next upgrade (the meat made unlocks the next type), so it carries no cost, nor does a maxed one.
const meatCost = (need, meatSlices) => <ItemCard.Cost icon={'etc/Bubba_0.png'} iconAlt={'Meat slices'}
                                                     need={need} have={meatSlices}
                                                     game={'Bubbastuff.UpgCost'}/>;

// Megaflesh: what it costs after a free double tap emulsifies Rizz (null when it already is, or can't be)
const EmulsifiedCost = ({ cost, meatSlices }) => <ItemCard.Section label={'With Rizz emulsified'}>
  {meatCost(cost, meatSlices)}
</ItemCard.Section>;

const Upgrades = ({ upgrades, failed, meatSlices, smokerSeconds = 0 }) => <CardGrid size={'m'}>
  {(upgrades ?? []).map((upgrade, index) => {
    const { name, description, realLV, maxLevel, cost, emulsifiedCost, unlocked } = upgrade;
    const status = failed ? undefined : upgradeStatus(upgrade);
    return <ItemCard key={index}
                     icon={`etc/Bubbo_Upgrade_${index}.png`}
                     title={cleanUnderscore(name)}
                     level={failed ? undefined : { value: realLV ?? 0, max: maxLevel ?? undefined }}
                     status={status}
                     footer={failed || status ? null
                       : <>
                         {meatCost(cost, meatSlices)}
                         {emulsifiedCost != null ? <EmulsifiedCost cost={emulsifiedCost} meatSlices={meatSlices}/> : null}
                       </>}>
      <ItemCard.Desc text={cleanUnderscore(description ?? '').split('\n')}/>
      {!failed && unlocked && index === SMOKER_UPGRADE ? smokerFacts(smokerSeconds) : null}
    </ItemCard>;
  })}
</CardGrid>;

export default Upgrades;
