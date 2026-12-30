import React, { useContext, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import { items } from '@website-data';
import { AppContext } from '@components/common/context/AppProvider';
import { useViewportSize } from '@mantine/hooks';
import { cleanUnderscore, pascalCase } from '@utility/helpers';
import GameIcon from '@components/common/GameIcon';
import { pickerItemLabel } from '@utility/dashboard/quickEdit';
import NumberField, { fieldNumber } from '@components/common/NumberField';
import EditedTag from './EditedTag';
import { useHighlightTarget } from './useHighlightTarget';

const WORLDS = [1, 2, 3, 4, 5, 6, 7];

// Clamped to one line, with More only when the text really overflows it: a fixed length cut-off
// showed More on text that already fit a wide window.
export const Help = ({ text, clamp = true }) => {
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const ref = useRef(null);
  // The window sets the line width, so re-measure when the viewport changes.
  const { width } = useViewportSize();
  useEffect(() => {
    if (open || !ref.current) return;
    setOverflows(ref.current.scrollHeight > ref.current.clientHeight + 1);
  }, [width, text, open]);
  if (!text) return null;
  if (!clamp) return <Typography variant="body2" color="text.secondary">{text}</Typography>;
  return <Box>
    <Typography ref={ref} variant="body2" color="text.secondary" sx={open
      ? undefined
      : { display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{text}</Typography>
    {overflows || open ? <Button size="small" sx={{ p: 0, minWidth: 0, minHeight: { xs: 44, sm: 'auto' } }} aria-expanded={open} onClick={() => setOpen(!open)}>
      {open ? 'Less' : 'More'}
    </Button> : null}
  </Box>;
};

// A tracker's number option on the common NumberField. Options store text; the field reports numbers.
export const optionNumber = (text) => (text === '' || text == null || Number.isNaN(Number(text)) ? null : Number(text));

// hideReset: the card's own Reset already covers it (a number shown inline in the card header), so only "Default N" shows.
// label: a visible one, where no row beside the field names it (the quick edit).
export const OptionNumberField = ({ option, tracker, onAction, label, ariaLabel, disabled = false, hideReset = false }) => <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
  <NumberField
    label={label}
    ariaLabel={label ? undefined : ariaLabel ?? option.label}
    value={optionNumber(option.props.value)}
    min={option.props.minValue}
    max={option.props.maxValue}
    defaultValue={option.defaultValue}
    unit={option.unit}
    help={false}
    disabled={disabled}
    // The number gets a fixed width and the field grows with its unit ("attempts" would squeeze a 120 px field to one digit).
    sx={option.unit ? { '& input': { width: '10ch' } } : { width: 140 }}
    // An empty field would hide every alert it gates, so emptying it means the default.
    onChange={(next) => onAction('setOptionValue', tracker, option.name, String(next ?? option.defaultValue ?? ''))}/>
  {option.edited ? <Stack direction="row" alignItems="center" gap={0.75}>
    <Typography variant="caption" color="text.secondary">Default {fieldNumber(option.defaultValue)}{hideReset ? '' : ' ·'}</Typography>
    {hideReset ? null : <Button size="small" sx={{ p: 0, minWidth: 0, minHeight: { xs: 44, sm: 'auto' } }} disabled={disabled} onClick={() => onAction('resetPath', option.path)}>Reset</Button>}
  </Stack> : null}
</Stack>;

export const PickerTiles = ({ option, tracker, onAction, disabled }) => {
  const entries = Object.entries(option.props.value ?? {});
  const onCount = entries.filter(([, on]) => on).length;
  // Tiles are icons only, and a phone has no hover: the line under them names the item last
  // hovered, focused or tapped.
  const [named, setNamed] = useState(null);
  const labelOf = (key) => option.itemLabels?.[key] ?? pickerItemLabel(key);
  return <Stack gap={0.75}>
  <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
    {entries.map(([key, on]) => <ButtonBase key={key} aria-label={labelOf(key)} aria-pressed={on} disabled={disabled}
                                            onMouseEnter={() => setNamed(key)} onFocus={() => setNamed(key)}
                                            onClick={() => {
                                              setNamed(key);
                                              onAction('togglePickerItem', tracker, option.name, key);
                                            }}
                                            sx={{
                                              width: 44, height: 44, borderRadius: 2, position: 'relative',
                                              border: 1, borderColor: on ? 'primary.main' : 'divider',
                                              bgcolor: on ? 'action.selected' : 'transparent'
                                            }}>
      <GameIcon src={`data/${key}.png`} size={32} alt="" status={on ? undefined : 'missing'}/>
      {on ? <Box component="span" sx={{ position: 'absolute', top: -4, right: -4, width: 14, height: 14, borderRadius: '50%', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CheckIcon sx={{ fontSize: 10, color: 'background.default' }}/>
      </Box> : null}
    </ButtonBase>)}
    <Typography variant="caption" color="text.secondary">{onCount}/{entries.length}</Typography>
    <Button size="small" sx={{ minWidth: 0, minHeight: { xs: 44, sm: 'auto' } }} disabled={disabled} onClick={() => onAction('setPickerAll', tracker, option.name, true)}>All</Button>
    <Button size="small" sx={{ minWidth: 0, minHeight: { xs: 44, sm: 'auto' } }} disabled={disabled} onClick={() => onAction('setPickerAll', tracker, option.name, false)}>None</Button>
  </Stack>
    <Typography variant="caption" color="text.secondary" aria-live="polite">
      {named ? `${labelOf(named)}: ${option.props.value?.[named] ? 'watched' : 'not watched'}` : 'Hover or tap an item to see its name'}
    </Typography>
  </Stack>;
};

export const ToggleChips = ({ option, tracker, onAction, disabled }) => <Stack direction="row" gap={1} flexWrap="wrap">
  {Object.entries(option.props.value ?? {}).map(([key, on]) => <Button key={key} size="small" aria-pressed={on} disabled={disabled}
                                                                       variant={on ? 'contained' : 'outlined'}
                                                                       color={on ? 'primary' : 'inherit'}
                                                                       startIcon={on ? <CheckIcon/> : null}
                                                                       sx={{ minHeight: { xs: 44, sm: 32 } }}
                                                                       onClick={() => onAction('togglePickerItem', tracker, option.name, key)}>
    {option.itemIcons?.[key]
      ? <Box component="span" sx={{ display: 'inline-flex', mr: 0.75, opacity: on ? 1 : 0.5 }}><GameIcon src={`${option.itemIcons[key]}.png`} size={16} alt=""/></Box> : null}
    {key.camelToTitleCase && /^[a-z]/.test(key) ? key.camelToTitleCase() : key}
  </Button>)}
</Stack>;

const searchLabel = (key) => cleanUnderscore(pascalCase(key));

// For catalogs too long to show as tiles or chips: search to switch an item on, and only the ones
// on are listed, each with its own remove button.
export const SearchPicker = ({ option, tracker, onAction, disabled }) => {
  const entries = Object.entries(option.props.value ?? {});
  const on = entries.filter(([, checked]) => checked).map(([key]) => key);
  const icon = (key) => option.props.icons?.[key]
    ? <GameIcon src={`${option.props.icons[key]}.png`} size={16} alt=""/>
    : null;
  return <Stack gap={1}>
    <Autocomplete size="small" disabled={disabled} sx={{ maxWidth: 320 }}
                  options={entries.filter(([, checked]) => !checked).map(([key]) => key)}
                  getOptionLabel={searchLabel}
                  value={null} blurOnSelect clearOnBlur
                  onChange={(_, key) => key && onAction('togglePickerItem', tracker, option.name, key)}
                  renderOption={({ key: _key, ...props }, key) => <Box component="li" key={key} {...props} sx={{ gap: 1 }}>
                    {icon(key)}{searchLabel(key)}
                  </Box>}
                  renderInput={(params) => <TextField {...params} placeholder="Search to add"
                                                      slotProps={{ htmlInput: { ...params.inputProps, 'aria-label': `Add to ${option.label}` } }}/>}/>
    {on.length ? <Stack direction="row" gap={1} flexWrap="wrap">
      {on.map((key) => <Button key={key} size="small" variant="outlined" color="inherit" disabled={disabled}
                               aria-label={`Remove ${searchLabel(key)}`} endIcon={<CloseIcon/>}
                               sx={{ minHeight: { xs: 44, sm: 32 }, gap: 0.75 }}
                               onClick={() => onAction('togglePickerItem', tracker, option.name, key)}>
        {icon(key)}{searchLabel(key)}
      </Button>)}
    </Stack> : null}
  </Stack>;
};

const FOOD_ORDER = ['GOLDEN_FOOD', 'BOOST_FOOD', 'HEALTH_FOOD', 'DUNGEON_FOOD'];
const FOODS = Object.entries(items)
  .filter(([, item]) => item?.typeGen === 'cFood')
  .sort(([, a], [, b]) => FOOD_ORDER.indexOf(a.Type) - FOOD_ORDER.indexOf(b.Type))
  .map(([rawName]) => rawName);
const foodLabel = (rawName) => cleanUnderscore(items[rawName]?.displayName ?? rawName);

const RuleField = ({ label, options, value, getLabel, icon, disabled, onChange }) => <Autocomplete
  multiple disableClearable size="small" disabled={disabled} options={options} value={value} disableCloseOnSelect filterSelectedOptions
  // The typing box keeps a 30 px minimum, so a full row of chips pushes it onto an empty line of its own.
  sx={value.length ? { '& .MuiInputBase-root:not(.Mui-focused) .MuiAutocomplete-input': { minWidth: 0, p: 0 } } : undefined}
  getOptionLabel={getLabel} onChange={(_, next) => onChange(next)}
  renderOption={({ key: _key, ...props }, key) => <Box component="li" key={key} {...props} sx={{ gap: 1 }}>
    {icon ? icon(key) : null}{getLabel(key)}
  </Box>}
  renderTags={(tags, getTagProps) => tags.map((key, index) => {
    const { key: tagKey, ...tagProps } = getTagProps({ index });
    return <Chip key={tagKey} {...tagProps} size="small" label={getLabel(key)}
                 avatar={icon ? <Box component="span" sx={{ display: 'inline-flex', bgcolor: 'transparent' }}>{icon(key)}</Box> : undefined}/>;
  })}
  renderInput={(params) => <TextField {...params} label={label} placeholder={value.length ? '' : 'Search to add'}/>}/>;

// Pairs of characters and the foods they should have. A character sits in one rule at most, so the
// characters field only offers the ones no other rule holds.
export const RulesPicker = ({ option, tracker, onAction, disabled }) => {
  const { state } = useContext(AppContext);
  const names = (state?.characters ?? []).map(({ name }) => name);
  const classIcons = Object.fromEntries((state?.characters ?? [])
    .map(({ name, classIndex }) => [name, classIndex !== undefined ? `data/ClassIcons${classIndex}.png` : null]));
  const rules = option.props.value ?? [];
  const save = (next) => onAction('setOptionValue', tracker, option.name, next);
  const update = (index, patch) => save(rules.map((rule, at) => at === index ? { ...rule, ...patch } : rule));
  return <Stack gap={1.5}>
    {rules.map((rule, index) => {
      const taken = rules.flatMap((other, at) => at === index ? [] : other.characters ?? []);
      return <Stack key={index} direction={{ xs: 'column', sm: 'row' }} gap={1} alignItems="flex-start">
        <Box sx={{ flex: 1, minWidth: 0, width: { xs: '100%', sm: 'auto' } }}>
          <RuleField label="Characters" disabled={disabled} value={rule.characters ?? []}
                     options={names.filter((name) => !taken.includes(name))} getLabel={cleanUnderscore}
                     icon={(name) => classIcons[name] ? <GameIcon src={classIcons[name]} size={20} alt=""/> : null}
                     onChange={(next) => update(index, { characters: next })}/>
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, width: { xs: '100%', sm: 'auto' } }}>
          <RuleField label="Foods to equip" disabled={disabled} value={rule.foods ?? []} options={FOODS}
                     getLabel={foodLabel} icon={(key) => <GameIcon src={`data/${key}.png`} size={20} alt=""/>}
                     onChange={(next) => update(index, { foods: next })}/>
        </Box>
        <IconButton aria-label={`Remove rule ${index + 1}`} disabled={disabled} sx={{ alignSelf: { xs: 'flex-end', sm: 'flex-start' }, mt: { sm: '26px' } }}
                    onClick={() => save(rules.filter((_, at) => at !== index))}>
          <DeleteOutlineIcon fontSize="small"/>
        </IconButton>
      </Stack>;
    })}
    <Box>
      <Button size="small" startIcon={<AddIcon/>} disabled={disabled} sx={{ minHeight: { xs: 44, sm: 'auto' }, ml: -0.625 }}
              onClick={() => save([...rules, { characters: [], foods: [] }])}>Add rule</Button>
    </Box>
  </Stack>;
};

// A long list where most items stay on: a dropdown of the ones turned off, empty by default.
export const SelectPicker = ({ option, tracker, onAction, disabled }) => {
  const entries = Object.entries(option.props.value ?? {});
  const off = entries.filter(([, on]) => !on).map(([key]) => key);
  return <Box sx={{ maxWidth: 520 }}>
    <RuleField label={option.label} disabled={disabled} value={off} options={entries.map(([key]) => key)} getLabel={cleanUnderscore}
               icon={option.itemIcons ? (key) => option.itemIcons[key] ? <GameIcon src={`${option.itemIcons[key]}.png`} size={20} alt=""/> : null : null}
               onChange={(next) => {
                 const changed = [...next.filter((key) => !off.includes(key)), ...off.filter((key) => !next.includes(key))];
                 changed.forEach((key) => onAction('togglePickerItem', tracker, option.name, key));
               }}/>
  </Box>;
};

export const Picker = ({ option, ...props }) => {
  if (option.props?.type === 'img') return <PickerTiles option={option} {...props}/>;
  if (option.props?.type === 'search') return <SearchPicker option={option} {...props}/>;
  if (option.props?.type === 'select') return <SelectPicker option={option} {...props}/>;
  return <ToggleChips option={option} {...props}/>;
};

const PerWorld = ({ option, tracker, onAction, disabled }) => {
  const [open, setOpen] = useState(false);
  const perWorld = option.props.perWorld ?? {};
  const overrides = WORLDS.filter((world) => perWorld[world] != null && perWorld[world] !== '');
  return <Box sx={{ mt: 1 }}>
    <Stack direction="row" alignItems="center" gap={1.5}>
      <Button size="small" sx={{ p: 0, minWidth: 0, minHeight: { xs: 44, sm: 'auto' } }} disabled={disabled} aria-expanded={open} onClick={() => setOpen(!open)}>Per world</Button>
      <Typography variant="caption" color="text.secondary">
        {overrides.length ? `${overrides.length} override${overrides.length > 1 ? 's' : ''}: ${overrides.map((w) => `W${w} ${perWorld[w]}`).join(', ')}` : 'No world overrides'}
      </Typography>
    </Stack>
    {open && !disabled ? <Box sx={{ mt: 1 }}>
      <Stack direction="row" gap={1} flexWrap="wrap">
        {WORLDS.map((world) => <NumberField key={world} label={`W${world}`} ariaLabel={`World ${world} value`}
                                            value={optionNumber(perWorld[world])} placeholder={String(option.props.value)}
                                            min={option.props.minValue} max={option.props.maxValue} help={false}
                                            sx={{ width: 64 }}
                                            onChange={(next) => onAction('setPerWorld', tracker, option.name, world, next == null ? '' : String(next))}/>)}
      </Stack>
      <Typography variant="caption" color="text.secondary">
        Leave a world blank to use {String(option.props.value)} · <Button size="small" sx={{ p: 0, minWidth: 0, minHeight: { xs: 44, sm: 'auto' } }} onClick={() => onAction('clearPerWorld', tracker, option.name)}>Clear overrides</Button>
      </Typography>
    </Box> : null}
  </Box>;
};

// depth: how many dependsOn parents sit above this row; each level indents it under the one before.
const OptionRow = ({ option, tracker, foldedOptions = [], disabledReason = null, depth = 0, highlight = false, highlightKey = null, onAction }) => {
  const [rowRef, highlighted] = useHighlightTarget(highlight, highlightKey);
  const disabled = Boolean(disabledReason);
  const isPicker = option.type === 'array';
  return <Box ref={rowRef} data-highlighted={highlighted ? 'true' : undefined} sx={{
    display: 'grid', gridTemplateColumns: '30px minmax(0, 1fr)', columnGap: 1, py: 1, ml: depth * 3,
    borderBottom: 1, borderColor: 'divider', borderRadius: 1,
    transition: 'background-color .4s', bgcolor: highlighted ? 'action.selected' : 'transparent'
  }}>
    <Checkbox size="small" checked={Boolean(option.checked)} disabled={disabled} sx={{ p: 0.5, alignSelf: 'start', mt: option.type === 'input' ? { sm: '6px' } : 0 }}
              inputProps={{ 'aria-label': option.label }}
              onChange={() => onAction('toggleOption', tracker, option.name)}/>
    <Box sx={{ minWidth: 0 }}>
      {/* The label line shares a center with the checkbox (28 px), or with the 40 px number field
          beside it, where the checkbox moves down to match. */}
      <Stack direction="row" alignItems="flex-start" flexWrap="wrap" columnGap={2} rowGap={1}>
        <Typography variant="body2" sx={{ minHeight: option.type === 'input' ? { xs: 28, sm: 40 } : 28, display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
          {option.label}{option.edited ? <EditedTag/> : null}
        </Typography>
        {option.type === 'input' ? <Box sx={{ ml: { sm: 'auto' } }}><OptionNumberField option={option} tracker={tracker} onAction={onAction} disabled={disabled}/></Box> : null}
      </Stack>
      {disabledReason ? <Typography variant="body2" color="text.secondary">{disabledReason}</Typography> : null}
      <Help text={option.help}/>
      {option.type === 'rules' ? <Box sx={{ mt: 1 }}>
        <RulesPicker option={option} tracker={tracker} onAction={onAction} disabled={disabled}/>
      </Box> : null}
      {isPicker ? <Box sx={{ mt: 1 }}>
        <Picker option={option} tracker={tracker} onAction={onAction} disabled={disabled}/>
      </Box> : null}
      {option.type === 'input' && option.props?.perWorld
        ? <PerWorld option={option} tracker={tracker} onAction={onAction} disabled={!option.checked || disabled}/> : null}
      {foldedOptions.map((folded) => <Box key={folded.name} sx={{ mt: 1 }}>
        {folded.props?.type === 'select' ? null : <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{folded.label}</Typography>}
        {folded.type === 'array' ? <Picker option={folded} tracker={tracker} onAction={onAction} disabled={disabled}/> : null}
        {folded.type === 'input' ? <OptionNumberField option={folded} tracker={tracker} onAction={onAction} disabled={disabled}/> : null}
        {folded.type !== 'array' ? <Help text={folded.help}/> : null}
        <Help text={folded.type === 'array' ? folded.help : null}/>
      </Box>)}
    </Box>
  </Box>;
};

export default OptionRow;
