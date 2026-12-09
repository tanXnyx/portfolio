"use client";

import { createContext, useContext, useState, useSyncExternalStore } from "react";
import { MotionConfig } from "motion/react";
import ClickSpark from "@/components/ui/ClickSpark/ClickSpark";
import { SEASONS, getNextSeason, getSeasonForDate } from "@/lib/season";

const SeasonContext = createContext({
  season: "autumn",
  seasonMeta: SEASONS.autumn,
  cycleSeason: () => {},
});

function subscribeEmpty() {
  return () => {};
}

export function useSeason() {
  return useContext(SeasonContext);
}

export default function MotionShell({ children }) {
  const detectedSeason = useSyncExternalStore(
    subscribeEmpty,
    () => getSeasonForDate(),
    () => "autumn"
  );
  const [overrideSeason, setOverrideSeason] = useState(null);
  const season = overrideSeason ?? detectedSeason;
  const seasonMeta = SEASONS[season] || SEASONS.autumn;

  function cycleSeason() {
    setOverrideSeason((prev) => getNextSeason(prev ?? detectedSeason));
  }

  return (
    <SeasonContext.Provider value={{ season, seasonMeta, cycleSeason }}>
      <MotionConfig reducedMotion="user">
        <ClickSpark
          sparkColor={["#fbbf24", seasonMeta.accentColor, "#86efac", "#c4b5fd"]}
          shape="star"
          sparkSize={12}
          sparkRadius={26}
          sparkCount={7}
          duration={450}
        >
          {children}
        </ClickSpark>
      </MotionConfig>
    </SeasonContext.Provider>
  );
}
