import React from "react";
import type { NorthChartGeometry } from "./types";

function pointsToString(points: { x: number; y: number }[]) {
  return points.map((p) => `${p.x},${p.y}`).join(" ");
}

export type NorthChartFrameProps = {
  geom: NorthChartGeometry;
  stroke?: string;
  strokeWidth?: number;
  fill?: string; // e.g. "url(#grad)" or "white"
};

export function NorthChartFrame({
  geom,
  stroke = "#e37b2d",
  strokeWidth = 1,
  fill = "white",
}: NorthChartFrameProps) {
  return (
    <>
      {geom.houses.map((h) => (
        <polygon
          key={h.id}
          points={pointsToString(h.points)}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      ))}
    </>
  );
}
