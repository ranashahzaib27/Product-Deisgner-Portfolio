"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site";

/** " \u00b7 Lahore 4:12 PM", filled in after mount so server and client agree. */
export function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZone: site.timeZone });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const t = setInterval(tick, 30000);
    return () => clearInterval(t);
  }, []);
  const city = site.location.split(",")[0];
  return (
    <span>
      {" \u00b7 "}
      {city}
      {time && <span className="tabular-nums"> {time}</span>}
    </span>
  );
}
