import { useMemo, useState, useEffect } from "react";
import "./App.css";
import {
  DEFAULT_PLANET_COLORS,
  DEFAULT_RASHI_NUMBER_COLORS,
  DARK_PLANET_COLORS,
  DARK_RASHI_NUMBER_COLORS,
  type HouseNo_xx,
} from "./charts/common";
import { generateNorthChartJson } from "./data/generatorSampleData";
import { NorthIndianChart } from "./charts/north/NorthIndianChart";

const HOUSE_LIST: HouseNo_xx[] = [1, 4, 7, 10, 2, 12, 6, 8, 3, 5, 9, 11];

export default function App() {
  const [size, setSize] = useState(430);
  const [showRashiNumbers, setShowRashiNumbers] = useState(true);
  const [theme, setTheme] = useState("light");
  const [interactiveMode, setInteractiveMode] = useState(false);
  const [zoomEnabled, setZoomEnabled] = useState(false);
  const [selectedChart, setSelectedChart] = useState<number | null>(null);

  // ONE knob for all charts
  const [planetsPerHouse, setPlanetsPerHouse] = useState(9);

  const getPlanetColors = () => {
    return theme === "dark" ? DARK_PLANET_COLORS : DEFAULT_PLANET_COLORS;
  };

  const getRashiColors = () => {
    return theme === "dark" ? DARK_RASHI_NUMBER_COLORS : DEFAULT_RASHI_NUMBER_COLORS;
  };

  // Build 12 different NorthChartJson objects (each chart targets a different house)
  useEffect(() => {
    document.body.classList.toggle("dark", theme === "dark");
  }, [theme]);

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
      <h1>North Indian Rashi Chart Gallery</h1>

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

        <label className="checkbox">
          <input
            type="checkbox"
            checked={theme === "dark"}
            onChange={(e) => setTheme(e.target.checked ? "dark" : "light")}
          />
          Dark Mode
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={interactiveMode}
            onChange={(e) => setInteractiveMode(e.target.checked)}
          />
          Interactive Mode
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={zoomEnabled}
            onChange={(e) => setZoomEnabled(e.target.checked)}
          />
          Zoom Enabled
        </label>

        <button
          onClick={() => {
            setTheme(theme === "dark" ? "light" : "dark");
            setInteractiveMode(false);
            setZoomEnabled(false);
          }}
          style={{ padding: "8px 16px", marginLeft: "10px", backgroundColor: "#007bff", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
        >
          Reset Settings
        </button>
      </div>

      <div className="chartGrid">
        {HOUSE_LIST.map((houseNo, idx) => (
          <div
            key={houseNo}
            className="chartWrap"
            onClick={() => setSelectedChart(selectedChart === houseNo ? null : houseNo)}
            style={{
              width: size + 20,
              border: selectedChart === houseNo
                ? "2px solid #ff9900"
                : "1px solid #f2c2a3",
              borderRadius: 12,
              background: theme === "dark" ? "#1a1a1a" : "#fff",
              boxShadow: selectedChart === houseNo
                ? "0 0 12px rgba(255,153,0,0.3)"
                : "none",
              cursor: "pointer",
              transition: "all 0.3s ease",
            }}
          >
            <div style={{ fontSize: 12, marginBottom: 8 }}>
              <b style={{ color: theme === "dark" ? "#ff9900" : "#333" }}>House {houseNo}</b>
            </div>

            <NorthIndianChart
              size={size}
              chartData={chartsByHouse[idx]}
              showRashiNumbers={showRashiNumbers}
              planetColors={getPlanetColors()}
              rashiNumberColors={getRashiColors()}
              theme={theme as "light" | "dark"}
              interactive={interactiveMode}
              zoomEnabled={zoomEnabled}
              panEnabled={true}
            />
          </div>
        ))}
      </div>

      <div className="note" style={{
        backgroundColor: theme === "dark" ? "#2d2d2d" : "#f4f4f4",
        borderRadius: "8px",
        padding: "16px",
        marginTop: "20px"
      }}>
        <p>
          <strong>🎨 Features:</strong> Click <strong>Dark Mode</strong> for better visibility. Use 
          <strong>Interactive Mode</strong> to hover over planets for details. <strong>Zoom Enabled</strong> 
          allows you to pan and zoom into specific chart areas.
        </p>
        <p>
          <strong>🌈 Planet Colors:</strong> Each planet has its own distinctive color for easy identification.
        </p>
      </div>
    </div>
  );
}
