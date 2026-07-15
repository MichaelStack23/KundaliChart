import { useEffect, useState } from "react";
import "./App.css";
import {
  DARK_PLANET_COLORS,
  DARK_RASHI_NUMBER_COLORS,
  DEFAULT_PLANET_COLORS,
  DEFAULT_RASHI_NUMBER_COLORS,
  type NorthChartJson,
  type NumberModeJson,
  type NumberModeTable,
} from "./charts/common";
import { NorthIndianChart, type ChartMode } from "./charts/north/NorthIndianChart";
import numberModeDataJson from "./data/numberModeData.json";
import rashiModeDataJson from "./data/rashiModeData.json";

const rashiModeData = rashiModeDataJson as NorthChartJson;
const numberModeData = numberModeDataJson as NumberModeJson;

// function NumberModeTableView({ table }: { table: NumberModeTable }) {
//   return (
//     <section className="numberTable" aria-label={`${table.masterHeading} number mode table`}>
//       <h2>{table.masterHeading}</h2>
//       <div className="numberTableScroll">
//         <table>
//           <thead><tr>{table.columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr></thead>
//           <tbody>
//             {table.rows.map((row) => (
//               <tr key={row.planet} className={row.planet === "Total" ? "totalRow" : undefined}>
//                 {table.columns.map((column) => <td key={column.key}>{row[column.key]}</td>)}
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </section>
//   );
// }

function NumberModeLegend() {
  return (
    <aside className="numberLegend" aria-label="Number mode legend">
      <h2><span className="legendSquare indicator" />Indicator</h2>
      <p><span className="legendDot auspicious" />Auspicious (5–9)</p>
      <p><span className="legendDot inauspicious" />Inauspicious (0–3)</p>
      <p><span className="legendDot mixed" />Mixed (4)</p>
      <h2><span className="legendSquare significator" />Signification</h2>
      <p><span className="legendDot mother" />Mother</p>
      <p><span className="legendDot mind" />Mind</p>
      <p><span className="legendDot eye" />Eye</p>
    </aside>
  );
}

export default function App() {
  const [size, setSize] = useState(430);
  const [mode, setMode] = useState<ChartMode>("rashi");
  const [selectedTableIndex, setSelectedTableIndex] = useState(0);
  const [showRashiNumbers, setShowRashiNumbers] = useState(true);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [interactiveMode, setInteractiveMode] = useState(false);
  const [zoomEnabled, setZoomEnabled] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <main className="page">
      <h1>North Indian Chart</h1>

      <div className="controls">
        <label>
          Display mode
          <select value={mode} onChange={(event) => setMode(event.target.value as ChartMode)}>
            <option value="rashi">Rashi</option>
            <option value="number">Number</option>
          </select>
        </label>

        {mode === "number" && (
          <label>
            Reference planet
            <select value={selectedTableIndex} onChange={(event) => setSelectedTableIndex(Number(event.target.value))}>
              {numberModeData.tables.map((table, index) => (
                <option key={table.masterHeading} value={index}>{table.masterHeading}</option>
              ))}
            </select>
          </label>
        )}

        <label>
          Size: {size}px
          <input
            type="range"
            min={220}
            max={520}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
          />
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={showRashiNumbers}
            onChange={(event) => setShowRashiNumbers(event.target.checked)}
          />
          Show {mode === "number" ? "number totals" : "rashi numbers"}
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={theme === "dark"}
            onChange={(event) => setTheme(event.target.checked ? "dark" : "light")}
          />
          Dark mode
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={interactiveMode}
            onChange={(event) => setInteractiveMode(event.target.checked)}
          />
          Interactive mode
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={zoomEnabled}
            onChange={(event) => setZoomEnabled(event.target.checked)}
          />
          Zoom enabled
        </label>
      </div>

      {/* {mode === "number" && <NumberModeTableView table={numberModeData.tables[selectedTableIndex]} />} */}

      <div className={mode === "number" ? "numberModeChartArea" : undefined}>
        {mode === "number" && <NumberModeLegend />}
        <div className="chartWrap" style={{ width: size + 20 }}>
          <NorthIndianChart
            size={size}
            mode={mode}
            chartData={rashiModeData}
            numberModeData={mode === "number" ? numberModeData : undefined}
            numberModeTableIndex={selectedTableIndex}
            showRashiNumbers={showRashiNumbers}
            planetColors={theme === "dark" ? DARK_PLANET_COLORS : DEFAULT_PLANET_COLORS}
            rashiNumberColors={theme === "dark" ? DARK_RASHI_NUMBER_COLORS : DEFAULT_RASHI_NUMBER_COLORS}
            theme={theme}
            interactive={interactiveMode}
            zoomEnabled={zoomEnabled}
            panEnabled
          />
        </div>
      </div>
    </main>
  );
}
