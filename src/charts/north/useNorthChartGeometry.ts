import { useMemo } from "react";
import type { NorthChartJson } from "../common";
import { NORTH_HOUSEPOLYGONS, NORTH_HOUSEPOLY_CENTERS, NORTH_RASHI_NO_POS } from "./northChartStaticGeometry";
import type { HousePolygon, Planet_xx } from "../common/types";
import { toHouseMapUiForced12 } from "../common/toHouseMapUiForced12";
import { NorthChartGeometry } from "./types";

function pointsBBox(polys: HousePolygon[]) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;

  for (const poly of polys) {
    for (const p of poly.points) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
  }

  return { minX, minY, maxX, maxY };
}

export function useNorthChartGeometry(args: {
  padding?: number;
  chartData: NorthChartJson;
  planetColors?: Partial<Record<Planet_xx, string>>;
}): NorthChartGeometry {
  const { padding = 10, chartData, planetColors } = args;

  return useMemo(() => {
    const houses = NORTH_HOUSEPOLYGONS;
    const houseCenters = NORTH_HOUSEPOLY_CENTERS;
    const rashiNoPos = NORTH_RASHI_NO_POS;

    const bb = pointsBBox(houses);
    const minX = bb.minX - padding;
    const minY = bb.minY - padding;
    const w = bb.maxX - bb.minX + padding * 2;
    const h = bb.maxY - bb.minY + padding * 2;
    const viewBox = `${minX} ${minY} ${w} ${h}`;

    // ✅ NEW: UI-ready, forced-12 map
    const houseMap = toHouseMapUiForced12({
      chartData,
      planetColors,
      degreeFormat: "floor",
    });

    return {
      houses,
      rashiNoPos,
      houseCenters,
      viewBox,

      chartData,
      houseMap, // now houseMap is UI-ready (tokens)
    };
  }, [padding, chartData, planetColors]);
}
