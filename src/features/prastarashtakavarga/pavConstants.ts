import type { RashiNo_xx } from "../../charts/common";
import { RashiShortNames_xx } from "../../charts/common";

// PAV normally uses the 7 visible planets plus Lagna as the 8th contributor.
// If your API uses planetId 8 as Rahu instead, change only this map.
export const PAV_CONTRIBUTOR_NAMES: Record<number, string> = {
  1: "Sun",
  2: "Moon",
  3: "Mars",
  4: "Mercury",
  5: "Jupiter",
  6: "Venus",
  7: "Saturn",
  8: "Lagna",
  9: "Ketu",
};

export const PAV_RASHI_COLUMNS: Array<{ rashiNo: RashiNo_xx; shortName: string }> = [
  { rashiNo: 1, shortName: RashiShortNames_xx[1] },
  { rashiNo: 2, shortName: RashiShortNames_xx[2] },
  { rashiNo: 3, shortName: RashiShortNames_xx[3] },
  { rashiNo: 4, shortName: RashiShortNames_xx[4] },
  { rashiNo: 5, shortName: RashiShortNames_xx[5] },
  { rashiNo: 6, shortName: RashiShortNames_xx[6] },
  { rashiNo: 7, shortName: RashiShortNames_xx[7] },
  { rashiNo: 8, shortName: RashiShortNames_xx[8] },
  { rashiNo: 9, shortName: RashiShortNames_xx[9] },
  { rashiNo: 10, shortName: RashiShortNames_xx[10] },
  { rashiNo: 11, shortName: RashiShortNames_xx[11] },
  { rashiNo: 12, shortName: RashiShortNames_xx[12] },
];

export function pavPlanetName(id: number) {
  return PAV_CONTRIBUTOR_NAMES[id] ?? `Planet ${id}`;
}
