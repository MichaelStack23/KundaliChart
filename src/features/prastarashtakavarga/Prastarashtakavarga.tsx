import React, { useMemo, useState, type ChangeEvent } from "react";
import { DEFAULT_RASHI_NUMBER_COLORS } from "../../charts/common";
import {
  NorthIndianChart,
  type ChartOutputMode,
} from "../../charts/north/NorthIndianChart";
import { NorthIndianChartImage } from "../../charts/north/NorthIndianChartImage";
import { DEFAULT_NORTH_PLANET_COLORS } from "../../charts/north/types";
import { createPavTableViewModel } from "./pavCalculations";
import { pavPlanetName } from "./pavConstants";
import { PavTable } from "./PavTable";
import type { PavData } from "./pavTypes";
import "./Prastarashtakavarga.css";

type PrastarashtakavargaProps = {
  data: PavData;
  chartSize?: number;
  showRashiNumbers?: boolean;
  initialTableIndex?: number;
  chartOutputMode?: ChartOutputMode;
  imageScale?: number;
};

export function Prastarashtakavarga({
  data,
  chartSize = 430,
  showRashiNumbers = true,
  initialTableIndex = 0,
  chartOutputMode = "svg",
  imageScale = 2,
}: PrastarashtakavargaProps) {
  const [selectedTableIndex, setSelectedTableIndex] = useState(initialTableIndex);
  const selectedTable = data.tables[selectedTableIndex] ?? data.tables[0];

  const viewModel = useMemo(
    () => createPavTableViewModel(selectedTable),
    [selectedTable],
  );

  const commonChartProps = {
    size: chartSize,
    mode: "number" as const,
    chartData: viewModel.chartData,
    showRashiNumbers,
    planetColors: DEFAULT_NORTH_PLANET_COLORS,
    rashiNumberColors: DEFAULT_RASHI_NUMBER_COLORS,
  };

  return (
    <section className="pavPanel">
      <div className="pavControls">
        <label>
          PAV master planet
          <select
            value={selectedTableIndex}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              setSelectedTableIndex(Number(event.target.value))
            }
          >
            {data.tables.map((table, index) => (
              <option key={`${table.masterPlanetId}-${index}`} value={index}>
                {pavPlanetName(table.masterPlanetId)}
              </option>
            ))}
          </select>
        </label>

        <span className="pavOutputBadge">
          Chart output: {chartOutputMode === "image" ? `PNG image (${imageScale}x)` : "SVG"}
        </span>
      </div>

      <PavTable viewModel={viewModel} />

      <div className="pavChartWrap northChartReportBlock">
        {chartOutputMode === "image" ? (
          <NorthIndianChartImage
            {...commonChartProps}
            imageScale={imageScale}
            alt={`${viewModel.title} number chart`}
          />
        ) : (
          <NorthIndianChart {...commonChartProps} />
        )}
      </div>
    </section>
  );
}
