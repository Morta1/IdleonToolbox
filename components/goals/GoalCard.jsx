import React from 'react';
import { Button, IconButton, Stack, Typography } from '@mui/material';
import { IconArrowLeft } from '@tabler/icons-react';
import { cardLabel, editText, goalName } from './parts/format';
import { GoalIcon, GoalMaterials, GoalProgress, GoalStatus } from './parts/GoalVisuals';
import { goalActions } from './parts/actions';

const GoalCard = ({ view, onBack, onEdit, onRemove }) => {
  const missing = view.status === 'missing';
  const { editable } = goalActions(view, {});
  return (
    <Stack gap={1.5} data-testid="goal-card">
      <Stack direction="row" alignItems="center" gap={1}>
        <IconButton size="small" aria-label="Back" onClick={onBack} sx={{ ml: -1 }}>
          <IconArrowLeft size={18}/>
        </IconButton>
        <GoalIcon src={view.icon} alt="" size={32}/>
        <Stack sx={{ minWidth: 0 }}>
          <Typography variant="cardTitle" component="div" noWrap>{goalName(view)}</Typography>
          <Typography variant="caption" color="text.secondary">{cardLabel(view)}</Typography>
        </Stack>
      </Stack>
      <Stack gap={0.5}>
        <GoalStatus view={view}/>
        {!missing && view.progress != null ? <GoalProgress view={view}/> : null}
      </Stack>
      <GoalMaterials materials={view.materials}/>
      <Stack direction="row" gap={1} justifyContent="flex-end" flexWrap="wrap">
        {!missing ? editable.map((part) => (
          <Button key={part.id} size="small" onClick={() => onEdit(part)}>
            {editText(view, part)}
          </Button>
        )) : null}
        <Button size="small" color="error" onClick={() => onRemove(view)}>Remove</Button>
      </Stack>
    </Stack>
  );
};

export default GoalCard;
