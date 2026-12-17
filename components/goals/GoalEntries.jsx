import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Box, Button, IconButton, Link, Stack, TextField, Typography } from '@mui/material';
import { IconTargetArrow } from '@tabler/icons-react';
import { useGoals } from '@components/goals/GoalsProvider';
import { getDescriptor } from '@utility/goals/registry';
import { isAllChars } from '@utility/goals/store';
import { entryProgressText } from './parts/format';
import { entryWikiOpener } from './parts/actions';
import { CostValue, EntryMaterials, GoalBar, GoalIcon, WRAP_ON_PHONE_SX } from './parts/GoalVisuals';

const GoalPopover = dynamic(() => import('@components/goals/GoalPopover'), { ssr: false });

const PAGE_SIZE = 50;
// A short list needs no search
const SEARCH_FROM = 10;

// Phones get 44px targets
const ACTION_SX = { width: { xs: 44, sm: 32 }, height: { xs: 44, sm: 32 } };

// The goal one entry gets of its own: an all characters goal lists characters, so it is that character's entry
const entryGoalOf = (view, entry) => (isAllChars(view.scope)
  ? { key: view.key, scope: { char: entry.key } }
  : { key: entry.key, scope: view.scope });

// Every entry of an all or group goal still short of the target, nearest first, with search, paging and a button
// that gives one entry its own goal
const GoalEntries = ({ view, source = 'dashboard', maxHeight = 320 }) => {
  const [search, setSearch] = useState('');
  const [pages, setPages] = useState(1);
  const [picking, setPicking] = useState(null);
  const { findEntryGoal } = useGoals();
  const descriptor = getDescriptor(view.system);
  const hasOwnGoal = (entry) => {
    const { key, scope } = entryGoalOf(view, entry);
    return !!findEntryGoal(view.system, key, scope);
  };
  // An all characters goal lists characters, which have no wiki page
  const wikiOpener = (entry) => (isAllChars(view.scope) ? null : entryWikiOpener(view.system, entry.key));
  const needle = search.trim().toLowerCase();
  const matches = needle ? view.short.filter(({ name }) => String(name).toLowerCase().includes(needle)) : view.short;
  const shown = matches.slice(0, pages * PAGE_SIZE);

  return (
    <Stack gap={1}>
      {view.short.length > SEARCH_FROM ? (
        <TextField size="small" placeholder="Search" value={search}
                   slotProps={{ htmlInput: { 'aria-label': 'Search' } }}
                   onChange={(e) => {
                     setSearch(e.target.value);
                     setPages(1);
                   }} sx={{ maxWidth: 260 }}/>
      ) : null}
      <Box component="ul" aria-label="Entries still short"
           sx={{ listStyle: 'none', m: 0, p: 0, pr: 0.5, maxHeight, overflowY: 'auto' }}>
        {shown.map((entry) => (
          <Stack component="li" key={entry.key} direction="row" alignItems="center" gap={1} sx={{ py: 0.25 }}>
            <GoalIcon src={entry.icon} alt="" size={24}/>
            {wikiOpener(entry) ? (
              <Link data-entry-name component="button" type="button" color="primary"
                    onClick={wikiOpener(entry)}
                    sx={{ ...WRAP_ON_PHONE_SX, display: 'block', flex: { xs: 1, sm: '0 0 180px' }, fontSize: 14, textAlign: 'left' }}>
                {entry.name}
              </Link>
            ) : (
              <Typography data-entry-name variant="body2" sx={{ ...WRAP_ON_PHONE_SX, flex: { xs: 1, sm: '0 0 180px' } }}>
                {entry.name}
              </Typography>
            )}
            {/* A phone has room for the name or the bar, and the name matters more */}
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, flex: 1 }}>
              <GoalBar progress={entry.progress} label={entry.name} sx={{ flex: 1, minWidth: 40 }}/>
            </Box>
            {/* a phone wraps a long amount ("82.19% of 95% · Lv 321,197 of 390,512") rather than squeeze the name */}
            <Typography variant="body2" color="text.secondary"
                        sx={{ flexShrink: 0, minWidth: 88, maxWidth: { xs: '50%', sm: 'none' }, textAlign: 'right',
                          whiteSpace: { xs: 'normal', sm: 'nowrap' }, overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {entry.cost ? <CostValue cost={entry.cost}/> : entryProgressText(view, entry)}
              <EntryMaterials materials={entry.materials}/>
            </Typography>
            {/* a character of an all characters all goal has no single entry to give a goal */}
            {descriptor?.allOnly || entry.counts ? null : (
              <IconButton size="small" aria-label={`Set goal for ${entry.name}`} sx={ACTION_SX}
                          color={hasOwnGoal(entry) ? 'primary' : 'default'}
                          onClick={() => setPicking({ ...entryGoalOf(view, entry) })}>
                <IconTargetArrow size={16}/>
              </IconButton>
            )}
          </Stack>
        ))}
      </Box>
      {matches.length > shown.length ? (
        <Button size="small" sx={{ alignSelf: 'flex-start' }}
                onClick={() => setPages(pages + 1)}>
          Show 50 more
        </Button>
      ) : null}
      {picking && descriptor ? (
        <GoalPopover open onClose={() => setPicking(null)}
                     systems={[descriptor]} initial={{ system: view.system, key: picking.key, scope: picking.scope }}
                     source={source} entryOnly/>
      ) : null}
    </Stack>
  );
};

export default GoalEntries;
