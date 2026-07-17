import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { NorthChartJson, NorthNumberChartJson } from "../../charts/common";
import { NorthIndianChartImage } from "../../charts/north/NorthIndianChartImage";
import type { ChartMode } from "../../charts/north/NorthIndianChart";
import { exportElementToPdf } from "./reportPdf";
import "./KundliChartReport.css";

type RashiReportChartItem = {
  id: string;
  title: string;
  subtitle?: string;
  mode: "rashi";
  chartData: NorthChartJson;
};

type NumberReportChartItem = {
  id: string;
  title: string;
  subtitle?: string;
  mode: "number";
  chartData: NorthNumberChartJson;
};

export type KundliReportChartItem = RashiReportChartItem | NumberReportChartItem;

export type KundliChartReportProps = {
  charts: KundliReportChartItem[];
  reportTitle?: string;
  reportSubtitle?: string;
  filename?: string;
  chartSize?: number;
  imageScale?: 2 | 3;
  html2CanvasScale?: number;
  showRashiNumbers?: boolean;
};

function modeLabel(mode: ChartMode) {
  return mode === "number" ? "Number mode" : "Rashi mode";
}

export function KundliChartReport({
  charts,
  reportTitle = "North Indian Chart Report",
  reportSubtitle = "Mixed rashi and number charts rendered as report-safe PNG images",
  filename = "kundli-chart-report.pdf",
  chartSize = 300,
  imageScale = 2,
  html2CanvasScale = 2,
  showRashiNumbers = true,
}: KundliChartReportProps) {
  const reportRef = useRef<HTMLDivElement>(null);
  const [readyChartIds, setReadyChartIds] = useState<Set<string>>(() => new Set());
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string>();

  const expectedChartIds = useMemo(() => new Set(charts.map((chart) => chart.id)), [charts]);
  const readyCount = Array.from(readyChartIds).filter((id) => expectedChartIds.has(id)).length;
  const hasUniqueChartIds = expectedChartIds.size === charts.length;
  const reportReady =
    charts.length > 0 && hasUniqueChartIds && readyCount === expectedChartIds.size;

  useEffect(() => {
    setReadyChartIds(new Set());
  }, [charts, chartSize, imageScale, showRashiNumbers]);

  const markChartReady = useCallback((chartId: string) => {
    setReadyChartIds((previous) => {
      if (previous.has(chartId)) return previous;
      const next = new Set(previous);
      next.add(chartId);
      return next;
    });
  }, []);

  async function exportPdf() {
    const element = reportRef.current;
    if (!element || !reportReady || exporting) return;

    setExportError(undefined);
    setExporting(true);

    try {
      await exportElementToPdf(element, {
        filename,
        canvasScale: html2CanvasScale,
        imageType: "jpeg",
        imageQuality: 0.98,
        marginMm: 0,
      });
    } catch (cause) {
      setExportError(cause instanceof Error ? cause.message : "Unable to export the PDF report.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <section className="kundliReportDemo">
      <div className="kundliReportToolbar" data-html2canvas-ignore="true">
        <button type="button" onClick={exportPdf} disabled={!reportReady || exporting}>
          {!hasUniqueChartIds
            ? "Chart IDs must be unique"
            : exporting
              ? "Generating PDF…"
              : reportReady
                ? "Download A4 PDF"
                : `Preparing chart images (${readyCount}/${expectedChartIds.size})…`}
        </button>

        <span>
          Chart PNG: {imageScale}x · Report canvas: {html2CanvasScale}x · A4 portrait
        </span>
      </div>

      {exportError && (
        <div className="kundliReportError" role="alert" data-html2canvas-ignore="true">
          {exportError}
        </div>
      )}

      <div ref={reportRef} className="kundliReportPage" aria-label={reportTitle}>
        <header className="kundliReportHeader">
          <div>
            <p className="kundliReportEyebrow">Astro Polygon Chart</p>
            <h1>{reportTitle}</h1>
            <p>{reportSubtitle}</p>
          </div>

          <div className="kundliReportMeta">
            <span>A4 portrait</span>
            <span>{charts.length} charts</span>
          </div>
        </header>

        <div className="kundliReportChartGrid">
          {charts.map((chart) => (
            <article key={chart.id} className="kundliReportChartCard northChartReportBlock">
              <div className="kundliReportChartHeading">
                <div>
                  <h2>{chart.title}</h2>
                  {chart.subtitle && <p>{chart.subtitle}</p>}
                </div>
                <span>{modeLabel(chart.mode)}</span>
              </div>

              {chart.mode === "number" ? (
                <NorthIndianChartImage
                  mode="number"
                  chartData={chart.chartData}
                  size={chartSize}
                  imageScale={imageScale}
                  showRashiNumbers={showRashiNumbers}
                  alt={`${chart.title} number chart`}
                  onImageReady={() => markChartReady(chart.id)}
                />
              ) : (
                <NorthIndianChartImage
                  mode="rashi"
                  chartData={chart.chartData}
                  size={chartSize}
                  imageScale={imageScale}
                  showRashiNumbers={showRashiNumbers}
                  alt={`${chart.title} rashi chart`}
                  onImageReady={() => markChartReady(chart.id)}
                />
              )}
            </article>
          ))}
        </div>

        <footer className="kundliReportFooter">
          Charts are flattened PNG images generated from the shared polygon SVG renderer.
        </footer>
      </div>
    </section>
  );
}
