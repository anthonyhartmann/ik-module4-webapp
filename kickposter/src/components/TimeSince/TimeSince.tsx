import React from "react";
import "./TimeSince.css";

type Props = {
  date: Date;
};

const relativeTime = (date: Date): string => {
  const seconds = (date.getTime() - Date.now()) / 1000;
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
    ["second", 1],
  ];
  const [unit, secondsPerUnit] =
    units.find(([, length]) => Math.abs(seconds) >= length) ??
    units[units.length - 1];
  const value = Math.round(seconds / secondsPerUnit);
  return new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(
    value,
    unit
  );
};

const TimeSince: React.FC<Props> = ({ date }) => {
  if (Number.isNaN(date.getTime())) {
    return <time className="TimeSince">Unknown time</time>;
  }

  return (
    <time className="TimeSince" dateTime={date.toISOString()}>
      {relativeTime(date)}
    </time>
  );
};

export default TimeSince;
