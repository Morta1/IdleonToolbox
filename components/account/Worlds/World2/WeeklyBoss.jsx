import { Stack, Typography } from '@mui/material';
import { format, isValid } from 'date-fns';
import { cleanUnderscore, formatNum } from '@utility/helpers';
import { getTaskQuantity, isWeeklyUiOwned } from '@parsers/world-2/weeklyBosses';
import { getFightPows } from '@parsers/world-2/weeklyBossFight';
import StatusText from '@components/common/StatusText';
import useFormatDate from '@hooks/useFormatDate';
import { OPT } from '@parsers/accountOptions';
import Panel from '@components/common/cards/Panel';
import CardGrid from '@components/common/cards/CardGrid';
import ItemCard from '@components/common/cards/ItemCard';
import GameIcon from '@components/common/GameIcon';

export const TROPHY_ICON = 'data/Trophie.png';

// A UI skin is a 960 x 66 strip of the game's top bar: its left end, beside the skin's name
const skinIcon = (src, size = 32) => <GameIcon src={src} fit={'strip'} side={'left'} size={size} alt={''}/>;

// Gold Food and Statues draw the week's rolled one (FoodG + n, EquipmentStatues + n): the first stands in for it
const ROLLED_PRIZE_SPRITES = { FoodG: 'FoodG1', EquipmentStatues: 'EquipmentStatues1' };
export const prizeRawName = (rawName) => ROLLED_PRIZE_SPRITES[rawName] ?? rawName;
// A prize's art: a skin's strip, or the item's sprite
export const prizeIcon = ({ name, rawName }, size = 32) => (name?.includes('_UI')
  ? skinIcon(`data/${prizeRawName(rawName)}.png`, size)
  : `data/${prizeRawName(rawName)}.png`);

// A week ahead of now as its date (an unambiguous month name, as the week tiles) and how far off it is
export const weeksAheadText = (date, weeksAhead) => `${format(date, 'MMM d')} (in ${formatNum(weeksAhead)} week${weeksAhead === 1 ? '' : 's'})`;

// One week: its shop priced in trophies, and the turn each character takes (only this week has a current turn)
const WeeklyBoss = ({ bossIndex, bossName, shopItems, triplets, date, account, characters, trophies, schedule, horizon }) => {
  const formatDate = useFormatDate();
  const currentTurn = bossIndex === 0 ? Number(account?.accountOptions?.[OPT.weeklyBossTurn]) : null;
  const turns = (triplets ?? []).slice(0, characters?.length ?? 0);
  // Each character's strength in its turn, as the Battle solver shows it
  const pows = getFightPows({ triplets }, account, characters);
  const toBuy = (shopItems ?? []).filter(({ rawName }) => !isWeeklyUiOwned(account, rawName));
  const toBuyCost = toBuy.reduce((sum, { x1 }) => sum + (Number(x1) || 0), 0);

  // The first week after this one that sells the prize, counted from now as the Prizes tab does
  const nextInShop = (name) => {
    const after = (schedule ?? []).slice(bossIndex + 1, bossIndex + 1 + horizon);
    const offset = after.findIndex(({ shopItems: items }) => (items ?? []).some((item) => item.name === name));
    if (offset < 0) return `Not in the next ${formatNum(horizon)} weeks`;
    const weeksAhead = bossIndex + 1 + offset;
    return `Next in shop: ${weeksAheadText(schedule[weeksAhead].date, weeksAhead)}`;
  };

  const shopCard = (prize, index) => {
    const { name, rawName, x1 } = prize;
    const owned = isWeeklyUiOwned(account, rawName);
    return <ItemCard key={`shop-${index}`} title={cleanUnderscore(name)} icon={prizeIcon(prize)}
                     meta={owned || !horizon ? undefined : nextInShop(name)}
                     footer={owned ? <StatusText status={'done'}>Owned</StatusText>
                       : <ItemCard.Cost icon={TROPHY_ICON} iconAlt={'Trophies'} need={x1 ?? 0} have={trophies}
                                        format={(value) => formatNum(value, 'whole')}/>}/>;
  };

  const turnCard = ({ actions, task }, index) => {
    // The game fills the task's { with the rounded number as it is
    const quantity = Math.round(getTaskQuantity(index, task?.taskIndex, account, characters) ?? 0) || 0;
    return <ItemCard key={`turn-${index}`} icon={`etc/Req_Icon_${task?.rawName}.png`}
                     title={cleanUnderscore(task?.statText?.replace('{', quantity))}
                     meta={`Turn ${index + 1} · ${cleanUnderscore(characters?.[index]?.name)} · ${formatNum((pows[index] ?? 0) * 100, 'pct')} strength`}
                     status={currentTurn === index ? 'active' : undefined} statusLabel={'Your turn'}>
      {/* The { is the boss fight's number, which the toolbox does not compute */}
      <ItemCard.Desc text={(actions ?? []).map(({ description }) => cleanUnderscore(description?.replace('{', 'X')))}/>
    </ItemCard>;
  };

  return <Panel icon={`etc/${bossName}.png`} title={cleanUnderscore(bossName)}
                meta={isValid(date) ? formatDate(date, { showSeconds: false }) : undefined}>
    <Stack gap={3} sx={{ p: 2 }}>
      <Stack gap={1}>
        <Stack direction={'row'} justifyContent={'space-between'} alignItems={'baseline'} gap={1} flexWrap={'wrap'}>
          <Typography variant={'groupLabel'} color={'text.secondary'}>Shop items</Typography>
          {/* What the rest of the week's shop costs: every item but the skins you own (the save keeps no other) */}
          {toBuy.length ? <Typography variant={'body2'} color={'text.secondary'}>
            {`${formatNum(toBuyCost, 'whole')} trophies to buy the rest`}
          </Typography> : null}
        </Stack>
        <CardGrid size={'s'}>{(shopItems ?? []).map(shopCard)}</CardGrid>
      </Stack>
      {turns.length ? <Stack gap={1}>
        <Typography variant={'groupLabel'} color={'text.secondary'}>Turns</Typography>
        <CardGrid size={'m'}>{turns.map(turnCard)}</CardGrid>
      </Stack> : null}
    </Stack>
  </Panel>;
};

export default WeeklyBoss;
