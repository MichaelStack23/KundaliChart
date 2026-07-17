import React from "react";
import type { RashiNo_xx, HouseNo_xx, ChartPlanetToken, Point, HouseTextZone } from "../common/types";
import { BASE_FONT_SIZE, BASE_PADDING, CENTER_ZONE_LINE_GAP, CENTER_ZONE_ROW_CAPS, DEFAULT_NORTH_HOUSE_NUMBER_COLORS, HOUSE_TEXT_ZONE_BY_INDEX, LEFT_ZONE_COL_CAPS, LEFT_ZONE_COL_INSET, LEFT_ZONE_LINE_GAP, OUTER_TOP_PAD, RIGHT_ZONE_COL_CAPS, RIGHT_ZONE_COL_INSET, RIGHT_ZONE_LINE_GAP, SUP_FONT_MIN, SUP_FONT_SCALE, SUP_RAISE_SCALE, SUP_X_SHIFT, TOP_ZONE_ROW_CAPS, ZONE_ROW_GAP, ZONE_STEP_X, type NorthChartGeometry } from "./types";
import { HOUSES_xx } from "../common/types";
import type { ChartMode } from "./NorthIndianChart";
import { NUMBER_MARKER_CENTER_INDEX_BY_RASHI_POS_INDEX } from "./northChartStaticGeometry";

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

function estimateLineHeight(fontSize: number) {
    return Math.round(fontSize * 1.18);
}

function offsetXTowardRightEdge(x: number, dx = 2) {
    return x + dx; // outward right
}
function offsetXTowardLeftEdge(x: number, dx = 2) {
    return x - dx; // outward left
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
}: {
    t: ChartPlanetToken;
    showFull: boolean;
    baseFont: number;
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
    numberValuesByHouse?: Partial<Record<HouseNo_xx, number>>;
    showRashiNumbers?: boolean;
    showFullPlanetNames?: boolean; // used later
    fontFamily?: string;
    rashiNumberColors?: Partial<Record<RashiNo_xx, string>>;
};

function getNumberModeColor(total: number) {
    if (total >= 5) return "#f58b5a";
    if (total === 4) return "#69c5b6";
    return "#55a7d4";
}

export function NorthChartOverlay({
    geom,
    mode = "rashi",
    numberValuesByHouse,
    showRashiNumbers = true,
    showFullPlanetNames = false, // not used yet
    fontFamily = "system-ui, -apple-system, Segoe UI, Roboto, Arial",
    rashiNumberColors,
}: NorthChartOverlayProps) {
    const baseFont = BASE_FONT_SIZE;
    const pad = BASE_PADDING;
    const lineH = estimateLineHeight(baseFont);

    // Chart bbox (outer-most bounds)
    const chartBB = bbox(geom.houses.flatMap((h) => h.points));

    // Bottom anchor (can later move to types.ts if you want)
    const OUTER_BOTTOM_PAD = 10;

    const houseNumberColorMap = { ...DEFAULT_NORTH_HOUSE_NUMBER_COLORS, ...(rashiNumberColors ?? {}) };

    return (
        <>
            {/* Rashi Numbers / prepared numeric values */}
            {showRashiNumbers &&
                HOUSES_xx.map((houseNo, i) => {
                    const rashiNo = geom.houseMap[houseNo].rashiNo_xx; // ✅ from forced-12 map
                    const pt = geom.rashiNoPos[i];                   // ✅ rashi number position

                    if (mode === "number") {
                        const markerCenterIndex = NUMBER_MARKER_CENTER_INDEX_BY_RASHI_POS_INDEX[i];

                        const markerPt = geom.houseCenters[markerCenterIndex] ?? pt;
                        const total = numberValuesByHouse?.[houseNo] ?? 0;
                        const circleRadius = baseFont * 0.85;

                        return (
                            <g key={`number-house-${houseNo}`}>
                                <text
                                    x={pt.x}
                                    y={pt.y}
                                    fontSize={baseFont}
                                    fill={houseNumberColorMap?.[rashiNo] ?? "#3f13d2"}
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
                    const rashiNo = geom.houseMap[houseNo].rashiNo_xx; // ✅ from forced-12 map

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

                                                        <text
                                                            x={x}
                                                            y={y}
                                                            fontSize={BASE_FONT_SIZE}
                                                            fill={t.color}
                                                            fontFamily={fontFamily}
                                                            dominantBaseline="middle"
                                                            textAnchor="middle"
                                                        >
                                                            <PlanetText t={t} showFull={showFullPlanetNames} baseFont={BASE_FONT_SIZE} />
                                                        </text>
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

                                                        <text
                                                            x={textX}
                                                            y={y}
                                                            fontSize={BASE_FONT_SIZE}
                                                            fill={t.color}
                                                            fontFamily={fontFamily}
                                                            dominantBaseline="middle"
                                                            textAnchor="end"
                                                        >
                                                            <PlanetText t={t} showFull={showFullPlanetNames} baseFont={BASE_FONT_SIZE} />
                                                        </text>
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

                                                        <text
                                                            x={textX}
                                                            y={y}
                                                            fontSize={BASE_FONT_SIZE}
                                                            fill={t.color}
                                                            fontFamily={fontFamily}
                                                            dominantBaseline="middle"
                                                            textAnchor="start"
                                                        >
                                                            <PlanetText t={t} showFull={showFullPlanetNames} baseFont={BASE_FONT_SIZE} />
                                                        </text>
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
                                                        <text
                                                            x={x}
                                                            y={y}
                                                            fontSize={baseFont}
                                                            fill={t.color}
                                                            fontFamily={fontFamily}
                                                            dominantBaseline="middle"
                                                            textAnchor="middle"
                                                        >
                                                            <PlanetText t={t} showFull={showFullPlanetNames} baseFont={baseFont} />
                                                        </text>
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
                                                        <text
                                                            x={x}
                                                            y={y}
                                                            fontSize={baseFont}
                                                            fill={t.color}
                                                            fontFamily={fontFamily}
                                                            dominantBaseline="middle"
                                                            textAnchor="middle"
                                                        >
                                                            <PlanetText t={t} showFull={showFullPlanetNames} baseFont={baseFont} />
                                                        </text>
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
        </>
    );
}
