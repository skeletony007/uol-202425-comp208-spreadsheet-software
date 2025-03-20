/**
 *
 * @class
 * @classdesc All the spreadsheets are in the formula engine
 */
class FormulaEngine {
  /** @param {Spreadsheet[]} spreadsheets */
  constructor(spreadsheets = []) {
    this.setSpreadsheets(spreadsheets);
  }

  getSpreadsheets() {
    return this.spreadsheets;
  }

  setSpreadsheets(spreadsheets) {
    this.spreadsheets = spreadsheets;

    return this;
  }

  /**
   * @param {FormulaType} formula
   */
  evaluate(formula) {
    const formulaValue = formula.getValue();
    const match = formulaValue.match(/^=([A-Z]+)(\d+)$/); // Formula is a single-cell reference (e.g. "E4")
    if (match) {
      const cellData = this.getSpreadsheets()[0].getCellByLabel(`${match[1]}${match[2]}`).getData();
      switch (true) {
        case cellData instanceof FormulaType:
          return this.evaluate(cellData);

        default:
          return cellData.getValue();
      }
    } else {
      return `Could not evaluate formula: ${formulaValue}`;
    }
  }
}
