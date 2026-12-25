import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { gameTables } from '@website-data';
import { formatDuration, formatNum } from '@utility/helpers';
import { formatGame } from '@utility/gameNotation';
import { cleanText, gameText } from '@utility/goals/registry/names';
import { getArmoryTotalUpgradeCost, ROYAL_RESOURCE_NAMES } from '@parsers/class-specific/royalGuardian';
import MasterclassUpgradeCard, { formatNextLevelBonus } from '../MasterclassUpgradeCard';
import DataTable from '@components/common/DataTable';
import InfoButton from '@components/common/InfoButton';
import CardGrid from '@components/common/cards/CardGrid';
import Toolbar from '@components/common/Toolbar';
import useToolbarState from '@hooks/useToolbarState';
import { matchesUpgradeSearch } from '../matchesUpgradeSearch';
import UpgradeHelpIcon from '@components/common/UpgradeHelpIcon';

// Shelf order (the in-game armory layout) unless a sort is picked. A saved checkbox from before resets once: the old
// shared "Hide maxed/locked upgrades" keys ticked four pages at once.
const ARMORY_TOOLBAR = { search: '', sort: null, hideMaxed: false, hideLocked: false };
const SORT_VALUE = { cost: (upgrade) => upgrade.cost || 0, level: (upgrade) => upgrade.level || 0 };

// Kingdom Sovereignty recruits one set unit per level: the levels that give each unit, by the World it is for
const KINGDOM_SOVEREIGNTY = 68;
const { role: RECRUIT_ROLES, world: RECRUIT_WORLDS } = gameTables.royalRecruitOrder;
const RECRUITS = RECRUIT_ROLES.map((role, index) => ({ role, world: RECRUIT_WORLDS[index], level: index + 1 }));
const RECRUIT_ROWS = [...new Set(RECRUIT_WORLDS)].toSorted((a, b) => a - b).map((world) => ({ world }));

// The levels already bought read green, the next one bold
const RecruitLevels = ({ recruits, level }) => <Box component={'span'} sx={{ whiteSpace: 'nowrap' }}>
  {recruits.map((recruit, index) => <React.Fragment key={recruit.level}>
    {index > 0 ? ', ' : null}
    <Box component={'span'} sx={recruit.level <= level ? { color: 'text.success' }
      : recruit.level === level + 1 ? { fontWeight: 700, textDecoration: 'underline' } : null}>{recruit.level}</Box>
  </React.Fragment>)}
</Box>;

const RecruitOrder = ({ level }) => <Stack gap={0.5}>
  <Typography variant={'groupLabel'} component={'div'}>Level that recruits each unit</Typography>
  <DataTable
    fits
    rows={RECRUIT_ROWS}
    rowKey={'world'}
    // Nothing here is tapped, so a phone keeps the desktop's short rows
    sx={{ '& tr.row': { height: 'auto' } }}
    // A column per unit, not per World: three fit a phone
    columns={[
      { key: 'world', label: 'World', render: ({ world }) => `World ${world}` },
      ...gameTables.royalRecruitClasses.map((name, role) => ({
        key: name,
        label: name,
        render: ({ world }) => <RecruitLevels level={level}
                                              recruits={RECRUITS.filter((recruit) => recruit.role === role && recruit.world === world)}/>
      }))
    ]}
  />
  {level > 0 ? <Typography variant={'caption'} color={'text.secondary'} component={'div'}>
    {level < RECRUITS.length ? 'Green: recruited. Underlined: next.' : 'Green: recruited.'}
  </Typography> : null}
</Stack>;

// The icon follows the upgrade id (RAupg{id}.png), the cost's the shelf's currency (RGres{n}.png), as the game draws them.
// costing: the page's Levels ahead and Daily Shopping Spree (its Page settings). sectionFailed: the shelves at zero by
// name (the parser's empty save), with no cost, state or Toolbar.
const Armory = ({ account, upgrades, resourceStorage, resourcePerHour, costing, sectionFailed }) => {
  const { levelsAhead = 1, forceLegendTalent, isOverridden } = costing ?? {};
  const [view, setView, resetView] = useToolbarState('royal-armory-armory', ARMORY_TOOLBAR);

  // Only the 69 shelf slots are ever shown - the 14 catalog ids with no slot aren't purchasable
  // and have no shelf position to render in (see task C2 brief).
  const shelved = (upgrades ?? []).filter((upgrade) => upgrade.slot >= 0).toSorted((a, b) => a.slot - b.slot);
  const shown = sectionFailed ? shelved : shelved.filter((upgrade) => matchesUpgradeSearch(upgrade, view?.search)
    && !(view?.hideMaxed && upgrade.maxed)
    && !(view?.hideLocked && !upgrade.unlocked));
  const sorted = view?.sort && !sectionFailed
    ? shown.toSorted((a, b) => (view.sort.order === 'desc' ? -1 : 1) * (SORT_VALUE[view.sort.key](a) - SORT_VALUE[view.sort.key](b)))
    : shown;

  return (
    <Stack direction="column" gap={4}>
      {sectionFailed ? null : <Toolbar state={view} defaults={ARMORY_TOOLBAR} onChange={setView} onReset={resetView}
                                       total={shelved.length} shown={shown.length} noun={'shelves'}>
        <Toolbar.Search placeholder={'Search shelves'}/>
        <Toolbar.Sort options={[['cost', 'Cost', 'asc'], ['level', 'Level', 'desc']]}/>
        <Toolbar.Filter name={'hideMaxed'} label={'Hide maxed'}/>
        <Toolbar.Filter name={'hideLocked'} label={'Hide locked'}/>
      </Toolbar>}
      {sorted.length ? <CardGrid size={'m'}>
        {sorted.map((upgrade) => {
          const {
            index, name, description, level, maxLevel, cost, unlocked, maxed, slot, shelfUnlockTotalLevels,
            costResourceIndex, costResourceRawName
          } = upgrade;
          const capped = maxLevel < 999;
          const stored = resourceStorage?.[costResourceIndex] ?? 0;
          const targetLevel = Math.min(level + levelsAhead, capped ? maxLevel : Infinity);
          const nextCost = isOverridden && !maxed ? getArmoryTotalUpgradeCost(account, upgrade, level + 1, forceLegendTalent) : cost;
          const targetCost = maxed ? 0 : getArmoryTotalUpgradeCost(account, upgrade, targetLevel, forceLegendTalent);
          const income = resourcePerHour?.[costResourceIndex] ?? 0;
          const missing = Math.max(0, targetCost - stored);
          // How far off the priced level is, at the outposts' income (the Resources tab's)
          const footerLine = sectionFailed || maxed || missing <= 0 ? null : income > 0
            ? `Ready in ${formatDuration(3600 * missing / income)} at ${formatGame(income, 'RoyalG.OutpostResourceRate')}/hr`
            : 'Not collected by any outpost';

          return <MasterclassUpgradeCard key={index}
                                         name={name}
                                         icon={`RAupg${index}`}
                                         helpIcon={index === KINGDOM_SOVEREIGNTY
                                           ? <InfoButton label={'Recruit order'} table sx={{ ml: 0.5 }}><RecruitOrder level={level}/></InfoButton>
                                           : <UpgradeHelpIcon label={cleanText(name)} panel="armory" index={index}/>}
                                         level={level}
                                         maxLevel={capped ? maxLevel : Infinity}
                                         // The parser turns the game's @ into line breaks: one line each
                                         description={gameText(description).split('\n')}
                                         // A sentence with a { or } to fill has a next level to show, as its siblings' cards
                                         nextLevelBonus={/[{}]/.test(upgrade?.rawDescription ?? '')
                                           ? formatNextLevelBonus(upgrade, 'armory', upgrade.rawDescription) : null}
                                         currencyIcon={costResourceRawName}
                                         currencyName={ROYAL_RESOURCE_NAMES[costResourceIndex] ?? ''}
                                         costGame={'RoyalG.ArmoryUpgCost'}
                                         owned={stored}
                                         nextCost={nextCost}
                                         targetLevel={targetLevel}
                                         targetCost={targetCost}
                                         // The game numbers shelves from 1, the catalog slots from 0
                                         meta={`Shelf ${formatNum(slot + 1)}`}
                                         unlockText={unlocked ? null : `Unlocks at ${formatNum(shelfUnlockTotalLevels)} levels`}
                                         footerLine={footerLine}
                                         unlocked={unlocked}
                                         catalogOnly={sectionFailed}/>;
        })}
      </CardGrid> : null}
    </Stack>
  );
};

export default Armory;
