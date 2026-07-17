# Kundli Chart - PAV + PNG Image + html2pdf Report

This project keeps the original polygon-based `NorthIndianChart` as the base SVG renderer. It adds PAV number mode through a separate adapter layer, a reusable PNG image wrapper, and an A4 `html2pdf.js` reporting example containing multiple charts from both content modes.

## App dropdown previews

`App.tsx` provides five explicit preview options:

1. PAV table + number chart — SVG
2. PAV table + number chart — PNG image
3. Original rashi chart debug grid — SVG
4. Original rashi chart debug grid — PNG image
5. A4 PDF report — mixed rashi + number charts

PNG/report modes also expose a 2x / 3x chart-image scale selector.

## Architecture

### Content mode

```ts
type ChartMode = "rashi" | "number";
```

- `rashi`: original planets/rashi chart
- `number`: prepared numeric chart such as PAV totals

### Output mode

```ts
type ChartOutputMode = "svg" | "image";
```

- `svg`: direct interactive SVG renderer
- `image`: flattened PNG `<img>` generated from the same SVG

PAV calculations and PDF generation remain outside `NorthIndianChart`.

## PAV flow

```txt
PAV raw table data
  -> pavCalculations.ts
  -> row totals + rashi column totals
  -> natalHouse mapping
  -> NorthNumberChartJson
  -> NorthIndianChart mode="number"
```

## Image export flow

```txt
NorthIndianChart SVG
  -> offscreen rendered SVG
  -> wait for document.fonts.ready
  -> clone + inline critical computed styles
  -> canvas at 2x or 3x scale
  -> PNG data URL
  -> normal <img>
```

## PDF reporting flow

```txt
2 rashi chart models + 2 prepared PAV number chart models
  -> NorthIndianChartImage for every chart
  -> wait until every generated <img> has loaded
  -> fixed A4 report DOM
  -> html2pdf.js
  -> downloaded PDF
```

The demo report intentionally contains four charts on one A4 portrait page:

- 2 rashi-mode charts
- 2 PAV number-mode charts

The PDF button stays disabled until all four PNG chart images have loaded.

## Export safety implemented

- `NorthIndianChart` uses `forwardRef<SVGSVGElement, ...>`.
- Root SVG includes `xmlns="http://www.w3.org/2000/svg"`.
- Gradients use React `useId()` instead of a shared hardcoded ID.
- SVG presentation attributes remain inline; critical computed styles are copied before serialization.
- PNG generation waits for `document.fonts.ready`.
- Source SVG renders offscreen and does not use `display: none`.
- Image/report CSS uses `break-inside: avoid` and `page-break-inside: avoid`.
- PNG scale defaults to 2 and supports 3 for higher-resolution print.
- Report readiness is based on the final PNG `<img>` `load` event.
- The report root uses a fixed A4 aspect ratio and a 2-column layout.
- html2pdf waits for all images and fonts again before export.

## Main image files

```txt
src/charts/north/NorthIndianChart.tsx
src/charts/north/NorthIndianChartImage.tsx
src/charts/north/NorthIndianChartImage.css
src/charts/north/svgElementToPngDataUrl.ts
```

## Main reporting files

```txt
src/features/reporting/KundliChartReport.tsx
src/features/reporting/KundliChartReport.css
src/features/reporting/reportPdf.ts
src/features/reporting/index.ts
```

## Usage

### Direct SVG rashi chart

```tsx
<NorthIndianChart mode="rashi" chartData={rashiChartData} />
```

### PNG PAV number chart

```tsx
<NorthIndianChartImage
  mode="number"
  chartData={pavNumberChartData}
  imageScale={2}
/>
```

### Mixed A4 report

```tsx
<KundliChartReport
  charts={reportCharts}
  filename="kundli-report.pdf"
  chartSize={300}
  imageScale={2}
  html2CanvasScale={2}
/>
```

Each `charts` entry is already normalized for the chart renderer:

```ts
type KundliReportChartItem =
  | { id: string; title: string; mode: "rashi"; chartData: NorthChartJson }
  | { id: string; title: string; mode: "number"; chartData: NorthNumberChartJson };
```

Raw PAV data is not passed to the report chart renderer.

## PAV contributor ID 8

For traditional PAV, contributor `8` is currently mapped to `Lagna` in:

```txt
src/features/prastarashtakavarga/pavConstants.ts
```

Change only that mapping if the backend contract uses another meaning.

## Run

```bash
npm install
npm start
```

Select **A4 PDF report — mixed rashi + number charts** in the App dropdown, wait for the readiness count, then click **Download A4 PDF**.
