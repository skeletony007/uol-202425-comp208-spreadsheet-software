/**
 *
 * @class
 * @classdesc A workbook contains some unique spreadsheets
 */
class Workbook {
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
   * Side effect: Injects this Workbook instance into all spreadsheets brokering
   * spreadsheet-to-spreadsheet communication.
   *
   * @param {Spreadsheet[]} spreadsheets New spreadsheets
   * @returns {Workbook} This Workbook instance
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
