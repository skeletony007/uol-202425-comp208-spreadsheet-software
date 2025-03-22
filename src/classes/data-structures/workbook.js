/**
 *
 * @class
 * @classdesc A workbook contains one or more spreadsheets
 */
class Workbook {
  #spreadsheets;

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
   * @param {any} spreadsheets New spreadsheets
   * @returns {Workbook} This Workbook instance
   */
  setSpreadsheets(spreadsheets) {
    this.#spreadsheets = spreadsheets.map((spreadsheet) => spreadsheet.setWorkbook(this));

    return this;
  }
}
