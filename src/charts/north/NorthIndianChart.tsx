import React, { useMemo } from "react";
import { NorthChartJson, Planet_xx, RashiNo_xx } from "../common";
import { DEFAULT_NORTH_PLANET_COLORS } from "./types";
import { useNorthChartGeometry } from "./useNorthChartGeometry";
import { NorthChartFrame } from "./NorthChartFrame";
import { NorthChartOverlay } from "./NorthChartOverlay";

export type NorthIndianChartProps = {
  size?: number;
  chartData: NorthChartJson;

  // layout
  showRashiNumbers?: boolean;
  showFullPlanetNames?: boolean;

  // styles
  borderColor?: string;
  fill?: string;
  planetColors?: Partial<Record<Planet_xx, string>>;
  rashiNumberColors?: Partial<Record<RashiNo_xx, string>>;
};

export function NorthIndianChart({
  size = 460,
  chartData,
  showRashiNumbers = true,
  showFullPlanetNames = false,
  borderColor = "#e37b2d",
  fill = "url(#northGrad)",
  planetColors,
  rashiNumberColors
}: NorthIndianChartProps) {
  const planetColorsMap = { ...DEFAULT_NORTH_PLANET_COLORS, ...(planetColors ?? {}) };
  const geom = useNorthChartGeometry({ padding: 10, chartData, ...planetColorsMap });

  return (
    <>

      <svg width={size} height={size} viewBox={geom.viewBox} role="img" aria-label="North Indian Rashi chart">
        <defs>
          <linearGradient id="northGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#fff3e8" />
          </linearGradient>
        </defs>

        <NorthChartFrame geom={geom} stroke={borderColor} strokeWidth={1} fill={fill} />

        <NorthChartOverlay
          geom={geom}
          showRashiNumbers={showRashiNumbers}
          showFullPlanetNames={showFullPlanetNames}
          rashiNumberColors={rashiNumberColors}
        />
      </svg>
      {/* <pre style={{
        backgroundColor: '#f4f4f4',
        padding: '10px',
        borderRadius: '5px',
        overflowX: 'auto',
        fontSize: '14px'
      }}>
        {JSON.stringify(geom, null, 2)}
      </pre> */}
    </>
  );
}
