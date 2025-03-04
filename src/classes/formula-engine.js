/**
 *
 * @class
 * @classdesc All the spreadsheet tables are in the formula engine
 */
class FormulaEngine {
  /** @param {Table[]} tables */
  constructor(tables = []) {
    this.setTables(tables);
  }

  getTables() {
    return this.tables;
  }

  setTables(tables) {
    this.tables = tables;

    return this;
  }

  /**
   * @param {string} formula
   */
  evaluate(formula) {
    let match;
    let result;

    match = formula.match(/^=([A-Z]+)(\d+)$/); // Formula is a single-cell reference (e.g. "E4")
    if (match) {
      result = this.getTables()[0].getColumnById(match[1]).getCellById(match[2]).getData().getValue();
    } else {
      result = formula;
    }

    return result;
  }
}
