import React, { useEffect, useRef, useState, type CSSProperties } from "react";
import { NorthIndianChart, type NorthIndianChartProps } from "./NorthIndianChart";
import { svgElementToPngDataUrl } from "./svgElementToPngDataUrl";
import "./NorthIndianChartImage.css";

export type NorthIndianChartImageProps = NorthIndianChartProps & {
  alt?: string;
  /** PNG density; use 2 for UI/report previews or 3 for print-heavy reports. */
  imageScale?: number;
  backgroundColor?: string | null;
  className?: string;
  imageStyle?: CSSProperties;
  /** Called only after the generated PNG <img> has loaded in the browser. */
  onImageReady?: (dataUrl: string) => void;
};

/**
 * Renders the same chart offscreen as SVG and exposes a flattened PNG <img>.
 * The resulting image works for rashi and number modes.
 */
export function NorthIndianChartImage({
  alt,
  imageScale = 2,
  backgroundColor = "#ffffff",
  className,
  imageStyle,
  onImageReady,
  ...chartProps
}: NorthIndianChartImageProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const onImageReadyRef = useRef(onImageReady);
  const notifiedImageSrcRef = useRef<string | undefined>(undefined);
  const [imageSrc, setImageSrc] = useState<string>();
  const [error, setError] = useState<string>();
  const size = chartProps.size ?? 460;
  const mode = chartProps.mode ?? "rashi";

  useEffect(() => {
    onImageReadyRef.current = onImageReady;
  }, [onImageReady]);

  useEffect(() => {
    let cancelled = false;

    async function renderPng() {
      const svgElement = svgRef.current;
      if (!svgElement) return;

      setError(undefined);
      setImageSrc(undefined);
      notifiedImageSrcRef.current = undefined;

      try {
        const pngDataUrl = await svgElementToPngDataUrl(svgElement, {
          width: size,
          height: size,
          scale: imageScale,
          backgroundColor,
          waitForFonts: true,
        });

        if (!cancelled) {
          setImageSrc(pngDataUrl);
        }
      } catch (cause) {
        if (!cancelled) {
          setImageSrc(undefined);
          setError(cause instanceof Error ? cause.message : "Unable to prepare chart image.");
        }
      }
    }

    void renderPng();

    return () => {
      cancelled = true;
    };
  }, [
    chartProps.chartData,
    chartProps.mode,
    chartProps.showRashiNumbers,
    chartProps.showFullPlanetNames,
    chartProps.borderColor,
    chartProps.fill,
    chartProps.planetColors,
    chartProps.rashiNumberColors,
    size,
    imageScale,
    backgroundColor,
  ]);

  const resolvedAlt =
    alt ?? (mode === "number" ? "North Indian number chart" : "North Indian rashi chart");
  const outputClassName = ["northChartImageOutput", className].filter(Boolean).join(" ");

  function notifyImageLoaded() {
    if (!imageSrc || notifiedImageSrcRef.current === imageSrc) return;
    notifiedImageSrcRef.current = imageSrc;
    onImageReadyRef.current?.(imageSrc);
  }

  return (
    <>
      {/* Must remain rendered; display:none would prevent reliable SVG measurement/export. */}
      <div
        className="northChartImageSource"
        aria-hidden="true"
        data-html2canvas-ignore="true"
      >
        <NorthIndianChart ref={svgRef} {...(chartProps as NorthIndianChartProps)} />
      </div>

      <div
        className={outputClassName}
        style={{ width: size, maxWidth: "100%" }}
        data-chart-output="png"
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            width={size}
            height={size}
            alt={resolvedAlt}
            draggable
            style={imageStyle}
            onLoad={notifyImageLoaded}
            onError={() => {
              setImageSrc(undefined);
              setError("Generated chart image could not be loaded.");
            }}
          />
        ) : error ? (
          <div className="northChartImageStatus northChartImageError" role="alert">
            {error}
          </div>
        ) : (
          <div
            className="northChartImageStatus"
            role="status"
            aria-live="polite"
            style={{ minHeight: size }}
          >
            Preparing chart image…
          </div>
        )}
      </div>
    </>
  );
}
