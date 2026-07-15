// src/charts/north/types.ts
import type { HousePolygon, HouseTextZone, NorthChartHouseMapUI, NorthChartJson, Planet_xx, Point } from "../common/types";

/**
 * Fixed placement zones per polygon slot index (0..11).
 * This NEVER changes because geometry doesn't change.
 *
 * IMPORTANT: This must match your polygon ordering (Poly01..Poly12).
 */
export const HOUSE_TEXT_ZONE_BY_INDEX: HouseTextZone[] = [
  "center", // 0 = House01
  "top",    // 1 = House02
  "left",   // 2 = House03
  "center", // 3 = House04
  "left",   // 4 = House05
  "bottom", // 5 = House06
  "center", // 6 = House07
  "bottom", // 7 = House08
  "right",  // 8 = House09
  "center", // 9 = House10
  "right",  // 10= House11
  "top",    // 11= House12
];


export type NorthChartGeometry = {
  viewBox: string;

  houses: HousePolygon[];
  houseCenters: Point[];
  
  rashiNoPos: Point[];
  
  chartData: NorthChartJson;
  houseMap: NorthChartHouseMapUI; // ✅ forced 12, UI tokens
};

// ------------------------------------------------------------
// Overlay typography + layout constants (north-specific tuning)
// ------------------------------------------------------------
export const BASE_FONT_SIZE = 12;
export const BASE_PADDING = 6;
export const SUP_FONT_SCALE = 0.55;   // baseFont * scale
export const SUP_FONT_MIN = 5;        // px
export const SUP_RAISE_SCALE = 0.60;  // baseFont * scale
export const SUP_X_SHIFT = -0.30;     // em

export const ZONE_STEP_X = 32;
export const ZONE_ROW_GAP = 17;
export const OUTER_TOP_PAD = 14;

export const TOP_ZONE_ROW_CAPS = [5, 3, 2, 1] as const;

export const RIGHT_ZONE_COL_CAPS = [6, 3, 1] as const;
export const RIGHT_ZONE_COL_INSET = [5, 35, 58] as const;
export const RIGHT_ZONE_LINE_GAP = 16;

export const LEFT_ZONE_COL_CAPS = [6, 3, 1] as const;
export const LEFT_ZONE_COL_INSET = [5, 35, 58] as const;
export const LEFT_ZONE_LINE_GAP = 16;

export const CENTER_ZONE_ROW_CAPS = [5, 2, 2] as const;
export const CENTER_ZONE_LINE_GAP = 23;

// Re-export common domain types for convenience at call sites.
export type { Point };


export const DEFAULT_NORTH_PLANET_COLORS: Record<Planet_xx, string> = {
  Sun: "#FF9900",
  Moon: "#6B7279",
  Mars: "#FF5733",
  Mercury: "#1E90FF",
  Jupiter: "#FFD700",
  Venus: "#FF69B4",
  Saturn: "#8B4513",
  Rahu: "#4682B4",
  Ketu: "#32CD32",
};

export const DARK_NORTH_PLANET_COLORS: Record<Planet_xx, string> = {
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

export const DEFAULT_NORTH_HOUSE_NUMBER_COLORS: Record<number, string> = {
  1: "#3f13d2",
  2: "#3f13d2",
  3: "#3f13d2",
  4: "#3f13d2",
  5: "#3f13d2",
  6: "#3f13d2",
  7: "#3f13d2",
  8: "#3f13d2",
  9: "#3f13d2",
  10: "#3f13d2",
  11: "#3f13d2",
  12: "#3f13d2",
};

export const DARK_NORTH_HOUSE_NUMBER_COLORS: Record<number, string> = {
  1: "#5d27d2",
  2: "#5d27d2",
  3: "#5d27d2",
  4: "#5d27d2",
  5: "#5d27d2",
  6: "#5d27d2",
  7: "#5d27d2",
  8: "#5d27d2",
  9: "#5d27d2",
  10: "#5d27d2",
  11: "#5d27d2",
  12: "#5d27d2",
};

export type ChartTheme = "light" | "dark";

