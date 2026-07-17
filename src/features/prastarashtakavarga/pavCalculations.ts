import type { HouseNo_xx, NorthNumberChartJson, RashiNo_xx } from "../../charts/common";
import { HOUSES_xx, RASHIS_xx } from "../../charts/common";
import { pavPlanetName } from "./pavConstants";
import type { PavContributor, PavTableData, PavTableViewModel } from "./pavTypes";

function toSafeNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function rashiNoForHouseFromNatalHouse(houseNo: HouseNo_xx, natalHouse: HouseNo_xx): RashiNo_xx {
  return (((houseNo - natalHouse + 12) % 12) + 1) as RashiNo_xx;
}

export function valueForRashi(contributor: PavContributor, rashiNo: RashiNo_xx) {
  return toSafeNumber(contributor.rashi[rashiNo - 1]);
}

export function calculatePavRowTotal(contributor: PavContributor) {
  return RASHIS_xx.reduce((total, rashiNo) => total + valueForRashi(contributor, rashiNo), 0);
}

export function calculatePavColumnTotals(table: PavTableData): Record<RashiNo_xx, number> {
  return RASHIS_xx.reduce((acc, rashiNo) => {
    acc[rashiNo] = table.contributors.reduce(
      (total, contributor) => total + valueForRashi(contributor, rashiNo),
      0,
    );
    return acc;
  }, {} as Record<RashiNo_xx, number>);
}

export function buildPavNumberChartData(table: PavTableData): NorthNumberChartJson {
  const columnTotals = calculatePavColumnTotals(table);

  return {
    houses: HOUSES_xx.map((houseNo) => {
      const rashiNo = rashiNoForHouseFromNatalHouse(houseNo, table.natalHouse);
      return {
        houseNo_xx: houseNo,
        rashiNo_xx: rashiNo,
        value: columnTotals[rashiNo],
      };
    }),
  };
}

export function createPavTableViewModel(table: PavTableData): PavTableViewModel {
  const columnTotals = calculatePavColumnTotals(table);
  const rows = table.contributors.map((contributor) => ({
    planetId: contributor.planetId,
    planetName: pavPlanetName(contributor.planetId),
    values: RASHIS_xx.map((rashiNo) => valueForRashi(contributor, rashiNo)),
    rowTotal: calculatePavRowTotal(contributor),
  }));
  const masterPlanetName = pavPlanetName(table.masterPlanetId);
  const grandTotal = RASHIS_xx.reduce((total, rashiNo) => total + columnTotals[rashiNo], 0);

  return {
    title: `${masterPlanetName} Prastarashtakavarga`,
    masterPlanetId: table.masterPlanetId,
    masterPlanetName,
    natalHouse: table.natalHouse,
    rows,
    columnTotals,
    grandTotal,
    chartData: buildPavNumberChartData(table),
  };
}
