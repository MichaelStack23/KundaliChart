import { NorthChartJson } from "../charts/common";

export const initialChart: NorthChartJson = {
  houses: [
    { houseNo_xx: 1, rashiNo_xx: 1, planets: [
      { planet: "Sun", degree: 12.3 },
      { planet: "Moon", degree: 21.9 },
      { planet: "Mercury", degree: 2.1 }
    ]},
    { houseNo_xx: 2, rashiNo_xx: 2, planets: [] },
    { houseNo_xx: 3, rashiNo_xx: 3, planets: [] },
    { houseNo_xx: 4, rashiNo_xx: 4, planets: [] },
    { houseNo_xx: 5, rashiNo_xx: 5, planets: [] },
    { houseNo_xx: 6, rashiNo_xx: 6, planets: [] },
    { houseNo_xx: 7, rashiNo_xx: 7, planets: [] },
    { houseNo_xx: 8, rashiNo_xx: 8, planets: [] },
    { houseNo_xx: 9, rashiNo_xx: 9, planets: [] },
    { houseNo_xx: 10, rashiNo_xx: 10, planets: [] },
    { houseNo_xx: 11, rashiNo_xx: 11, planets: [] },
    { houseNo_xx: 12, rashiNo_xx: 12, planets: [] }
  ]
};





// // App.tsx
// import { useMemo, useState } from "react";
// import "./App.css";
// import { DEFAULT_PLANET_COLORS, DEFAULT_RASHI_NUMBER_COLORS, NorthChartJson } from "./charts/common";
// import { initialChart } from "./data/sampleData";
// import { NorthIndianChart } from "./charts/north/NorthIndianChart";

// export default function App() {
//   const [size, setSize] = useState(430); // smaller by default so 12 charts fit
//   const [showRashiNumbers, setShowRashiNumbers] = useState(true);
//   const [chartData] = useState<NorthChartJson>(initialChart);

//   return (
//     <div className="page">
//       <h1>North Indian Rashi Chart (Debug Grid)</h1>

//       <div className="controls">
//         <label>
//           Size: {size}px
//           <input
//             type="range"
//             min={220}
//             max={520}
//             value={size}
//             onChange={(e) => setSize(Number(e.target.value))}
//           />
//         </label>

//         <label className="checkbox">
//           <input
//             type="checkbox"
//             checked={showRashiNumbers}
//             onChange={(e) => setShowRashiNumbers(e.target.checked)}
//           />
//           Show house numbers
//         </label>
//       </div>

//       {/* 12 charts: each one has planets assigned to a different houseNo */}
//       <div
//         style={{
//           display: "grid",
//           gridTemplateColumns: `repeat(4, minmax(${size + 20}px, 5fr))`,
//           gap: 14,
//           alignItems: "start",
//         }}
//       >
//         <div
//           style={{
//             width: size + 20,        // chart + padding
//             border: "1px solid #eee",
//             padding: 10,
//             borderRadius: 8,
//           }}
//         >
//           <NorthIndianChart
//             size={size}
//             chartData={chartData}
//             showRashiNumbers={showRashiNumbers}
//             planetColors={DEFAULT_PLANET_COLORS}
//             rashiNumberColors={DEFAULT_RASHI_NUMBER_COLORS}
//           />
//         </div>
//       </div>

//       <div className="note">
//         <p>
//           This grid renders <b>12 charts</b> at once. Each chart assigns all planets to a single house (House 1..12),
//           using the same <b>planetsPerHouse</b> slider for quick layout debugging.
//         </p>
//       </div>
//     </div>
//   );
// }

