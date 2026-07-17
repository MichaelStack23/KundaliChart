// src/charts/common/types.ts

export type Point = { x: number; y: number };
export type HouseTextZone = "center" | "left" | "right" | "top" | "bottom";
export type HousePolygon = {
  id: HouseNo_xx;
  points: Point[];
};

export type HouseNo_xx = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export const HOUSES_xx: HouseNo_xx[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export type RashiNo_xx = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export const RASHIS_xx: RashiNo_xx[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export type Planet_xx = "Sun" | "Moon" | "Mars" | "Mercury" | "Jupiter" | "Venus" | "Saturn" | "Rahu" | "Ketu";
export const PLANETS_xx: Planet_xx[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];

export type Degree = number; // 0..359.999 (validate where you ingest data)

// Using Record ensures all 12 numbers are accounted for
export const RashiFullNames_xx: Record<RashiNo_xx, string> = {
  1: "Aries",
  2: "Taurus",
  3: "Gemini",
  4: "Cancer",
  5: "Leo",
  6: "Virgo",
  7: "Libra",
  8: "Scorpio",
  9: "Sagittarius",
  10: "Capricorn",
  11: "Aquarius",
  12: "Pisces"
};

export const RashiShortNames_xx: Record<RashiNo_xx, string> = {
  1: "Ari",
  2: "Tau",
  3: "Gem",
  4: "Can",
  5: "Leo",
  6: "Vir",
  7: "Lib",
  8: "Sco",
  9: "Sag",
  10: "Cap",
  11: "Aqu",
  12: "Pis"
};

// Display Names (Replace these values for other languages)
export const PlanetFullNames_xx: Record<Planet_xx, string> = {
  Sun: "Sun",
  Moon: "Moon",
  Mars: "Mars",
  Mercury: "Mercury",
  Jupiter: "Jupiter",
  Venus: "Venus",
  Saturn: "Saturn",
  Rahu: "Rahu",
  Ketu: "Ketu"
};

export const PlanetShortNames_xx: Record<Planet_xx, string> = {
  Sun: "Su",
  Moon: "Mo",
  Mars: "Ma",
  Mercury: "Me",
  Jupiter: "Ju",
  Venus: "Ve",
  Saturn: "Sa",
  Rahu: "Ra",
  Ketu: "Ke"
};

export type PlanetId_xx = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export const PlanetById_xx: Record<PlanetId_xx, Planet_xx> = {
  1: "Sun",
  2: "Moon",
  3: "Mars",
  4: "Mercury",
  5: "Jupiter",
  6: "Venus",
  7: "Saturn",
  8: "Rahu",
  9: "Ketu"
};

// JSON data
export type HousePlanet = {
  planet: Planet_xx;
  degree?: number;
  isRetrograde?: boolean;
};

export type HouseData = {
  houseNo_xx: HouseNo_xx;
  rashiNo_xx: RashiNo_xx;
  planets: HousePlanet[];
};

export type NorthChartJson = {
  houses: HouseData[];
};

// Prepared numeric chart data. This is intentionally NOT raw PAV data.
export type NumberHouseData = {
  houseNo_xx: HouseNo_xx;
  rashiNo_xx: RashiNo_xx;
  value: number;
};

export type NorthNumberChartJson = {
  houses: NumberHouseData[];
};

//-------------------------------------------//
// UI-data modifed from JSON
// replica of JSON.HousePlanet
export type ChartPlanetToken = {
  id: string;
  planet: Planet_xx;
  label: string;     // e.g. "Su"
  color: string;     // resolved later from planetColors map
  deg?: string;      // e.g. "02" or "221"
  isRetrograde?: boolean;
};

// replica of JSON.HouseData
export type NorthChartHouseUI = {
  houseNo_xx: HouseNo_xx;
  rashiNo_xx: RashiNo_xx;
  planets: ChartPlanetToken[];
};

// replica of JSON.NorthChartJson for UI
export type NorthChartHouseMapUI = Record<HouseNo_xx, NorthChartHouseUI>;
//-------------------------------------------//

export const DEFAULT_PLANET_COLORS: Record<Planet_xx, string> = {
  Sun: "#2f6bff",
  Moon: "#2f6bff",
  Mars: "#2f6bff",
  Mercury: "#2f6bff",
  Jupiter: "#2f6bff",
  Venus: "#2f6bff",
  Saturn: "#2f6bff",
  Rahu: "#2f6bff",
  Ketu: "#2f6bff",
};

export const DEFAULT_RASHI_NUMBER_COLORS: Record<RashiNo_xx, string> = {
  1: "#ff001e",
  2: "#ff001e",
  3: "#ff001e",
  4: "#ff001e",
  5: "#ff001e",
  6: "#ff001e",
  7: "#ff001e",
  8: "#ff001e",
  9: "#ff001e",
  10: "#ff001e",
  11: "#ff001e",
  12: "#ff001e",
};
