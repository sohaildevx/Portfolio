"use client";

import { useEffect, useState } from "react";


const FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  weekday: "long",
});

const formatNow = (): string => {
  const parts: Record<string, string> = {};
  for (const part of FORMATTER.formatToParts(new Date())) {
    parts[part.type] = part.value;
  }

  const time = `${parts.hour}:${parts.minute} ${parts.dayPeriod.toLowerCase()}`;
  return `${time} · ${parts.weekday.toLowerCase()}`;
};


const LiveClock = () => {
  const [now, setNow] = useState("");

  useEffect(() => {
    const tick = () => setNow(formatNow());
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);

  return <>{now}</>;
};

export default LiveClock;
