class Column {
  /**
   * NOT ENFORCED, used as a guess for sorting.
   * The user can select what type of data they meant to enter.
   * bestFitType cannot be formula data type
   */
  #bestFitType;

  #cells = [];
  #spreadsheet;

  /**
   * @param {Cell[]} cells
   * @param {DataType} bestFitType Overall column data type
   */
  constructor(cells = [], bestFitType = TextType) {
    this.setCells(cells);
    this.setBestFitType(bestFitType);
  }

  getBestFitType() {
    return this.#bestFitType;
  }

  /**
   * @returns {Cell[]}
   */
  getCells() {
    return this.#cells;
  }

  /**
   * @returns {Spreadsheet}
   */
  getSpreadsheet() {
    if (!this.#spreadsheet) throw new Error(`${this.constructor.name} does not belong to a ${Spreadsheet.name}`);

    return this.#spreadsheet;
  }

  /**
   * @param {string} label Microsoft Excel-like column address (e.g. EASY)
   * @returns {Cell}
   */
  getCellByLabel(label) {
    return this.getCells()[parseInt(label) - 1];
  }

  getCompatibleTypes() {
    return this.getCells()
      .map((cell) => cell.getCompatibleTypes())
      .reduce((acc, dataTypes) => acc.filter((dataType) => dataTypes.includes(dataType)))
      .filter((dataType) => !(dataType == NullType || dataType == FormulaType));
  }

  setBestFitType(dataType) {
    if (dataType == NullType) {
      throw new Error("Best fit type should not be null data type");
    }
    if (dataType == FormulaType) {
      throw new Error("Best fit type should not be formula data type");
    }

    if (!this.getCompatibleTypes().includes(dataType)) {
      throw new Error(`Best fit type is not compatible with this column: ${dataType.getName()}`);
    }

    this.#bestFitType = dataType;

    return this;
  }

  /**
   * @param {Cell[]} cells
   */
  setCells(cells) {
    this.#cells = cells.map((cell) => cell.setColumn(this));

    return this;
  }

  /**
   * @param {Spreadsheet} spreadsheet The Spreadsheet instance encapsulating this Column
   * @returns {Column} This Column instance
   */
  setSpreadsheet(spreadsheet) {
    if (this.#spreadsheet)
      throw new Error(`${this.constructor.name} instances can only be assigned a ${Spreadsheet.name} once`);
    if (!(spreadsheet instanceof Spreadsheet)) throw new Error(`Invalid ${Spreadsheet.name}`);

    this.#spreadsheet = spreadsheet;

    return this;
  }
}
