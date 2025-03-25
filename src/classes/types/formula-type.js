class FormulaType extends DataType {
  static typeName = "formula";
  static patterns = [/^\=.+$/];
  static rank = Infinity;

  static parse(value) {
    return new FormulaType(String(value));
  }

  /**
   * @param {FormulaType} formulaType FormulaType instance
   * @param {Set} visited All visited DataType instances during this evaluation (for DFS)
   * @returns {String} Formula result
   */
  static evaluate(formulaType, visited = new Set()) {
    if (visited.has(formulaType)) throw new Error(`DFS cycle found on ${this.getName()} ${formulaType.getValue()}`);
    const formulaTypeValue = formulaType.getValue();
    const spreadsheet = formulaType.getCell().getColumn().getSpreadsheet();

    const sumMatch = formulaTypeValue.match(/^=SUM\(([A-Z]+\d+):([A-Z]+\d+)\)$/);
    if (sumMatch) {
      const range = `${sumMatch[1]}:${sumMatch[2]}`;
      const labels = Spreadsheet.getCellLabelsInRange(range);

      let total = 0;
      for (const label of labels) {
        const refCell = spreadsheet.getCellByLabel(label);
        const refCellData = refCell.getData();

        if (refCellData instanceof FormulaType) {
          const value = FormulaType.evaluate(refCellData, visited.add(formulaType));
          total += isNaN(value) ? 0 : Number(value);
        } else {
          const value = refCellData.getValue();
          total += isNaN(value) ? 0 : Number(value);
        }
      }
      return total;
    }

    const singleMatch = formulaTypeValue.match(/^=([A-Z]+)(\d+)$/); // Formula is a single-cell reference (e.g. "E4")
    if (singleMatch) {
      const cellData = spreadsheet.getCellByLabel(`${singleMatch[1]}${singleMatch[2]}`).getData();
      switch (true) {
        case cellData instanceof FormulaType:
          return this.evaluate(cellData, visited.add(formulaType));

        default:
          return cellData.getValue();
      }
    } else throw new Error(`Could not evaluate formula: ${formulaTypeValue}`);
  }

  /**
   * @param {FormulaType} formulaType FormulaType instance
   * @returns {Set} Set of all labels referenced by formula
   */
  getReferencedCells(formulaType) {
    const formulaTypeValue = formulaType.getValue();
    const cell = this.getCell();
    const spreadsheet = cell.getColumn().getSpreadsheet();
    const refs = new Set();

    const sumMatch = formulaTypeValue.match(/^=SUM\(([A-Z]+\d+):([A-Z]+\d+)\)$/);
    if (sumMatch) {
      const range = `${sumMatch[1]}:${sumMatch[2]}`;
      const labels = Spreadsheet.getCellLabelsInRange(range);
      for (const label of labels) {
        refs.add(spreadsheet.getCellByLabel(label));
      }
      return refs;
    }

    const singleMatch = formulaTypeValue.match(/^=([A-Z]+)(\d+)$/);
    if (singleMatch) {
      const refCell = spreadsheet.getCellByLabel(`${singleMatch[1]}${singleMatch[2]}`);
      if (refCell) refs.add(refCell);
      return refs;
    }

    return refs;
  }
}
