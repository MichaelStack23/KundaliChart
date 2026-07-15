import type { HouseNo_xx, NorthChartJson, Planet_xx, RashiNo_xx } from "../charts/common";
import { PLANETS_xx } from "../charts/common";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deg(rnd: () => number) {
  // 0..359.9 (1 decimal)
  return Math.round(rnd() * 3599) / 10;
}

/**
 * Creates ONE NorthChartJson where `planetsPerHouse` planets are put into `targetHouseNo`.
 * All 12 houses exist. Rashi numbers are 1..12 by default.
 */
export function generateNorthChartJson(args: {
  planetsPerHouse: number;
  targetHouseNo: HouseNo_xx;
  seed?: number;
}): NorthChartJson {
  const { planetsPerHouse, targetHouseNo, seed = 1 } = args;

  const rnd = mulberry32(seed * 100 + targetHouseNo * 17 + planetsPerHouse * 29);

  // build 12 houses with default rashi sequence 1..12
  const houses: NorthChartJson["houses"] = Array.from({ length: 12 }, (_, i) => {
    const houseNo = (i + 1) as HouseNo_xx;
    const rashiNo = (i + 1) as RashiNo_xx;

    return { houseNo_xx: houseNo, rashiNo_xx: rashiNo, planets: [] };
  });

  // pick N planets (max 9)
  const count = Math.max(0, Math.min(planetsPerHouse, PLANETS_xx.length));
  const picked = PLANETS_xx.slice(0, count);

  // inject into target house
  const idx = targetHouseNo - 1;
  houses[idx].planets = picked.map((planet, k) => ({
    planet: planet as Planet_xx,
    degree: deg(rnd),
    isRetrograde: rnd() > 0.85,
  }));

  return { houses };
}
