class FormulaType extends DataType {
  static typeName = "formula";
  static patterns = [/^\=.+$/];
  static rank = Infinity;

  static parse(value) {
    return new FormulaType(String(value));
  }

  /**
   * @param {FormulaType} formulaType FormulaType instance
   * @returns {String} Formula result
   */
  static evaluate(formulaType) {
    if (formulaType.getWorkbook() == null)
      throw new Error(`Cannot call ${this.evaluate.name} without setting a ${Workbook.name} first`);

    const formulaTypeValue = formulaType.getValue();

    const match = formulaTypeValue.match(/^=([A-Z]+)(\d+)$/); // Formula is a single-cell reference (e.g. "E4")
    if (match) {
      const cellData = formulaType
        .getWorkbook()
        .getSpreadsheets()[0]
        .getCellByLabel(`${match[1]}${match[2]}`)
        .getData();
      switch (true) {
        case cellData instanceof FormulaType:
          return this.evaluate(cellData);

        default:
          return cellData.getValue();
      }
    } else throw new Error(`Could not evaluate formula: ${formulaTypeValue}`);
  }
}
