import { useEffect, useState } from "react";

/*
 * Lagos is on West Africa Time: a fixed UTC+1 with no daylight saving, so
 * the time is plain arithmetic on the UTC clock. This deliberately avoids
 * Intl.DateTimeFormat with a timeZone, whose first use loads time-zone data
 * and blocked the main thread for ~180 ms on a throttled phone.
 */
const WAT_OFFSET_HOURS = 1;
const MINUTE = 60_000;

const pad = (n: number) => String(n).padStart(2, "0");
const formatWat = (now = new Date()) =>
  `${pad((now.getUTCHours() + WAT_OFFSET_HOURS) % 24)}:${pad(now.getUTCMinutes())}`;

/** Live West Africa Time clock, updated exactly on each minute change. */
const LocalTime = () => {
  const [time, setTime] = useState(formatWat);

  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      // Whole-hour offset, so local minutes turn over with UTC minutes
      timer = window.setTimeout(
        () => {
          setTime(formatWat());
          schedule();
        },
        MINUTE - (Date.now() % MINUTE),
      );
    };
    schedule();
    return () => clearTimeout(timer);
  }, []);

  return (
    <span className="tabular-nums">
      NG — {time} <span className="text-accent-color">WAT</span>
    </span>
  );
};

export default LocalTime;
