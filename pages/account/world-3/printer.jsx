import { Box, Stack, Typography } from '@mui/material';
import React, { useContext } from 'react';
import { AppContext } from 'components/common/context/AppProvider';
import { cleanUnderscore, formatNum, growth } from 'utility/helpers';
import { formatGame } from '@utility/gameNotation';
import { Breakdown } from '@components/common/Breakdown/Breakdown';
import { NextSeo } from 'next-seo';
import { CLASSES, getBestActiveCharacter, getCharacterByHighestTalent, getHighestMaxLevelTalentByClass } from '../../../parsers/talents';
import { getAtomColliderThreshold } from '@parsers/world-3/atomCollider';
import { calcTotals, isPrinterWiredIn } from '@parsers/world-3/printer';
import { OPT } from '@parsers/accountOptions';
import { createBreakdown } from '@parsers/breakdown';
import { items as itemsTable } from '@website-data';
import { MissingData, isSectionFailed } from '@components/common/styles';
import Notice from '@components/common/Notice';
import PageSummary from '@components/common/cards/PageSummary';
import StatTile from '@components/common/cards/StatTile';
import CardGrid from '@components/common/cards/CardGrid';
import IconTile from '@components/common/cards/IconTile';
import Panel from '@components/common/cards/Panel';
import SheetContext from '@components/common/cards/SheetContext';
import StatusText from '@components/common/StatusText';
import InfoButton from '@components/common/InfoButton';

const itemName = (rawName) => cleanUnderscore(itemsTable?.[rawName]?.displayName ?? rawName);
// An owner-approved exception to the decimals rule: a tile has no room for 264,736.87 beside its row, and its note keeps them.
const tileValue = (value) => formatNum(value ?? 0, 'whole');

// A group of a character's printer slots in the character sheet's small tiles (SheetContext): one row while the panel is
// wide enough, fewer tiles a row below that (CardGrid's sheet steps read the group's own width). The group's name is for
// a screen reader. better: the printing items with a bigger stored sample, whose slot takes the warning edge and a line in its note
const SlotGroup = ({ label, slots, better = [], fixed = false }) => <SheetContext value={{}}>
  {/* A size container has no width of its own: the samples take the room left, the printing slots a 52 px tile each */}
  <Box role={'group'} aria-label={label} sx={{
    containerType: 'inline-size', minWidth: 0,
    ...(fixed ? { width: (slots?.length || 1) * 52 + ((slots?.length || 1) - 1) * 6, flex: 'none' } : { flex: 1 })
  }}>
    <CardGrid size={'icon'} columns={slots?.length || 1} sheetColumns={fixed ? [slots?.length || 1] : [slots?.length || 1, Math.ceil((slots?.length || 1) / 2)]}>
      {(slots ?? []).map((slot, slotIndex) => {
        if (!slot?.item || slot.item === 'Blank') return <IconTile key={`blank-${slotIndex}`} status={'empty'}/>;
        const bigger = slot.active ? better.find(({ item }) => item === slot.item) : null;
        const note = `${itemName(slot.item)}: ${slot.active ? 'printing' : 'stored'}, ${formatNum(slot.boostedValue ?? 0)} per hour from a ${formatNum(slot.value ?? 0)} sample`;
        return <IconTile key={`${slot.item}-${slotIndex}`} icon={`data/${slot.item}.png`} alt={itemName(slot.item)}
                         value={tileValue(slot.boostedValue)} status={slot.active && !bigger ? 'active' : undefined}
                         edge={bigger ? 'warning.main' : undefined}
                         details={bigger ? <Stack gap={0.5}>
                           <Typography variant={'body2'}>{note}</Typography>
                           <StatusText status={'needs'} wrap>
                             {`A stored sample is ${formatNum(bigger.ratio, 'mult')} bigger: swap it in`}
                           </StatusText>
                         </Stack> : note}/>;
      })}
    </CardGrid>
  </Box>
</SheetContext>;

const isFilled = (slot) => slot?.item && slot.item !== 'Blank';
// Each printing item the character holds a bigger stored sample of, by how many times bigger the biggest is
const betterSamples = (slots) => (slots ?? []).filter((slot) => slot?.active && isFilled(slot) && slot.value > 0)
  .map((printing) => {
    const best = Math.max(0, ...(slots ?? []).filter((slot) => !slot?.active && slot?.item === printing.item)
      .map((slot) => Number(slot.value) || 0));
    return { item: printing.item, ratio: best / printing.value };
  })
  .filter(({ ratio }) => ratio > 1);

// Printer Go Brrr's hours: the highest Maestro's level, or the max level's hours when nobody has a point in it
const printerGoBrrr = (characters) => {
  const highest = getCharacterByHighestTalent(characters, CLASSES.Maestro, 'PRINTER_GO_BRRR');
  const talent = highest?.flatTalents?.find(({ name }) => name === 'PRINTER_GO_BRRR');
  const hours = talent?.level > 0 ? growth(talent?.funcX, talent?.level, talent?.x1, talent?.x2, false) : 0;
  if (hours > 0) return { hours };
  const maxLevel = getHighestMaxLevelTalentByClass(characters, CLASSES.Maestro, 'PRINTER_GO_BRRR');
  const maxHours = growth(maxLevel?.funcX, maxLevel?.maxLevel, maxLevel?.x1, maxLevel?.x2, false);
  return maxHours > 0 ? { hours: maxHours, atMax: true } : null;
};

const totalNote = (item, total, brrr) => {
  const perHour = total?.boostedValue ?? 0;
  return <Stack gap={0.5}>
    <Typography variant={'body2'}>{`${itemName(item)}: ${formatNum(perHour)} per hour, ${formatNum(perHour * 24)} per day`}</Typography>
    {brrr ? <Typography variant={'body2'}>
      {`${formatNum(perHour * brrr.hours)} from Printer Go Brrr (${formatNum(brrr.hours)} hours${brrr.atMax ? ' at max level' : ''})`}
    </Typography> : null}
    {total?.atoms ? <Typography variant={'body2'}>{`${formatNum(total.atoms * 24, 'amount', { precise: true })} particles per day`}</Typography> : null}
  </Stack>;
};

const Printer = () => {
  const { state } = useContext(AppContext);
  const printerFailed = isSectionFailed(state?.account, 'printer');
  const printer = state?.account?.printer ?? [];
  const { atom, ...totals } = calcTotals({ ...state?.account, printer }) ?? {};
  const atoms = atom?.atoms ?? 0;

  const loggedInCharacter = getBestActiveCharacter(state?.characters);
  const atomThreshold = getAtomColliderThreshold(state?.account?.accountOptions?.[OPT.atomColliderThresholdSetting]);
  const brrr = printerGoBrrr(state?.characters);

  const printerPanel = (slots, index) => {
    const character = state?.characters?.[index];
    const name = cleanUnderscore(character?.name) || `Character ${index + 1}`;
    const sample = character?.printerSample ?? 0;
    const printing = slots?.find((slot) => slot?.item && slot.item !== 'Blank' && slot?.value > 0);
    const multi = printing ? printing.boostedValue / printing.value : undefined;
    const multiText = multi ? formatNum(multi, 'mult') : '-';
    // Every slot prints its sample times this multi, so it is the one breakdown worth a trigger: the sample's
    // breakdown without its Sample row, the numbered group around the rest unwrapped
    const multiNodes = (printing?.breakdown?.tree ?? []).filter((node) => node?.name !== 'Sample');
    const multiRows = multiNodes.length === 1 && multiNodes[0]?.children ? multiNodes[0].children : multiNodes;
    const multiBreakdown = printing?.breakdown ? createBreakdown(`${name} printer multi`, multiText, multiRows) : undefined;
    const meta = [`Sample ${formatNum(Math.min(90, sample), 'pct')}`,
      sample > 90 ? `+${formatNum(sample - 90, 'pct')} past the cap` : null,
      isPrinterWiredIn(character, state?.account, loggedInCharacter) ? 'Wired In' : null].filter(Boolean).join(' · ');
    return <Panel key={`printer-${index}`} icon={`data/ClassIcons${character?.classIndex}.png`} title={name} meta={meta}
                  aside={multiBreakdown
                    ? <Typography variant={'value'} component={'div'}>
                      <Breakdown asValue data={multiBreakdown} title={`${name} printer multi`}>{multiText}</Breakdown>
                    </Typography>
                    : null}>
      {/* The samples, then the two printing slots apart at the panel's right edge (#72); on a phone the printing
          slots go under the samples, which wrap, instead of 12 tiles squeezed into one row */}
      <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} alignItems={{ xs: 'stretch', sm: 'flex-start' }}
             justifyContent={'space-between'} sx={{ px: 1, py: 1.5 }}>
        <SlotGroup label={'Samples'} slots={slots?.filter((slot) => !slot?.active)}/>
        <SlotGroup label={'Printing'} slots={slots?.filter((slot) => slot?.active)} better={betterSamples(slots)} fixed/>
      </Stack>
    </Panel>;
  };

  return <>
    <NextSeo
      title="Printer | Idleon Toolbox"
      description="Keep track of your printer output with calculated bonuses from various sources"
    />
    {printerFailed ? <MissingData name={'Printer'} failed/> : !printer.length
      ? <Notice tone={'signin'} sx={{ mb: 2 }}>Each character&apos;s printer shows here once you sign in.</Notice>
      : null}
    <PageSummary>
      <StatTile label={'Atom threshold'} value={formatGame(atomThreshold, 'AtomCollider.AtomThreshold')}/>
      {/* A failed printer section has no output: the tile it feeds shows no number */}
      <StatTile label={'Atoms per hour'} icon={'etc/Particle.png'} value={printerFailed ? '-' : formatNum(atoms, 'amount', { precise: true })}
                sub={printerFailed ? undefined : `${formatNum(atoms * 24, 'amount', { precise: true })} per day`}/>
    </PageSummary>
    {Object.keys(totals).length ? <>
      <Stack direction={'row'} alignItems={'center'} gap={0.5} sx={{ mb: 1.5 }}>
        <Typography variant={'sectionTitle'} component={'h2'}>Printing per hour</Typography>
        <InfoButton label={'Printing per hour'}>
          Values include each character&apos;s multi. The game&apos;s printer shows them without it, so its numbers are lower.
        </InfoButton>
      </Stack>
      <CardGrid size={'icon'} sx={{ mb: 3 }}>
        {Object.entries(totals).map(([item, total]) => <IconTile key={item} icon={`data/${item}.png`} alt={itemName(item)}
                                                               value={tileValue(total?.boostedValue)}
                                                               mark={total?.atoms ? 'etc/Particle.png' : undefined}
                                                               markAlt={total?.atoms ? 'Makes particles' : undefined}
                                                               details={totalNote(item, total, brrr)}/>)}
      </CardGrid>
    </> : null}
    {/* Two characters a row where the page holds two panels of 12 small slots (about 632 px each); one a row below that */}
    <Box sx={{ containerType: 'inline-size' }}>
      <Box sx={{
        display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5, alignItems: 'start',
        '@container (min-width: 1276px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }
      }}>
        {printer.map(printerPanel)}
      </Box>
    </Box>
  </>;
};

export default Printer;
