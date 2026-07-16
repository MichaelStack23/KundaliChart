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
  /** House number where Aries (rashi 1) starts; remaining houses advance in rashi order. */
  natalHouse?: HouseNo_xx;
  houses: HouseData[];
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


// /**
//  * Data you provide from outside (JSON / DB).
//  * Example:
//  * { planet: "Sun", houseNo: 1, degree: 123.45 }
//  */
// export type PlanetPlacementItem = {
//   planet: Planet_xx;
//   houseNo_xx: HouseNo_xx;
//   degree?: Degree;
//   isRetrograde?: boolean;
//   label?: string;
// };

// export type PlanetPlacementsByPlanet = Partial<Record<Planet_xx, PlanetPlacementItem>>;



export const DEFAULT_PLANET_COLORS: Record<Planet_xx, string> = {
  Sun: "#ff9900",
  Moon: "#6B7279",
  Mars: "#FF5733",
  Mercury: "#1E90FF",
  Jupiter: "#FFD700",
  Venus: "#FF69B4",
  Saturn: "#8B4513",
  Rahu: "#4682B4",
  Ketu: "#32CD32",
};

// ------------------------------------------- //
// Number mode data types
// Labels live in a separate metadata JSON; these IDs make the calculation data portable.
// ------------------------------------------- //
export type NumberModeContributor = {
  planetId: number;
  /** Twelve 0/1 values, ordered from Rashi ID 1 through 12. */
  rashi: number[];
};

export type NumberModeTable = {
  masterPlanetId: number;
  /** House number where Aries (rashi 1) starts; remaining houses advance in rashi order. */
  natalHouse: HouseNo_xx;
  contributors: NumberModeContributor[];
};

export type NumberModeJson = {
  /** Chart layout this number-mode dataset belongs to. */
  chartType: "northIndian";
  tables: NumberModeTable[];
};

export type NumberModeLabelsJson = {
  planets: Array<{ id: number; name: string }>;
  rashis: Array<{ id: number; shortName: string; name: string }>;
};

export const DARK_PLANET_COLORS: Record<Planet_xx, string> = {
  Sun: "#FFA726",
  Moon: "#9E9E9E",
  Mars: "#FF7043",
  Mercury: "#42A5F5",
  Jupiter: "#FFEE58",
  Venus: "#F06292",
  Saturn: "#A1887F",
  Rahu: "#64B5F6",
  Ketu: "#81C784",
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

export const DARK_RASHI_NUMBER_COLORS: Record<RashiNo_xx, string> = {
  1: "#ff5252",
  2: "#ff5252",
  3: "#ff5252",
  4: "#ff5252",
  5: "#ff5252",
  6: "#ff5252",
  7: "#ff5252",
  8: "#ff5252",
  9: "#ff5252",
  10: "#ff5252",
  11: "#ff5252",
  12: "#ff5252",
};
