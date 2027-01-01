import React from 'react';
import { Stack, Typography } from '@mui/material';
import { cleanUnderscore, formatNum } from '@utility/helpers';
import { formatGame } from '@utility/gameNotation';
import { getSkillExpMulti } from '@parsers/character';
import { Breakdown } from '@components/common/Breakdown/Breakdown';
import CardGrid from '@components/common/cards/CardGrid';
import ItemCard from '@components/common/cards/ItemCard';
import InfoButton from '@components/common/InfoButton';
import Notice from '@components/common/Notice';
import { chanceText } from './LoreBosses';

const Characters = ({ characters, account, emptyAccount }) => {
  const { charactersStamina, charactersGrandDiscovery } = account?.spelunking || {};
  if (!characters?.length) return emptyAccount
    ? <Notice tone={'signin'}>Each character&apos;s stamina, Grand Discovery chance and EXP multi show here once you sign in.</Notice>
    : <Notice tone={'missing'}>This account has no characters yet.</Notice>;

  return <Stack gap={1}>
    <Stack direction={'row'} alignItems={'center'} gap={0.5}>
      <Typography variant={'body2'} color={'text.secondary'}>
        Each character&apos;s own numbers. Stamina is from your save.
      </Typography>
      <InfoButton label={'Character stats'}>
        The game refills stamina for the time you were away when you open Spelunking, so a character can have more than
        your save shows. Grand Discovery chance is for a tunnel&apos;s first one: each one you find there halves it. It
        leaves out every elixir bonus.
      </InfoButton>
    </Stack>
    <CardGrid size={'s'}>
      {characters.map((character, index) => {
        const name = cleanUnderscore(character?.name);
        const { currentStamina = 0, characterStamina = 0, characterStaminaBreakdown } = charactersStamina?.[index] ?? {};
        const maxText = formatNum(characterStamina, 'whole');
        const { value: chance = 0, breakdown: chanceBreakdown } = charactersGrandDiscovery?.[index] ?? {};
        const expMulti = getSkillExpMulti('spelunking', character, characters, account);
        const expText = `${formatGame(expMulti.value, 'Spelunk.SpelunkingExpMulti')}x`;
        return <ItemCard key={`${character?.name}-${index}`} icon={`data/ClassIcons${character?.classIndex}.png`} title={name}
                         meta={`Spelunking ${formatNum(character?.skillsInfo?.spelunking?.level ?? 0, 'level')}`}>
          <ItemCard.Facts rows={[
            ['Stamina', formatNum(Math.floor(currentStamina), 'whole')],
            ['Max stamina', <Breakdown key={'stamina'} asValue title={`${name} max stamina`}
                                       data={{ ...characterStaminaBreakdown, totalValue: maxText }}>{maxText}</Breakdown>],
            ['Grand Discovery', <Breakdown key={'grand'} asValue title={`${name} Grand Discovery chance`}
                                           data={{ ...chanceBreakdown, totalValue: chanceText(chance) }}>{formatNum(chance * 100, 'pct')}</Breakdown>],
            ['EXP multi', <Breakdown key={'exp'} asValue title={`${name} Spelunking EXP multi`}
                                     data={{ ...expMulti.breakdown, totalValue: expText }}>{expText}</Breakdown>]
          ]}/>
        </ItemCard>;
      })}
    </CardGrid>
  </Stack>;
};

export default Characters;
