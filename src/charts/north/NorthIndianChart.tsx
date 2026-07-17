import React, { forwardRef, useId } from "react";
import type {
  HouseNo_xx,
  NorthChartJson,
  NorthNumberChartJson,
  Planet_xx,
  RashiNo_xx,
} from "../common";
import { DEFAULT_NORTH_PLANET_COLORS } from "./types";
import { useNorthChartGeometry } from "./useNorthChartGeometry";
import { NorthChartFrame } from "./NorthChartFrame";
import { NorthChartOverlay } from "./NorthChartOverlay";

export type ChartMode = "rashi" | "number";
export type ChartOutputMode = "svg" | "image";

export type NorthIndianChartBaseProps = {
  size?: number;

  // layout
  showRashiNumbers?: boolean;
  showFullPlanetNames?: boolean;

  // styles
  borderColor?: string;
  /** A direct SVG fill value. When omitted, the chart uses its own unique gradient. */
  fill?: string;
  planetColors?: Partial<Record<Planet_xx, string>>;
  rashiNumberColors?: Partial<Record<RashiNo_xx, string>>;
};

export type NorthIndianChartProps = NorthIndianChartBaseProps &
  (
    | {
        mode?: "rashi";
        chartData: NorthChartJson;
      }
    | {
        mode: "number";
        chartData: NorthNumberChartJson;
      }
  );

function toRenderableChartData(chartData: NorthNumberChartJson): NorthChartJson {
  return {
    houses: chartData.houses.map((house) => ({
      houseNo_xx: house.houseNo_xx,
      rashiNo_xx: house.rashiNo_xx,
      planets: [],
    })),
  };
}

function toNumberValuesByHouse(
  chartData: NorthNumberChartJson,
): Partial<Record<HouseNo_xx, number>> {
  return chartData.houses.reduce<Partial<Record<HouseNo_xx, number>>>((acc, house) => {
    acc[house.houseNo_xx] = house.value;
    return acc;
  }, {});
}

/**
 * Base SVG renderer used by both the live UI and image-export wrapper.
 * The ref intentionally points to the root SVG element.
 */
export const NorthIndianChart = forwardRef<SVGSVGElement, NorthIndianChartProps>(
  function NorthIndianChart(props, ref) {
    const {
      size = 460,
      mode = "rashi",
      showRashiNumbers = true,
      showFullPlanetNames = false,
      borderColor = "#e37b2d",
      fill,
      planetColors,
      rashiNumberColors,
    } = props;

    const rawGradientId = useId();
    const gradientId = `north-gradient-${rawGradientId.replace(/:/g, "")}`;
    const resolvedFill = fill ?? `url(#${gradientId})`;

    const planetColorsMap = {
      ...DEFAULT_NORTH_PLANET_COLORS,
      ...(planetColors ?? {}),
    };
    const isNumberMode = props.mode === "number";
    const chartDataForGeometry = isNumberMode
      ? toRenderableChartData(props.chartData)
      : props.chartData;
    const numberValuesByHouse = isNumberMode
      ? toNumberValuesByHouse(props.chartData)
      : undefined;

    const geom = useNorthChartGeometry({
      padding: 10,
      chartData: chartDataForGeometry,
      planetColors: planetColorsMap,
    });

    return (
      <>
      {/* {JSON.stringify(geom)} */}
      <svg
        ref={ref}
        width={size}
        height={size}
        viewBox={geom.viewBox}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={mode === "number" ? "North Indian number chart" : "North Indian rashi chart"}
        style={{ display: "block", maxWidth: "100%", height: "auto" }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#fff3e8" />
          </linearGradient>
        </defs>

        <NorthChartFrame
          geom={geom}
          stroke={borderColor}
          strokeWidth={1}
          fill={resolvedFill}
        />

        <NorthChartOverlay
          geom={geom}
          mode={mode}
          numberValuesByHouse={numberValuesByHouse}
          showRashiNumbers={showRashiNumbers}
          showFullPlanetNames={showFullPlanetNames}
          rashiNumberColors={rashiNumberColors}
        />
      </svg>
      </>
    );
  },
);
