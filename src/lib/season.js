export const SEASON_ORDER = ["spring", "summer", "autumn", "winter"];

export const SEASONS = {
  spring: {
    id: "spring",
    name: "Spring",
    particleLabel: "Sakura petals",
    accentColor: "#f9a8d4",
  },
  summer: {
    id: "summer",
    name: "Summer",
    particleLabel: "Dusk fireflies",
    accentColor: "#fde68a",
  },
  autumn: {
    id: "autumn",
    name: "Autumn",
    particleLabel: "Maple leaves",
    accentColor: "#fb923c",
  },
  winter: {
    id: "winter",
    name: "Winter",
    particleLabel: "Night snowfall",
    accentColor: "#e0e7ff",
  },
};

export function getSeasonForDate(date = new Date()) {
  const month = date.getMonth();
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  if (month >= 8 && month <= 10) return "autumn";
  return "winter";
}

export function getNextSeason(currentId) {
  const idx = SEASON_ORDER.indexOf(currentId);
  if (idx === -1) return "spring";
  return SEASON_ORDER[(idx + 1) % SEASON_ORDER.length];
}
