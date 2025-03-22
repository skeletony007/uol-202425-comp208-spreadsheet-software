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

    const match = formulaTypeValue.match(/^=([A-Z]+)(\d+)$/); // Formula is a single-cell reference (e.g. "E4")
    if (match) {
      const cellData = formulaType
        .getCell()
        .getColumn()
        .getSpreadsheet()
        .getCellByLabel(`${match[1]}${match[2]}`)
        .getData();
      switch (true) {
        case cellData instanceof FormulaType:
          return this.evaluate(cellData, visited.add(formulaType));

        default:
          return cellData.getValue();
      }
    } else throw new Error(`Could not evaluate formula: ${formulaTypeValue}`);
  }
}
