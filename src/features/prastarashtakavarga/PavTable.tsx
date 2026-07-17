import React from "react";
import { RashiFullNames_xx } from "../../charts/common";
import { PAV_RASHI_COLUMNS } from "./pavConstants";
import type { PavTableViewModel } from "./pavTypes";
import "./Prastarashtakavarga.css";

export function PavTable({ viewModel }: { viewModel: PavTableViewModel }) {
  return (
    <section className="pavTable" aria-label={`${viewModel.title} table`}>
      <h2>
        {viewModel.title} <span>Natal House: {viewModel.natalHouse}</span>
      </h2>

      <div className="pavTableScroll">
        <table>
          <thead>
            <tr>
              <th>Contributor</th>
              {PAV_RASHI_COLUMNS.map((column) => (
                <th key={column.rashiNo} title={RashiFullNames_xx[column.rashiNo]}>
                  {column.shortName}
                </th>
              ))}
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {viewModel.rows.map((row) => (
              <tr key={row.planetId}>
                <td>{row.planetName}</td>
                {PAV_RASHI_COLUMNS.map((column, index) => (
                  <td key={column.rashiNo}>{row.values[index]}</td>
                ))}
                <td>{row.rowTotal}</td>
              </tr>
            ))}
            <tr className="totalRow">
              <td>Total</td>
              {PAV_RASHI_COLUMNS.map((column) => (
                <td key={column.rashiNo}>{viewModel.columnTotals[column.rashiNo]}</td>
              ))}
              <td>{viewModel.grandTotal}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
