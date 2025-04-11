import { Spreadsheet } from "./spreadsheet.js";

import { DependencyGraph } from "../dependency-graph/index.js";

/**
 *
 * @class
 * @classdesc A workbook contains some unique spreadsheets
 */
export class Workbook {
  // TODO: Change this to spreadsheetsByName
  #spreadsheets;
  #dependencyGraph = new DependencyGraph();

  /** @param {Spreadsheet[]} spreadsheets */
  constructor(spreadsheets = []) {
    this.setSpreadsheets(spreadsheets);
  }

  /** @returns {Spreadsheet[]} */
  getSpreadsheets() {
    return this.#spreadsheets;
  }

  /**
   * Sets new spreadsheets for this workbook
   *
   * Injects this cell into data types brokering upwards-hierarchy callbacks.
   *
   * @param {Spreadsheet[]} spreadsheets New spreadsheets
   * @returns {Workbook} Workbook
   * @see {@link Spreadsheet#setWorkbook}
   */
  setSpreadsheets(spreadsheets) {
    this.#spreadsheets = spreadsheets.map((spreadsheet) => spreadsheet.setWorkbook(this));

    return this;
  }

  /**
   * @returns {DependencyGraph}
   */
  getDependencyGraph() {
    return this.#dependencyGraph;
  }
}
