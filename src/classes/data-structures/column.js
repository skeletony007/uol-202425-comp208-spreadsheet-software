class Column {
  /**
   * Used as a guess for sorting/comparison.
   *
   * NOT ENFORCED.
   *
   * @type {DataType}
   * @see {@link Column#setBestFitType}
   * @see {@link Column#getBestFitType}
   */
  #bestFitType;

  #cells = [];
  #spreadsheet;

  /**
   * @param {Cell[]} cells
   * @param {DataType} bestFitType Overall column data type for sorting/comparison
   */
  constructor(cells = [], bestFitType = TextType) {
    this.setCells(cells);
    this.setBestFitType(bestFitType);
  }

  getBestFitType() {
    return this.#bestFitType;
  }

  /**
   * Get all cells in this column, in order.
   *
   * Example:
   *
   * ```
   * ["<cell-1>", "<cell-2>", "<cell-3>", "<cell-4>", "<cell-5>"]
   * ```
   *
   * @returns {Cell[]} Cells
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
   * Get a cell using a Microsoft Excel-like row label (e.g. "1"). Labels start
   * from 1 (not 0), decimal, base 10.
   *
   * @param {string} label Row label
   * @returns {Cell} Specified cell
   */
  getCellByLabel(label) {
    return this.getCells()[parseInt(label) - 1];
  }

  /**
   * Finds compatible types common between column cells
   *
   * @returns {DataType[]}
   * @see {@link Cell#getCompatibleTypes}
   */
  getCompatibleTypes() {
    return this.getCells()
      .map((cell) => cell.getCompatibleTypes())
      .reduce((acc, dataTypes) => acc.filter((dataType) => dataTypes.includes(dataType)))
      .filter((dataType) => !(dataType == NullType || dataType == FormulaType));
  }

  /**
   * Specify the type of data in this column
   *
   * - Cannot be null data type.
   * - Cannot be formula data type.
   *
   * @param {DataType} dataType Best fit data type
   * @returns {this} Column
   * @see {@link Column#getCompatibleTypes}
   */
  setBestFitType(dataType) {
    if (dataType == NullType) {
      throw new Error("Best fit type cannot be null data type");
    }
    if (dataType == FormulaType) {
      throw new Error("Best fit type cannot be formula data type");
    }

    if (!this.getCompatibleTypes().includes(dataType)) {
      throw new Error(`Best fit type is not compatible with this column: ${dataType.getName()}`);
    }

    this.#bestFitType = dataType;

    return this;
  }

  /**
   * Injects this column into cells brokering upwards-hierarchy callbacks.
   *
   * @param {Cell[]} cells
   * @returns {this} Column
   * @see {@link Cell#setColumn}
   */
  setCells(cells) {
    this.#cells = cells.map((cell) => cell.setColumn(this));

    return this;
  }

  /**
   * Enable upwards-hierarchy callbacks.
   *
   * @param {Spreadsheet} spreadsheet Encapsulating spreadsheet
   * @returns {this} Column
   */
  setSpreadsheet(spreadsheet) {
    if (this.#spreadsheet) throw new Error("Columns can only be assigned a spreadsheet once");
    if (!(spreadsheet instanceof Spreadsheet)) throw new Error("Invalid spreadsheet");

    this.#spreadsheet = spreadsheet;

    return this;
  }
}
