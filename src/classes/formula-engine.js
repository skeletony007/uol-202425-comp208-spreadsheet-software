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
   * @param {FormulaType} formula
   */
  evaluate(formula) {
    const formulaValue = formula.getValue();
    const match = formulaValue.match(/^=([A-Z]+)(\d+)$/); // Formula is a single-cell reference (e.g. "E4")
    if (match) {
      const cellData = this.getTables()[0].getColumnById(match[1]).getCellById(match[2]).getData();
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
