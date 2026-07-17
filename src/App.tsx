import { useMemo, useState, type ChangeEvent } from "react";
import "./App.css";
import {
  DEFAULT_PLANET_COLORS,
  DEFAULT_RASHI_NUMBER_COLORS,
  type HouseNo_xx,
} from "./charts/common";
import { generateNorthChartJson } from "./data/generatorSampleData";
import pavSampleDataJson from "./data/pavSampleData.json";
import {
  NorthIndianChart,
  type ChartOutputMode,
} from "./charts/north/NorthIndianChart";
import { NorthIndianChartImage } from "./charts/north/NorthIndianChartImage";
import {
  createPavTableViewModel,
  Prastarashtakavarga,
  type PavData,
} from "./features/prastarashtakavarga";
import {
  KundliChartReport,
  type KundliReportChartItem,
} from "./features/reporting";

const HOUSE_LIST: HouseNo_xx[] = [1, 4, 7, 10, 2, 12, 6, 8, 3, 5, 9, 11];
const pavSampleData = pavSampleDataJson as PavData;

type DemoMode =
  | "pav-svg"
  | "pav-image"
  | "rashi-svg"
  | "rashi-image"
  | "report-pdf";

function isPavDemo(mode: DemoMode) {
  return mode.startsWith("pav-");
}

function outputModeForDemo(mode: DemoMode): ChartOutputMode {
  return mode.endsWith("-image") || mode === "report-pdf" ? "image" : "svg";
}

export default function App() {
  const [demoMode, setDemoMode] = useState<DemoMode>("pav-svg");
  const [size, setSize] = useState(430);
  const [showRashiNumbers, setShowRashiNumbers] = useState(true);
  const [imageScale, setImageScale] = useState<2 | 3>(2);

  // ONE knob for old/debug rashi charts
  const [planetsPerHouse, setPlanetsPerHouse] = useState(9);

  // Old renderer demo: 12 different NorthChartJson objects.
  const chartsByHouse = useMemo(() => {
    return HOUSE_LIST.map((houseNo, idx) =>
      generateNorthChartJson({
        planetsPerHouse,
        targetHouseNo: houseNo,
        seed: 10 + idx,
      }),
    );
  }, [planetsPerHouse]);

  const pavReportViewModels = useMemo(
    () => pavSampleData.tables.slice(0, 2).map(createPavTableViewModel),
    [],
  );

  const reportCharts = useMemo<KundliReportChartItem[]>(() => {
    const rashiCharts: KundliReportChartItem[] = [
      {
        id: "rashi-lagna",
        title: "Lagna Rashi Chart",
        subtitle: "Original polygon renderer with planets and rashi numbers",
        mode: "rashi",
        chartData: chartsByHouse[0],
      },
      {
        id: "rashi-moon",
        title: "Moon Reference Chart",
        subtitle: "Second rashi-mode chart on the same A4 page",
        mode: "rashi",
        chartData: chartsByHouse[1],
      },
    ];

    const numberCharts: KundliReportChartItem[] = pavReportViewModels.map(
      (viewModel, index) => ({
        id: `pav-${viewModel.masterPlanetId}-${index}`,
        title: viewModel.title,
        subtitle:
          index === 0
            ? "Prepared PAV totals passed to number mode"
            : "Second number-mode chart on the same A4 page",
        mode: "number",
        chartData: viewModel.chartData,
      }),
    );

    return [...rashiCharts, ...numberCharts];
  }, [chartsByHouse, pavReportViewModels]);

  const isPav = isPavDemo(demoMode);
  const isReport = demoMode === "report-pdf";
  const chartOutputMode = outputModeForDemo(demoMode);
  const isImageOutput = chartOutputMode === "image";

  return (
    <div className="page">
      <h1>North Indian Chart</h1>

      <div className="controls">
        <label>
          Demo
          <select
            value={demoMode}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              setDemoMode(event.target.value as DemoMode)
            }
          >
            <option value="pav-svg">PAV table + number chart — SVG</option>
            <option value="pav-image">PAV table + number chart — PNG image</option>
            <option value="rashi-svg">Original rashi chart debug grid — SVG</option>
            <option value="rashi-image">Original rashi chart debug grid — PNG image</option>
            <option value="report-pdf">A4 PDF report — mixed rashi + number charts</option>
          </select>
        </label>

        {!isReport && (
          <label>
            Size: {size}px
            <input
              type="range"
              min={220}
              max={520}
              value={size}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                setSize(Number(event.target.value))
              }
            />
          </label>
        )}

        {!isPav && (
          <label>
            Planets/House: {planetsPerHouse}
            <input
              type="range"
              min={1}
              max={9}
              value={planetsPerHouse}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                setPlanetsPerHouse(Number(event.target.value))
              }
            />
          </label>
        )}

        {isImageOutput && (
          <label>
            PNG scale
            <select
              value={imageScale}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                setImageScale(Number(event.target.value) as 2 | 3)
              }
            >
              <option value={2}>2x — normal report</option>
              <option value={3}>3x — high-resolution print</option>
            </select>
          </label>
        )}

        <label className="checkbox">
          <input
            type="checkbox"
            checked={showRashiNumbers}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              setShowRashiNumbers(event.target.checked)
            }
          />
          Show rashi numbers
        </label>
      </div>

      {isImageOutput && !isReport && (
        <div className="imageModeNotice">
          This preview is a real PNG <code>&lt;img&gt;</code> generated from the same SVG chart.
          Right-click it to test image actions. Report CSS prevents chart page splitting.
        </div>
      )}

      {isReport ? (
        <KundliChartReport
          charts={reportCharts}
          reportTitle="Kundli Multi-Chart Report"
          reportSubtitle="Two rashi-mode charts and two PAV number-mode charts on one A4 page"
          filename="kundli-mixed-chart-report.pdf"
          chartSize={300}
          imageScale={imageScale}
          html2CanvasScale={2}
          showRashiNumbers={showRashiNumbers}
        />
      ) : isPav ? (
        <Prastarashtakavarga
          data={pavSampleData}
          chartSize={size}
          showRashiNumbers={showRashiNumbers}
          chartOutputMode={chartOutputMode}
          imageScale={imageScale}
        />
      ) : (
        <>
          <div
            className="rashiDebugGrid"
            style={{
              gridTemplateColumns: `repeat(4, minmax(${size + 20}px, 5fr))`,
            }}
          >
            {HOUSE_LIST.map((houseNo, idx) => {
              const commonChartProps = {
                size,
                chartData: chartsByHouse[idx],
                showRashiNumbers,
                planetColors: DEFAULT_PLANET_COLORS,
                rashiNumberColors: DEFAULT_RASHI_NUMBER_COLORS,
              };

              return (
                <div
                  key={houseNo}
                  className="rashiDebugCard northChartReportBlock"
                  style={{ width: size + 20 }}
                >
                  <div className="rashiDebugTitle">
                    <b>House {houseNo}</b> (planetsPerHouse={planetsPerHouse})
                  </div>

                  {chartOutputMode === "image" ? (
                    <NorthIndianChartImage
                      {...commonChartProps}
                      mode="rashi"
                      imageScale={imageScale}
                      alt={`North Indian rashi chart debug for house ${houseNo}`}
                    />
                  ) : (
                    <NorthIndianChart {...commonChartProps} mode="rashi" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="note">
            <p>
              This uses the original chart data contract. PAV number mode still uses a separate
              adapter and passes prepared chart data only. SVG and PNG previews share the same
              polygon renderer.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
