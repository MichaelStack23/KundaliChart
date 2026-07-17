import { HousePolygon, HOUSES_xx, type Point } from "../common/types";

function polygonBBoxCenter(points: Point[]): Point {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }

  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
}

/**
 * Polygon centroid using the standard shoelace formula.
 * Works for convex polygons (your case) and most simple polygons.
 * If polygon area is ~0 (degenerate), we fall back to bbox center.
 */
function polygonCentroid(points: Point[]): Point {
  if (points.length < 3) return polygonBBoxCenter(points);

  let area2 = 0; // 2 * area
  let cx = 0;
  let cy = 0;

  for (let i = 0; i < points.length; i++) {
    const p0 = points[i];
    const p1 = points[(i + 1) % points.length];
    const cross = p0.x * p1.y - p1.x * p0.y;

    area2 += cross;
    cx += (p0.x + p1.x) * cross;
    cy += (p0.y + p1.y) * cross;
  }

  // If area is zero or extremely tiny, fallback
  if (Math.abs(area2) < 1e-9) return polygonBBoxCenter(points);

  const factor = 1 / (3 * area2);
  return { x: cx * factor, y: cy * factor };
}


/**
 * Static polygon geometry (never changes)
 * Order is aligned with Houses indices 0..11.
 */
export const NORTH_HOUSEPOLYGONS: HousePolygon[] = [
  { id: HOUSES_xx[0], points: [{ x: 100, y: 225 }, { x: 200, y: 300 }, { x: 300, y: 225 }, { x: 200, y: 150 }] },
  { id: HOUSES_xx[1], points: [{ x: 100, y: 225 }, { x: 0, y: 300 }, { x: 200, y: 300 }] },
  { id: HOUSES_xx[2], points: [{ x: 0, y: 150 }, { x: 0, y: 300 }, { x: 100, y: 225 }] },
  { id: HOUSES_xx[3], points: [{ x: 0, y: 150 }, { x: 100, y: 225 }, { x: 200, y: 150 }, { x: 100, y: 75 }] },
  { id: HOUSES_xx[4], points: [{ x: 0, y: 0 }, { x: 0, y: 150 }, { x: 100, y: 75 }] },
  { id: HOUSES_xx[5], points: [{ x: 0, y: 0 }, { x: 100, y: 75 }, { x: 200, y: 0 }] },
  { id: HOUSES_xx[6], points: [{ x: 100, y: 75 }, { x: 200, y: 150 }, { x: 300, y: 75 }, { x: 200, y: 0 }] },
  { id: HOUSES_xx[7], points: [{ x: 200, y: 0 }, { x: 300, y: 75 }, { x: 400, y: 0 }] },
  { id: HOUSES_xx[8], points: [{ x: 300, y: 75 }, { x: 400, y: 150 }, { x: 400, y: 0 }] },
  { id: HOUSES_xx[9], points: [{ x: 300, y: 75 }, { x: 200, y: 150 }, { x: 300, y: 225 }, { x: 400, y: 150 }] },
  { id: HOUSES_xx[10], points: [{ x: 300, y: 225 }, { x: 400, y: 300 }, { x: 400, y: 150 }] },
  { id: HOUSES_xx[11], points: [{ x: 300, y: 225 }, { x: 200, y: 300 }, { x: 400, y: 300 }] },
];

/**
 * Static rashi-number label positions (never changes)
 * Same index as Houses.
 */
export const NORTH_RASHI_NO_POS: Point[] = [
  { x: 195, y: 140 },    //"House01"
  { x: 97, y: 65 },      //"House02"
  { x: 75, y: 78 },      //"House03"
  { x: 180, y: 152 },    //"House04"
  { x: 75, y: 227 },     //"House05"
  { x: 95, y: 245 },     //"House06"
  { x: 195, y: 170 },    //"House07"
  { x: 295, y: 245 },    //"House08"
  { x: 315, y: 227 },    //"House09"
  { x: 210, y: 152 },    //"House10"
  { x: 315, y: 77 },     //"House11"
  { x: 295, y: 65 },     //"House12"
];

/**
 * Static polygon centers (never changes)
 * Same index as POLY_IDS.
 */

export const NORTH_HOUSEPOLY_CENTERS: Point[] =
  NORTH_HOUSEPOLYGONS.map((p) => polygonCentroid(p.points));

export const NORTH_HOUSEPOLY_CENTERS_BBOX: Point[] =
  NORTH_HOUSEPOLYGONS.map((p) => polygonBBoxCenter(p.points));

  /**
 * Maps each rashi-label position index to the polygon center index where
 * number-mode value markers should be drawn.
 *
 * NORTH_RASHI_NO_POS contains manually tuned label positions near chart
 * intersections, while NORTH_HOUSEPOLY_CENTERS contains visual polygon centers.
 * Their array indexes are not visually aligned, so number markers need this
 * fixed layout bridge.
 */
export const NUMBER_MARKER_CENTER_INDEX_BY_RASHI_POS_INDEX = [
  6,
  5,
  4,
  3,
  2,
  1,
  0,
  11,
  10,
  9,
  8,
  7,
] as const;
