import type { HouseNo_xx, NorthNumberChartJson, RashiNo_xx } from "../../charts/common";

export type PavContributorId = number;
export type PavMasterPlanetId = number;

export type PavContributor = {
  planetId: PavContributorId;
  /** Values are ordered by rashi: index 0 = Rashi 1, index 11 = Rashi 12. */
  rashi: number[];
};

export type PavTableData = {
  masterPlanetId: PavMasterPlanetId;
  /** House number where Rashi 1/Aries starts. */
  natalHouse: HouseNo_xx;
  contributors: PavContributor[];
};

export type PavData = {
  chartType: "northIndian";
  tables: PavTableData[];
};

export type PavRowViewModel = {
  planetId: PavContributorId;
  planetName: string;
  values: number[];
  rowTotal: number;
};

export type PavTableViewModel = {
  title: string;
  masterPlanetId: PavMasterPlanetId;
  masterPlanetName: string;
  natalHouse: HouseNo_xx;
  rows: PavRowViewModel[];
  columnTotals: Record<RashiNo_xx, number>;
  grandTotal: number;
  chartData: NorthNumberChartJson;
};
