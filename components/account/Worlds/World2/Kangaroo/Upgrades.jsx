import { Stack, Typography } from '@mui/material';
import { cleanUnderscore, formatNum } from '@utility/helpers';
import { formatGame } from '@utility/gameNotation';
import CardGrid from '@components/common/cards/CardGrid';
import ItemCard from '@components/common/cards/ItemCard';

// The Tar Pit opens 3 upgrades with Megafish 1, 3 more with Megafish 5 and the last 2 with Megafish 8
const TAR_MEGAFISH = (index) => (index < 3 ? 1 : index < 6 ? 5 : 8);
// The game's cost line rounds up before its commas (N.js, the Poppy panel), a step its rule's Comma doesn't hold
const costText = (key) => (value) => formatGame(Math.ceil(value), key, { whole: true });
// Fisheroo Reset and Greatest Catch: the buys worth a respec of every reset point into the discount spirals
const RESPEC_UPGRADES = [6, 11];

const RespecCost = ({ respec, cost, fish }) => <Stack gap={0.5}>
  <Typography variant={'body2'} color={'text.secondary'}>
    After respec: {formatNum(respec.cheaper, 'whole')} Cheaper{respec.other > 0 ? ` / ${formatNum(respec.other, 'whole')} Other` : ''}
  </Typography>
  <ItemCard.Cost icon={'data/RooReset2.png'} iconAlt={'All upgrades cheaper spiral'} need={cost} have={fish}
                 format={costText('Summoning.RooCost')}/>
</Stack>;

const Upgrades = ({ upgrades, isTar, failed, fish, tarFish, respec }) => <CardGrid size={'m'}>
  {(upgrades ?? []).map(({ name, desc, level, cost, respecCost, unlocked, x3 }, index) => <ItemCard key={index}
    icon={`etc/KUpg${isTar ? 'b' : 'a'}_${index}.png`}
    title={cleanUnderscore(name)}
    meta={failed ? undefined : formatNum(level ?? 0, 'level')}
    status={failed || unlocked !== false ? undefined : 'locked'}
    footer={failed ? null : unlocked === false
      ? <ItemCard.Facts rows={[['Unlocks', isTar
        ? `with Megafish ${TAR_MEGAFISH(index)}`
        : `at ${formatGame(Number(x3), 'Summoning.RooNextUpgReq', { whole: true })} fish caught`]]}/>
      : <>
        <ItemCard.Cost icon={`etc/K${isTar ? 'Tar' : 'Fish'}.png`}
                       iconAlt={isTar ? 'Tar fish' : 'Fish'}
                       need={cost} have={isTar ? tarFish : fish}
                       format={costText(isTar ? 'Summoning.RooCost_T' : 'Summoning.RooCost')}/>
        {!isTar && respec && respecCost != null && RESPEC_UPGRADES.includes(index)
          ? <RespecCost respec={respec} cost={respecCost} fish={fish}/>
          : null}
      </>}>
    <ItemCard.Desc text={cleanUnderscore(desc)}/>
  </ItemCard>)}
</CardGrid>;

export default Upgrades;
