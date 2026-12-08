import { forwardRef, useEffect, useState } from 'react';
import useInterval from '@hooks/useInterval';
import { getDuration } from 'utility/helpers';
import { Typography } from '@mui/material';
import StatusText from '@components/common/StatusText';
import { timeText } from './timeText';

// Past the last date a Date can hold there is nothing to count to: it reads "> 999d".
const MAX_DATE = 8.64e15;
const TOO_FAR = { days: 1000, hours: 0, minutes: 0, seconds: 0 };

// date: when it ends, on the page's clock. lastUpdated: pass it only for a date read off the clock at the parse with an
// amount left at the save (date = now + time left), so the save's age comes off it once. A date already anchored on the
// save, or a date of its own, takes no lastUpdated: the age would come off twice.
// A countdown past its end stops counting and reads placeholder, the row's own word, or Ready: never a count-up.
// prefix leads only the running time ("Next in 3d"), so a placeholder reads on its own.
const Timer = forwardRef(({
                            date,
                            lastUpdated,
                            type,
                            staticTime,
                            placeholder,
                            prefix,
                            variant = 'inherit',
                            ...rest
                          }, ref) => {
  const [time, setTime] = useState();
  // Each tick reads the clock against a fixed point (a countdown's end, a count-up's start) rather than stepping 1s:
  // a background tab fires intervals late, and a stepped count fell minutes behind the alerts that read the clock.
  const [anchor, setAnchor] = useState();

  const read = (point) => {
    const clock = new Date().getTime();
    if (type === 'countdown') {
      if (point <= clock) return setTime({ overtime: true });
      return setTime(point > MAX_DATE ? TOO_FAR : { ...getDuration(clock, point) });
    }
    setTime({ ...getDuration(point, clock) });
  };

  useEffect(() => {
    if (date) {
      if (staticTime) {
        if (!isFinite(date)) return;
        let duration = getDuration(new Date().getTime(), date);
        return setTime({ ...duration });
      }
      const clock = new Date().getTime();
      const timePassed = lastUpdated ? clock - lastUpdated : 0;
      const target = date + (timePassed * (type === 'countdown' ? -1 : 1));
      // A count-up shows how far its target sits from now, and grows from there
      const point = type === 'countdown' ? target : clock - Math.abs(clock - target);
      setAnchor(point);
      read(point);
    }
  }, [date, lastUpdated]);

  useInterval(() => {
    if (!time || time.overtime || anchor === undefined) return null;
    read(anchor);
  }, !staticTime ? 1000 : null);

  if (!time) return null;
  return <Typography {...rest} ref={ref} variant={variant} component={'span'}>
    {time.overtime ? placeholder ?? <StatusText status={'ready'}/>
      : <>{prefix}{timeText(time, type === 'countdown')}</>}
  </Typography>;
})


export default Timer;
