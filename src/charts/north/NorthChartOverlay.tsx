import React, { useState, useMemo } from "react";
import type { HouseNo_xx, ChartPlanetToken, Point, HouseTextZone, Planet_xx, RashiNo_xx, NumberModeJson } from "../common/types";
import { BASE_FONT_SIZE, BASE_PADDING, CENTER_ZONE_LINE_GAP, CENTER_ZONE_ROW_CAPS, DEFAULT_NORTH_HOUSE_NUMBER_COLORS, DARK_NORTH_PLANET_COLORS, DEFAULT_NORTH_PLANET_COLORS, HOUSE_TEXT_ZONE_BY_INDEX, LEFT_ZONE_COL_CAPS, LEFT_ZONE_COL_INSET, LEFT_ZONE_LINE_GAP, OUTER_TOP_PAD, RIGHT_ZONE_COL_CAPS, RIGHT_ZONE_COL_INSET, RIGHT_ZONE_LINE_GAP, SUP_FONT_MIN, SUP_FONT_SCALE, SUP_RAISE_SCALE, SUP_X_SHIFT, TOP_ZONE_ROW_CAPS, ZONE_ROW_GAP, ZONE_STEP_X, type NorthChartGeometry } from "./types";
import { HOUSES_xx } from "../common/types";
import type { ChartMode } from "./NorthIndianChart";

// ------------------------------------------------------------
// Debug toggles
// ------------------------------------------------------------
const DEBUG_GEOM = false; // bbox + center + labels
const DEBUG_DOTS = false; // dots for right/left/top/bottom positions

// ------------------------------------------------------------
// Small helpers
// ------------------------------------------------------------
function bbox(points: Point[]) {
    let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;

    for (const p of points) {
        minX = Math.min(minX, p.x);
        minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
    }
    return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

function offsetYTowardTopEdge(y: number, dy = 0) {
    return y - dy; // outward up
}
function offsetYTowardBottomEdge(y: number, dy = 0) {
    return y + dy; // outward down
}

function splitIntoCappedRows<T>(items: T[], caps: readonly number[], fallbackCap: number) {
    const rows: T[][] = [];
    let idx = 0;
    let r = 0;

    while (idx < items.length) {
        const cap = r < caps.length ? caps[r] : fallbackCap;
        rows.push(items.slice(idx, idx + cap));
        idx += cap;
        r++;
    }

    return rows;
}

/**
 * Intersect polygon with horizontal line y. Returns minX..maxX span.
 * Works well for convex polygons (your chart wedges are convex).
 */
function xBoundsAtY(points: Point[], y: number): { minX: number; maxX: number } | null {
    const xs: number[] = [];

    for (let i = 0; i < points.length; i++) {
        const a = points[i];
        const b = points[(i + 1) % points.length];

        const yMin = Math.min(a.y, b.y);
        const yMax = Math.max(a.y, b.y);

        if (y < yMin || y > yMax) continue;
        if (a.y === b.y) continue; // skip horizontal edges to avoid duplicates

        const t = (y - a.y) / (b.y - a.y);
        const x = a.x + t * (b.x - a.x);
        xs.push(x);
    }

    if (xs.length < 2) return null;
    xs.sort((p, q) => p - q);
    return { minX: xs[0], maxX: xs[xs.length - 1] };
}

// ------------------------------------------------------------
// Text rendering for planet + superscript degree + optional ℞
// ------------------------------------------------------------
function PlanetText({
    t,
    showFull,
    baseFont,
    theme,
}: {
    t: ChartPlanetToken;
    showFull: boolean;
    baseFont: number;
    theme?: "light" | "dark";
}) {
    const label = showFull ? t.planet : t.label;

    const supFont = Math.max(SUP_FONT_MIN, Math.round(baseFont * SUP_FONT_SCALE));
    const raise = Math.round(baseFont * SUP_RAISE_SCALE);

    return (
        <>
            {/* Main label */}
            <tspan>{label}</tspan>

            {/* Degree */}
            {t.deg && (
                <tspan
                    dx={`${SUP_X_SHIFT}em`}
                    dy={-raise}
                    fontSize={supFont}
                >
                    {t.deg}
                </tspan>
            )}

            {/* Retrograde */}
            {t.isRetrograde && (
                <tspan
                    dx={`${SUP_X_SHIFT}em`}
                    fontSize={supFont}
                >
                    ℞
                </tspan>
            )}

            {/* Reset baseline */}
            {(t.deg || t.isRetrograde) && (
                <tspan dy={raise} dx={`-${SUP_X_SHIFT}em`} />
            )}
        </>
    );
}

export type NorthChartOverlayProps = {
  geom: NorthChartGeometry;
  mode?: ChartMode;
  numberModeData?: NumberModeJson;
  numberModeTableIndex?: number;
  showRashiNumbers?: boolean;
  showFullPlanetNames?: boolean;
  fontFamily?: string;
  rashiNumberColors?: Partial<Record<RashiNo_xx, string>>;
  theme?: "light" | "dark";
  interactive?: boolean;
  zoomEnabled?: boolean;
  panEnabled?: boolean;
};

interface TooltipInfo {
    show: boolean;
    x: number;
    y: number;
    content: {
        planet?: string;
        house?: number;
        rashi?: number;
        degree?: number;
        sign?: string;
        aspect?: string;
    };
}

export function NorthChartOverlay({
  geom,
  mode = "rashi",
  numberModeData,
  numberModeTableIndex = 0,
  showRashiNumbers = true,
  showFullPlanetNames = false,
  fontFamily = "system-ui, -apple-system, Segoe UI, Roboto, Arial",
  rashiNumberColors,
  theme = "light",
  interactive = false,
  zoomEnabled = false,
  panEnabled = false,
}: NorthChartOverlayProps) {
    const [tooltip, setTooltip] = useState<TooltipInfo>({ show: false, x: 0, y: 0, content: {} });
    const [hoveredPlanet, setHoveredPlanet] = useState<ChartPlanetToken | null>(null);
    const [clickedPlanet, setClickedPlanet] = useState<ChartPlanetToken | null>(null);

    const baseFont = BASE_FONT_SIZE;

    const chartBB = bbox(geom.houses.flatMap((h) => h.points));
    const TOOLTIP_WIDTH = 168;
    const TOOLTIP_HEIGHT = 58;
    const TOOLTIP_MARGIN = 8;

    const OUTER_BOTTOM_PAD = 10;

    const houseNumberColorMap = { ...DEFAULT_NORTH_HOUSE_NUMBER_COLORS, ...(rashiNumberColors ?? {}) } as Record<number, string>;

    const planetColorsMap = theme === "dark" ? DARK_NORTH_PLANET_COLORS : DEFAULT_NORTH_PLANET_COLORS;

    // Number mode: add the contributor values for each rashi in the selected table.
    const numberModeTotals = useMemo(() => {
      if (!numberModeData?.tables?.length) return null;
      const table = numberModeData.tables[numberModeTableIndex] ?? numberModeData.tables[0];
      const result: Partial<Record<number, number>> = {};
      for (let i = 1; i <= 12; i++) {
        result[i] = table.contributors.reduce(
          (total, contributor) => total + (contributor.rashi[i - 1] ?? 0),
          0,
        );
      }
      return result;
    }, [numberModeData, numberModeTableIndex]);

    const selectedNumberModeTable = numberModeData?.tables[numberModeTableIndex] ?? numberModeData?.tables[0];

    // In a North Indian chart, natalHouse is where Aries (rashi 1) starts and
    // every following house advances by one rashi, wrapping after Pisces.
    const getNumberModeRashi = (houseNo: number) => {
        const natalHouse = selectedNumberModeTable?.natalHouse ?? 1;
        return ((houseNo - natalHouse + 12) % 12) + 1;
    };

    const getNumberModeColor = (total: number) => {
      if (total >= 5) return "#f58b5a";
      if (total === 4) return "#69c5b6";
      return "#55a7d4";
    };

    const signNames: Record<number, string> = {
        1: "Aries", 2: "Taurus", 3: "Gemini", 4: "Cancer",
        5: "Leo", 6: "Virgo", 7: "Libra", 8: "Scorpio",
        9: "Sagittarius", 10: "Capricorn", 11: "Aquarius", 12: "Pisces"
    };

    const getTooltipContent = (token: ChartPlanetToken, houseNo: number) => {
        const hData = geom.houseMap[houseNo as HouseNo_xx];
        const sign = signNames[hData.rashiNo_xx] || "Unknown";
        return {
            show: true,
            x: 0,
            y: 0,
            content: {
                planet: token.planet,
                house: houseNo,
                rashi: hData.rashiNo_xx,
                degree: token.deg ? parseInt(token.deg) : 0,
                sign,
            }
        };
    };

    const getTooltipPosition = (x: number, y: number) => {
        const minX = chartBB.minX + TOOLTIP_MARGIN;
        const maxX = chartBB.maxX - TOOLTIP_WIDTH - TOOLTIP_MARGIN;
        const minY = chartBB.minY + TOOLTIP_MARGIN;
        const maxY = chartBB.maxY - TOOLTIP_HEIGHT - TOOLTIP_MARGIN;
        const preferredX = x + 12;
        const preferredY = y - TOOLTIP_HEIGHT - 12;

        return {
            x: Math.max(minX, Math.min(preferredX, maxX)),
            y: Math.max(minY, Math.min(preferredY < minY ? y + 12 : preferredY, maxY)),
        };
    };

    const handlePlanetHover = (token: ChartPlanetToken, houseNo: number, x: number, y: number) => {
        if (!interactive) return;
        setTooltip({ ...getTooltipContent(token, houseNo), ...getTooltipPosition(x, y) });
        setHoveredPlanet(token);
    };

    const handlePlanetLeave = () => {
        if (clickedPlanet) return;
        setTooltip({ show: false, x: 0, y: 0, content: {} });
        setHoveredPlanet(null);
    };

    const handlePlanetClick = (token: ChartPlanetToken, houseNo: number, x: number, y: number) => {
        if (!interactive) return;
        if (clickedPlanet?.id === token.id) {
            setClickedPlanet(null);
            setTooltip({ show: false, x: 0, y: 0, content: {} });
        } else {
            setClickedPlanet(token);
            setTooltip({ ...getTooltipContent(token, houseNo), ...getTooltipPosition(x, y) });
            setHoveredPlanet(token);
        }
    };

    const getMouseSVGPos = (e: React.MouseEvent): { x: number; y: number } | null => {
        const svg = (e.target as SVGElement).closest("svg");
        if (!svg) return null;
        const pt = svg.createSVGPoint();
        pt.x = (e as any).clientX;
        pt.y = (e as any).clientY;
        const ctm = svg.getScreenCTM();
        if (!ctm) return null;
        const svgPt = pt.matrixTransform(ctm.inverse());
        return { x: svgPt.x, y: svgPt.y };
    };

    const renderPlanetText = (t: ChartPlanetToken, x: number, y: number, textAnchor: "start" | "middle" | "end", houseNo: number) => {
        const resolvedColor = planetColorsMap[t.planet as Planet_xx] || t.color;
        const HIT_W = 36;
        const HIT_H = 18;
        return (
            <g key={t.id}>
                {/* Generous hit area makes each planet easy to hover or select. */}
                {interactive && (
                    <rect
                        x={textAnchor === "end" ? x - HIT_W : textAnchor === "middle" ? x - HIT_W / 2 : x}
                        y={y - HIT_H / 2}
                        width={HIT_W}
                        height={HIT_H}
                        fill="transparent"
                        style={{ cursor: "pointer" }}
                        onClick={(e) => {
                            const pos = getMouseSVGPos(e);
                            if (pos) handlePlanetClick(t, houseNo, pos.x, pos.y);
                        }}
                        onMouseEnter={(e) => {
                            const pos = getMouseSVGPos(e);
                            if (pos) handlePlanetHover(t, houseNo, pos.x, pos.y);
                        }}
                        onMouseMove={(e) => {
                            if (clickedPlanet) return;
                            const pos = getMouseSVGPos(e);
                            if (pos) handlePlanetHover(t, houseNo, pos.x, pos.y);
                        }}
                        onMouseLeave={handlePlanetLeave}
                    />
                )}
                {/* Visual highlight */}
                {interactive && hoveredPlanet?.id === t.id && (
                    <rect
                        x={textAnchor === "end" ? x - HIT_W : textAnchor === "middle" ? x - HIT_W / 2 : x}
                        y={y - HIT_H / 2}
                        width={HIT_W}
                        height={HIT_H}
                        fill={theme === "dark" ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.06)"}
                        rx={4}
                        style={{ pointerEvents: "none" }}
                    />
                )}
                {/* Planet text */}
                <text
                    x={x}
                    y={y}
                    fontSize={baseFont}
                    fill={resolvedColor}
                    fontFamily={fontFamily}
                    fontWeight={mode === "rashi" ? "bold" : undefined}
                    dominantBaseline="middle"
                    textAnchor={textAnchor}
                    style={{ pointerEvents: "none", userSelect: "none" }}
                >
                    <PlanetText t={t} showFull={showFullPlanetNames} baseFont={baseFont} theme={theme} />
                </text>
            </g>
        );
    };

    return (
        <>
            {/* Rashi Numbers / Number Mode Circles */}
            {showRashiNumbers &&
                HOUSES_xx.map((houseNo, i) => {
                    const rashiNo = mode === "number"
                        ? getNumberModeRashi(houseNo)
                        : geom.houseMap[houseNo].rashiNo_xx;
                    const pt = geom.rashiNoPos[i];
                    const isNumberMode = mode === "number" && numberModeTotals;

                    if (isNumberMode) {
                        // The table columns are rashi-based (Aries = 1 through Pisces = 12),
                        // so read the total using the rashi shown in this house—not its house number.
                        const total = numberModeTotals![rashiNo] ?? 0;
                        const circleRadius = baseFont * 0.85;
                        const markerPt = geom.houseCenters[i] ?? pt;
                        return (
                            <g key={`rashi-${houseNo}`}>
                                <text
                                    x={pt.x}
                                    y={pt.y}
                                    fontSize={baseFont}
                                    fill={theme === "dark" ? "#f8fafc" : "#1f2937"}
                                    fontFamily={fontFamily}
                                    fontWeight="bold"
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                >
                                    {rashiNo}
                                </text>
                                <circle
                                    cx={markerPt.x}
                                    cy={markerPt.y}
                                    r={circleRadius}
                                    fill={getNumberModeColor(total)}
                                />
                                <text
                                    x={markerPt.x}
                                    y={markerPt.y}
                                    fontSize={baseFont}
                                    fill="#fff"
                                    fontFamily={fontFamily}
                                    fontWeight="bold"
                                    textAnchor="middle"
                                    dominantBaseline="central"
                                    style={{ pointerEvents: "none", userSelect: "none" }}
                                >
                                    {total}
                                </text>
                            </g>
                        );
                    }

                    return (
                        <text
                            key={`rashi-${houseNo}`}
                            x={pt.x}
                            y={pt.y}
                            fontSize={baseFont}
                            fill={houseNumberColorMap?.[rashiNo] ?? "#39d213"}
                            fontFamily={fontFamily}
                            fontWeight="bold"
                            textAnchor="middle"
                            dominantBaseline="middle"
                        >
                            {rashiNo}
                        </text>
                    );
                })}
            <g>
                {mode === "rashi" && HOUSES_xx.map((houseNo, i) => {
                    const houseNoIndex = houseNo - 1
                    const housePoly = geom.houses[houseNoIndex]
                    const bb = bbox(housePoly.points);
                    const polyId = houseNoIndex

                    // houseCenters are aligned by "poly index" (0..11)
                    const cx = geom.houseCenters[i]?.x ?? bb.minX + bb.w / 2;
                    const cy = geom.houseCenters[i]?.y ?? bb.minY + bb.h / 2;

                    const tokens = geom.houseMap[houseNo].planets ?? [];

                    const zone = (HOUSE_TEXT_ZONE_BY_INDEX[i] ?? "center") as HouseTextZone;

                    // ----------------------------
                    // Center zone rows (like top zone caps, but centered on cy)
                    // - first row at cy (5 items)
                    // - next rows alternate below/above to keep symmetry
                    // ----------------------------
                    const renderCenterZoneRows = () => {
                        const rows = splitIntoCappedRows(tokens, CENTER_ZONE_ROW_CAPS, 2);

                        const slotForRow = (rowIdx: number) => {
                            if (rowIdx === 0) return 0;
                            const k = Math.ceil(rowIdx / 2);
                            return rowIdx % 2 === 1 ? +k : -k;
                        };

                        return (
                            <g>
                                {rows.map((rowTokens, rowIdx) => {
                                    const n = rowTokens.length;

                                    const totalW = (n - 1) * ZONE_STEP_X;
                                    const startX = cx - totalW / 2;

                                    const slot = slotForRow(rowIdx);

                                    // ✅ use CENTER_ZONE_LINE_GAP for center-row spacing
                                    const y = cy + slot * CENTER_ZONE_LINE_GAP;

                                    return (
                                        <g key={`center-row-${rowIdx}`}>
                                            {rowTokens.map((t, j) => {
                                                const x = startX + j * ZONE_STEP_X;

                                                return (
                                                    <g key={t.id}>
                                                        {DEBUG_DOTS && <circle cx={x} cy={y} r={1.2} fill="#00f" />}

                                                        {renderPlanetText(t, x, y, "middle", houseNo)}
                                                    </g>
                                                );
                                            })}
                                        </g>
                                    );
                                })}
                            </g>
                        );
                    };


                    // ----------------------------
                    // ----------------------------
                    // Right zone columns (MIMIC TOP ZONE STYLE)
                    // - split tokens into columns by RIGHT_ZONE_COL_CAPS
                    // - each column is vertically centered around cy
                    // - x is computed from polygon's right boundary at each y
                    // - DOTS + TEXT both move with column
                    // ----------------------------
                    const renderRightZoneCols = () => {
                        // Split tokens into columns by your fixed caps (like top rows)
                        const cols = splitIntoCappedRows(tokens, RIGHT_ZONE_COL_CAPS, 2);

                        return (
                            <g>
                                {cols.map((colTokens, colIdx) => {
                                    // Column vertical placement (center around cy)
                                    const totalH = (colTokens.length - 1) * RIGHT_ZONE_LINE_GAP;
                                    const startY = cy - totalH / 2;

                                    // How far inside from the right boundary (per column)
                                    const inset =
                                        RIGHT_ZONE_COL_INSET[colIdx] ??
                                        (RIGHT_ZONE_COL_INSET[RIGHT_ZONE_COL_INSET.length - 1] + (colIdx - RIGHT_ZONE_COL_INSET.length + 1) * 22);

                                    return (
                                        <g key={`rcol-${colIdx}`}>
                                            {colTokens.map((t, rowIdx) => {
                                                const y = startY + rowIdx * RIGHT_ZONE_LINE_GAP;

                                                // Compute right boundary at this y
                                                const b = xBoundsAtY(housePoly.points, y);
                                                const xRight = b?.maxX ?? (bb.maxX - BASE_PADDING);

                                                // Dot is ON the right boundary (debug)
                                                const dotX = xRight;

                                                // Text is inside the polygon by `inset`
                                                const textX = xRight - inset;

                                                return (
                                                    <g key={`${colIdx}-${t.id}`}>
                                                        {DEBUG_DOTS && <circle cx={dotX} cy={y} r={1.2} fill="#00f" />}

                                                        {renderPlanetText(t, textX, y, "end", houseNo)}
                                                    </g>
                                                );
                                            })}
                                        </g>
                                    );
                                })}
                            </g>
                        );
                    };


                    // ----------------------------
                    // Left zone columns (MIMIC TOP/RIGHT STYLE)
                    // - split tokens into columns by LEFT_ZONE_COL_CAPS
                    // - each column is vertically centered around cy
                    // - x is computed from polygon's left boundary at each y
                    // - DOTS + TEXT both move with column
                    // ----------------------------
                    const renderLeftZoneCols = () => {
                        // Split tokens into columns by your fixed caps (like top rows)
                        const cols = splitIntoCappedRows(tokens, LEFT_ZONE_COL_CAPS, 2);

                        return (
                            <g>
                                {cols.map((colTokens, colIdx) => {
                                    // Column vertical placement (center around cy)
                                    const totalH = (colTokens.length - 1) * LEFT_ZONE_LINE_GAP;
                                    const startY = cy - totalH / 2;

                                    // How far inside from the left boundary (per column)
                                    const inset =
                                        LEFT_ZONE_COL_INSET[colIdx] ??
                                        (LEFT_ZONE_COL_INSET[LEFT_ZONE_COL_INSET.length - 1] + (colIdx - LEFT_ZONE_COL_INSET.length + 1) * 22);

                                    return (
                                        <g key={`lcol-${colIdx}`}>
                                            {colTokens.map((t, rowIdx) => {
                                                const y = startY + rowIdx * LEFT_ZONE_LINE_GAP;

                                                // Compute x bounds at this y
                                                const b = xBoundsAtY(housePoly.points, y);
                                                const xLeft = b?.minX ?? (bb.minX + BASE_PADDING);

                                                // Dot is ON the left boundary (debug)
                                                const dotX = xLeft;

                                                // Text is inside the polygon by `inset`
                                                const textX = xLeft + inset;

                                                return (
                                                    <g key={`${colIdx}-${t.id}`}>
                                                        {DEBUG_DOTS && <circle cx={dotX} cy={y} r={1.2} fill="#00f" />}

                                                        {renderPlanetText(t, textX, y, "start", houseNo)}
                                                    </g>
                                                );
                                            })}
                                        </g>
                                    );
                                })}
                            </g>
                        );
                    };


                    // ----------------------------
                    // Top zone row layout (your fixed-cap rule)
                    // ----------------------------
                    const renderTopZoneRow = () => {
                        // Row capacities come from TOP_ZONE_ROW_CAPS (rule: triangle narrows down)
                        const rows = splitIntoCappedRows(tokens, TOP_ZONE_ROW_CAPS, 2);

                        // Anchor Y at outer top border
                        const y0 = offsetYTowardTopEdge(chartBB.minY + OUTER_TOP_PAD);

                        return (
                            <g>
                                {rows.map((rowTokens, rowIdx) => {
                                    const n = rowTokens.length;
                                    const totalW = (n - 1) * ZONE_STEP_X;
                                    const startX = cx - totalW / 2;
                                    const y = y0 + rowIdx * ZONE_ROW_GAP;

                                    return (
                                        <g key={`top-row-${rowIdx}`}>
                                            {rowTokens.map((t, j) => {
                                                const x = startX + j * ZONE_STEP_X;
                                                return (
                                                    <g key={t.id}>
                                                        {DEBUG_DOTS && <circle cx={x} cy={y} r={1.2} fill="#00f" />}
                                                        {renderPlanetText(t, x, y, "middle", houseNo)}
                                                    </g>
                                                );
                                            })}
                                        </g>
                                    );
                                })}
                            </g>
                        );
                    };

                    // ----------------------------
                    // Bottom zone row layout (same rule, but stacked upward)
                    // ----------------------------
                    const renderBottomZoneRow = () => {
                        const rows = splitIntoCappedRows(tokens, TOP_ZONE_ROW_CAPS, 2);

                        // Anchor Y at outer bottom border
                        const y0 = offsetYTowardBottomEdge(chartBB.maxY - OUTER_BOTTOM_PAD);

                        return (
                            <g>
                                {rows.map((rowTokens, rowIdx) => {
                                    const n = rowTokens.length;
                                    const totalW = (n - 1) * ZONE_STEP_X;
                                    const startX = cx - totalW / 2;
                                    const y = y0 - rowIdx * ZONE_ROW_GAP;

                                    return (
                                        <g key={`bottom-row-${rowIdx}`}>
                                            {rowTokens.map((t, j) => {
                                                const x = startX + j * ZONE_STEP_X;
                                                return (
                                                    <g key={t.id}>
                                                        {DEBUG_DOTS && <circle cx={x} cy={y} r={1.2} fill="#00f" />}
                                                        {renderPlanetText(t, x, y, "middle", houseNo)}
                                                    </g>
                                                );
                                            })}
                                        </g>
                                    );
                                })}
                            </g>
                        );
                    };

                    // ----------------------------
                    // Choose renderer
                    // ----------------------------
                    const renderPlanets = () => {
                        if (!tokens.length) return null;

                        if (zone === "right") return renderRightZoneCols();
                        if (zone === "left") return renderLeftZoneCols();
                        if (zone === "top") return renderTopZoneRow();
                        if (zone === "bottom") return renderBottomZoneRow();

                        // center zone (edge forced): still center stack
                        return renderCenterZoneRows();
                    };

                    return (
                        <g key={`poly-${polyId}`}>
                            {/* Optional debug geometry */}
                            {DEBUG_GEOM && (
                                <>
                                    <rect
                                        x={bb.minX}
                                        y={bb.minY}
                                        width={bb.w}
                                        height={bb.h}
                                        fill="none"
                                        stroke="#bbb"
                                        strokeDasharray="3 3"
                                        strokeWidth={0.6}
                                    />
                                    <circle cx={cx} cy={cy} r={1.8} fill="#d22" />
                                    <text
                                        x={cx}
                                        y={cy - 4}
                                        fontSize={10}
                                        fill="#d22"
                                        fontFamily={fontFamily}
                                        textAnchor="middle"
                                        dominantBaseline="alphabetic"
                                    >
                                        {polyId} / i={i}
                                    </text>
                                    <text
                                        x={cx}
                                        y={cy + 10}
                                        fontSize={10}
                                        fill="#d22"
                                        fontFamily={fontFamily}
                                        textAnchor="middle"
                                        dominantBaseline="alphabetic"
                                    >
                                        H={houseNo} tokens={tokens.length} zone={zone}
                                    </text>
                                </>
                            )}

                            {/* Planets */}
                            {renderPlanets()}
                        </g>
                    );
                })}
            </g>

            {/* Click-outside backdrop to dismiss pinned tooltip */}
            {interactive && clickedPlanet && (
                <rect
                    x={chartBB.minX - 20}
                    y={chartBB.minY - 20}
                    width={chartBB.w + 40}
                    height={chartBB.h + 40}
                    fill="transparent"
                    onClick={() => {
                        setClickedPlanet(null);
                        setHoveredPlanet(null);
                        setTooltip({ show: false, x: 0, y: 0, content: {} });
                    }}
                />
            )}
            {/* Interactive Tooltip */}
            {interactive && (tooltip.show || clickedPlanet) && tooltip.content.planet && (
                <g pointerEvents="none">
                    <rect
                        x={tooltip.x}
                        y={tooltip.y}
                        width={TOOLTIP_WIDTH}
                        height={TOOLTIP_HEIGHT}
                        rx={6}
                        fill={theme === "dark" ? "#333" : "#fff"}
                        stroke={theme === "dark" ? "#555" : "#ccc"}
                        strokeWidth={1}
                        filter="url(#tooltipShadow)"
                    />
                    <text
                        x={tooltip.x + TOOLTIP_WIDTH / 2}
                        y={tooltip.y + 18}
                        fontSize={12}
                        fontWeight="bold"
                        fill={planetColorsMap[tooltip.content.planet as Planet_xx] || "#ff9900"}
                        fontFamily={fontFamily}
                        textAnchor="middle"
                    >
                        {tooltip.content.planet}
                    </text>
                    <text
                        x={tooltip.x + TOOLTIP_WIDTH / 2}
                        y={tooltip.y + 35}
                        fontSize={10}
                        fill={theme === "dark" ? "#ccc" : "#555"}
                        fontFamily={fontFamily}
                        textAnchor="middle"
                    >
                        House {tooltip.content.house} · {tooltip.content.sign}
                    </text>
                    <text
                        x={tooltip.x + TOOLTIP_WIDTH / 2}
                        y={tooltip.y + 49}
                        fontSize={10}
                        fill={theme === "dark" ? "#aaa" : "#888"}
                        fontFamily={fontFamily}
                        textAnchor="middle"
                    >
                        {tooltip.content.rashi && `Sign ${tooltip.content.rashi} · `}{tooltip.content.degree}°
                    </text>
                </g>
            )}

            {/* Filter for tooltip shadow */}
            <defs>
                <filter id="tooltipShadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx={0} dy={2} stdDeviation={3} floodOpacity={0.3} />
                </filter>
            </defs>
        </>
    );
}
