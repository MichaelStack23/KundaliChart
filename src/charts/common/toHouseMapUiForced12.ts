import type { HouseNo_xx, RashiNo_xx, Planet_xx } from "../common/types";
import type { NorthChartJson } from "../common";
import { PlanetShortNames_xx } from "../common/types";
import type { ChartPlanetToken, NorthChartHouseMapUI } from "./types";

function pad2(n: number): string {
  const x = Math.floor(n);
  return x < 10 ? `0${x}` : `${x}`;
}

/**
 * Forces ALL 12 houses to exist and converts planet items into UI tokens (ChartPlanetToken).
 * - Missing houses are created with defaults.
 * - Tokens include id/label/deg/isRetrograde and a default color placeholder.
 */
export function toHouseMapUiForced12(args: {
  chartData: NorthChartJson;
  planetColors?: Partial<Record<Planet_xx, string>>;
  degreeFormat?: "floor" | "pad2" | "fixed1";
}): NorthChartHouseMapUI {
  const { chartData, planetColors, degreeFormat = "floor" } = args;

  const natalHouse = chartData.natalHouse;

  const map = {} as NorthChartHouseMapUI;

  // defaults (force 12)
  for (let i = 1; i <= 12; i++) {
    const hn = i as HouseNo_xx;
    // natalHouse is the house where Aries (rashi 1) starts;
    // remaining houses advance in rashi order, wrapping after Pisces.
    const defaultRashi = natalHouse
      ? (((i - natalHouse + 12) % 12) + 1) as RashiNo_xx
      : (hn as unknown as RashiNo_xx);
    map[hn] = {
      houseNo_xx: hn,
      rashiNo_xx: defaultRashi,
      planets: [],
    };
  }

  // overlay actual houses
  for (const h of chartData.houses ?? []) {
    const hn = h.houseNo_xx as HouseNo_xx;

    // keep rashi (fallback to default already present)
    const rashiNo = natalHouse
      ? (((hn - natalHouse + 12) % 12) + 1) as RashiNo_xx
      : (h.rashiNo_xx ?? map[hn].rashiNo_xx) as RashiNo_xx;

    // map planets -> tokens
    const tokens: ChartPlanetToken[] = (h.planets ?? []).map((p, idx) => {
      let deg: string | undefined;
      if (typeof p.degree === "number") {
        if (degreeFormat === "fixed1") deg = p.degree.toFixed(1);
        else if (degreeFormat === "pad2") deg = pad2(p.degree);
        else deg = String(Math.floor(p.degree));
      }

      const label = PlanetShortNames_xx[p.planet];

      return {
        id: `${hn}-${p.planet}-${idx}`,
        planet: p.planet,
        label,
        color: planetColors?.[p.planet] ?? "currentColor",
        deg,
        isRetrograde: p.isRetrograde,
      };
    });

    map[hn] = {
      houseNo_xx: hn,
      rashiNo_xx: rashiNo,
      planets: tokens,
    };
  }

  return map;
}
