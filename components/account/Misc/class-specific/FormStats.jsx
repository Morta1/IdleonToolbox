import BonusStrip from '@components/common/cards/BonusStrip';
import StatTile from '@components/common/cards/StatTile';

// A Masterclass form's stats (Wraith, Tempest, Arcanist) as tiles in a row under the form's name, as Owl's and Bubba's
// bonuses: in a full-width Panel of three columns each name sat about 500 px from its value. meta names the character
// the stats are read from. shown false: no character (or a failed section), every tile a dash. A row is [label, value, the
// stat's key in breakdowns]: a stat with no entry there (Arcanist's fixed mastery) opens nothing.
const FormStats = ({ title, meta, rows, breakdowns, shown }) => <BonusStrip title={title} meta={meta} sx={{ mb: 3 }}>
  {rows.map(([label, value, stat]) => <StatTile key={label} label={label} value={shown ? value : '-'} breakdownTitle={label}
                                                breakdown={shown && breakdowns?.[stat] ? { ...breakdowns[stat], totalValue: value } : undefined}/>)}
</BonusStrip>;

export default FormStats;
