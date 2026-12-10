import React, { useState } from 'react';
import { Button, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import AppDialog from '@components/common/Overlays/AppDialog';
import useFormatDate from '@hooks/useFormatDate';

// One line per group found in the file, all ticked: a player unticks what this browser should keep.
const RestoreSettingsDialog = ({ backup, onClose, onRestore, error }) => {
  const formatDate = useFormatDate();
  const groups = backup?.groups ?? [];
  const [picked, setPicked] = useState(() => groups.map(({ id }) => id));
  const [empty, setEmpty] = useState(false);
  const exportedAt = Date.parse(backup?.exportedAt);

  const toggle = (id, checked) => {
    setEmpty(false);
    setPicked(checked ? [...picked, id] : picked.filter((p) => p !== id));
  };
  const restore = () => {
    if (picked.length === 0) {
      setEmpty(true);
      return;
    }
    onRestore(picked);
  };
  const count = picked.length;

  return <AppDialog open={Boolean(backup)} onClose={onClose} size="s" title="Restore settings"
                    actions={[
                      { label: 'Cancel' },
                      { label: count ? `Restore ${count} group${count === 1 ? '' : 's'}` : 'Restore', main: true, onClick: restore }
                    ]}>
    <Stack direction="row" justifyContent="space-between" alignItems="baseline" gap={1}>
      <Typography variant="body2" color="text.secondary">
        {Number.isFinite(exportedAt) ? `Backup from ${formatDate(exportedAt, { showSeconds: false })}` : 'Settings backup'}
      </Typography>
      <Stack direction="row" gap={0.5}>
        <Button size="small" sx={{ minWidth: 0 }} onClick={() => { setEmpty(false); setPicked(groups.map(({ id }) => id)); }}>All</Button>
        <Button size="small" sx={{ minWidth: 0 }} onClick={() => setPicked([])}>None</Button>
      </Stack>
    </Stack>
    <Stack sx={{ '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
      {groups.map(({ id, label, note, replaces }) => (
        <Stack key={id} direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ py: 0.5 }}>
          <FormControlLabel
            sx={{ mr: 0, alignItems: 'center' }}
            control={<Checkbox size="small" checked={picked.includes(id)} onChange={(e) => toggle(id, e.target.checked)}/>}
            label={<Stack>
              <Typography variant="body2">{label}</Typography>
              {note ? <Typography variant="caption" color="text.secondary">{note}</Typography> : null}
            </Stack>}
          />
          <Typography variant="caption" color={replaces ? 'text.warning' : 'text.secondary'} sx={{ flexShrink: 0 }}>
            {replaces ? 'Replaces' : 'Adds'}
          </Typography>
        </Stack>
      ))}
    </Stack>
    <Typography variant="body2" color={empty || error ? 'error' : 'text.secondary'} sx={{ mt: 1.5 }}>
      {error ?? (empty ? 'Tick at least one group to restore.'
        : `${count} of ${groups.length} groups. The page reloads to apply them, so close the site's other tabs first.`)}
    </Typography>
  </AppDialog>;
};

export default RestoreSettingsDialog;
