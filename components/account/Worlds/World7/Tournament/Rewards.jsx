import React from 'react';
import { Stack, Typography } from '@mui/material';
import { cleanUnderscore } from '@utility/helpers';
import { items, tournyStuff } from '@website-data';
import ItemDisplay from '@components/common/ItemDisplay';
import CardGrid, { LABELED_TILE_MIN } from '@components/common/cards/CardGrid';
import IconTile from '@components/common/cards/IconTile';
import Panel from '@components/common/cards/Panel';

// The champion lists the game's Season Rewards screen prints, under its own headings
const CHAMPION_GROUPS = [['major', 'Major Champions'], ['division', 'Division Champions'], ['raid', 'Raid Champions']];

// The game's Season Rewards panel (top left of the Grand Tournament): each season's reward items in tier order,
// newest season first. A season's number is its index: the 2.3.564 patch notes call index 6 "Season 6"
const Rewards = () => {
  const seasons = (tournyStuff?.seasonRewards ?? []).map((rewards, index) => ({ season: index, rewards })).reverse();

  const champions = CHAMPION_GROUPS.filter(([key]) => tournyStuff?.champions?.[key]?.length);

  return <Stack gap={3}>
    {champions.length ? <Stack gap={1}>
      <Typography variant={'sectionTitle'} component={'h2'}>Champions</Typography>
      <Stack direction={{ xs: 'column', md: 'row' }} gap={2} alignItems={{ md: 'flex-start' }}>
        {champions.map(([key, title]) => <Panel key={key} title={title} sx={{ flex: 1 }}>
          <Stack component={'ul'} gap={0.5} sx={{ p: 2, m: 0, listStyle: 'none' }}>
            {tournyStuff.champions[key].map((name) => <Typography key={name} component={'li'} variant={'body2'}>{name}</Typography>)}
          </Stack>
        </Panel>)}
      </Stack>
    </Stack> : null}
    {seasons.map(({ season, rewards }) => <Stack key={`season-${season}`} gap={1}>
      <Typography variant={'sectionTitle'} component={'h2'}>Season {season}</Typography>
      <CardGrid size={'icon'} fill={LABELED_TILE_MIN}>
        {rewards.map((rawName) => {
          const item = items?.[rawName];
          const name = cleanUnderscore(item?.displayName) || rawName;
          return <IconTile key={rawName} icon={`data/${rawName}.png`} alt={name} label={name} labelLines={3}
                           details={item ? <ItemDisplay {...item} rawName={rawName}/> : undefined}/>;
        })}
      </CardGrid>
    </Stack>)}
  </Stack>;
};

export default Rewards;
