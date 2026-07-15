import { useMemo, useState } from "react";
import "./App.css";
import {
  DEFAULT_PLANET_COLORS,
  DEFAULT_RASHI_NUMBER_COLORS,
  type HouseNo_xx,
} from "./charts/common";
import { generateNorthChartJson } from "./data/generatorSampleData";
import { NorthIndianChart } from "./charts/north/NorthIndianChart";

const HOUSE_LIST: HouseNo_xx[] = [1, 4, 7, 10, 2, 12, 6, 8, 3, 5, 9, 11];

export default function App() {
  const [size, setSize] = useState(430);
  const [showRashiNumbers, setShowRashiNumbers] = useState(true);

  // ONE knob for all charts
  const [planetsPerHouse, setPlanetsPerHouse] = useState(9);

  // Build 12 different NorthChartJson objects (each chart targets a different house)
  const chartsByHouse = useMemo(() => {
    return HOUSE_LIST.map((houseNo, idx) =>
      generateNorthChartJson({
        planetsPerHouse,
        targetHouseNo: houseNo,
        seed: 10 + idx,
      })
    );
  }, [planetsPerHouse]);

  return (
    <div className="page">
      <h1>North Indian Rashi Chart (Debug Grid)</h1>

      <div className="controls">
        <label>
          Size: {size}px
          <input
            type="range"
            min={220}
            max={520}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          />
        </label>

        <label>
          Planets/House: {planetsPerHouse}
          <input
            type="range"
            min={1}
            max={9}
            value={planetsPerHouse}
            onChange={(e) => setPlanetsPerHouse(Number(e.target.value))}
          />
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={showRashiNumbers}
            onChange={(e) => setShowRashiNumbers(e.target.checked)}
          />
          Show rashi numbers
        </label>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(4, minmax(${size + 20}px, 5fr))`,
          gap: 14,
          alignItems: "start",
        }}
      >
        {HOUSE_LIST.map((houseNo, idx) => (
          <div
            key={houseNo}
            style={{
              width: size + 20,
              border: "1px solid #eee",
              padding: 10,
              borderRadius: 8,
            }}
          >
            <div style={{ fontSize: 12, marginBottom: 8 }}>
              <b>House {houseNo}</b> (planetsPerHouse={planetsPerHouse})
            </div>

            <NorthIndianChart
              size={size}
              chartData={chartsByHouse[idx]}
              showRashiNumbers={showRashiNumbers}
              planetColors={DEFAULT_PLANET_COLORS}
              rashiNumberColors={DEFAULT_RASHI_NUMBER_COLORS}
            />
          </div>
        ))}
      </div>

      <div className="note">
        <p>
          This grid renders <b>12 charts</b>. Each chart assigns planets into a single target house
          using the <b>planetsPerHouse</b> slider for quick layout debugging.
        </p>
      </div>
    </div>
  );
}
