import React from "react";
import { NorthChartJson, Planet_xx, RashiNo_xx, NumberModeJson } from "../common";
import { DEFAULT_NORTH_PLANET_COLORS, DEFAULT_NORTH_HOUSE_NUMBER_COLORS } from "./types";
import { useNorthChartGeometry } from "./useNorthChartGeometry";
import { NorthChartFrame } from "./NorthChartFrame";
import { NorthChartOverlay } from "./NorthChartOverlay";

export type ChartMode = "rashi" | "number";

export type NorthIndianChartProps = {
  size?: number;
  chartData: NorthChartJson;
  numberModeData?: NumberModeJson;
  numberModeTableIndex?: number;

  // layout
  mode?: ChartMode;
  showRashiNumbers?: boolean;
  showFullPlanetNames?: boolean;

  // styles
  borderColor?: string;
  fill?: string;
  planetColors?: Partial<Record<Planet_xx, string>>;
  rashiNumberColors?: Partial<Record<RashiNo_xx, string>>;

  // theme
  theme?: "light" | "dark";
  interactive?: boolean;
  zoomEnabled?: boolean;
  panEnabled?: boolean;
};

export function NorthIndianChart({
  size = 460,
  chartData,
  numberModeData,
  numberModeTableIndex = 0,
  mode = "rashi",
  showRashiNumbers = true,
  showFullPlanetNames = false,
  borderColor = "#e37b2d",
  fill = "url(#northGrad)",
  planetColors,
  rashiNumberColors,
  theme = "light",
  interactive = false,
  zoomEnabled = false,
  panEnabled = false
}: NorthIndianChartProps) {
  const isDark = theme === "dark";

  const planetColorsMap = { ...DEFAULT_NORTH_PLANET_COLORS, ...(planetColors ?? {}) };
  const rashiNumberColorsMap = isDark
    ? { ...DEFAULT_NORTH_HOUSE_NUMBER_COLORS, ...(rashiNumberColors ?? {}) }
    : { ...DEFAULT_NORTH_HOUSE_NUMBER_COLORS, ...(rashiNumberColors ?? {}) };

  const geom = useNorthChartGeometry({ padding: 10, chartData, ...planetColorsMap });

  return (
    <>
      <svg
        width={size}
        height={size}
        viewBox={geom.viewBox}
        role="img"
        aria-label="North Indian Rashi chart"
        className={`north-chart ${theme} ${interactive ? "interactive" : ""}`}
        style={zoomEnabled ? { cursor: "move" } : undefined}
      >
        <defs>
          <linearGradient id="northGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? "#2d2d2d" : "#ffffff"} />
            <stop offset="100%" stopColor={isDark ? "#1a1a1a" : "#fff3e8"} />
          </linearGradient>
          <linearGradient id="northGradDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2d2d2d" />
            <stop offset="100%" stopColor="#1a1a1a" />
          </linearGradient>
        </defs>

        <NorthChartFrame geom={geom} stroke={borderColor} strokeWidth={1} fill={fill} />

        <NorthChartOverlay
          geom={geom}
          mode={mode}
          numberModeData={numberModeData}
          numberModeTableIndex={numberModeTableIndex}
          showRashiNumbers={showRashiNumbers}
          showFullPlanetNames={showFullPlanetNames}
          rashiNumberColors={rashiNumberColorsMap}
          theme={theme}
          interactive={interactive}
          zoomEnabled={zoomEnabled}
          panEnabled={panEnabled}
        />
      </svg>
    </>
  );
}
