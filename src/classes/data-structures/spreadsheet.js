import { Cell } from "./cell.js";
import { Workbook } from "./workbook.js";
import { Column } from "./column.js";

export class Spreadsheet {
  static style = {
    boldHTMLButtonElement: {
      fontWeight: "bold",
    },
    italicHTMLButtonElement: {
      fontWeight: "bold",
      fontStyle: "italic",
    },
    tabHTMLButtonElement: {
      backgroundColor: "inherit",
      border: "none",
      outline: "none",
      cursor: "pointer",
      padding: "14px 16px",
      transition: "0.3s",
    },
    insertChartMenuHTMLDivElement: {
      display: "none",
      position: "fixed",
      top: "20%",
      left: "50%",
      transform: "translate(50%, -20%)",
      padding: "1rem",
      background: "white",
      border: "1px solid #ccc",
      zIndex: "1000",
    },
  };

  /**
   * Used as a name label in the workbook.
   *
   * @type{string} The name of this spreadsheet
   * @see {@link Spreadsheet#setName}
   * @see {@link Spreadsheet#getName}
   */
  #name;

  #columns;
  #workbook;

  /**
   * @type{Cell[]} The list of all currently selected cells
   * @see {@link Spreadsheet#setSelectedCells}
   * @see {@link Spreadsheet#getSelectedCells}
   */
  #selectedCells = [];
  #selectedCellsRange;

  #htmlTableElement;
  #formulaBarHTMLInputElement;
  #selectionBarHTMLInputElement;
  #tabHTMLButtonElement;

  #columnIndexByColumn = new Map();
  #boldHTMLButtonElement;
  #italicHTMLButtonElement;

  #generateChartButtonElement;
  #chartTitleInputElement;
  #labelRangeInputElement;
  /* Bar/Line/pie, etc. **/
  #chartTypeHTMLSelectElement;
  #valueRangeInputElement;
  #insertChartHTMLButtonElement;
  #insertChartMenuHTMLDivElement;

  #exportHTMLButtonElement;
  #colorHTMLButtonElement;
  #backgroundColorHTMLButtonElement;

  #chartContainerElement;
  #chartImgElement;

  static columnIndexByLabel = new Map(); // shared cache column index by label populated as they are found
  static columnLabelByIndex = new Map(); // shared cache column label by index populated as they are found

  /**
   * Structure for array parameter:
   *
   * ```js
   * array = [
   *   ["A1", "B1", ...],
   *   ["A2", "B2", ...],
   *   ...
   * ];
   * ```
   *
   * - Rows with a different number of columns are expanded with null data type.
   *
   * @param {string} name The name for this spreadsheet
   * @param {[][]} array The two dimensional array
   */
  constructor(name = "", array = []) {
    const columns = [];
    const columnCount = array.reduce((max, tableElement) => Math.max(max, tableElement.length), 0);

    for (let i = 0; i < columnCount; i++) {
      const column = new Column(
        array.map((row) => {
          const value = i < row.length ? row[i] : "";
          return new Cell(
            Cell.getAvailableTypes()
              .filter((dataType) => dataType.test(value))
              .sort((a, b) => b.getRank() - a.getRank())[0]
              .parse(value),
          );
        }),
      );

      columns.push(column.setBestFitType(column.getCompatibleTypes().sort((a, b) => b.getRank() - a.getRank())[0]));
    }

    this.setName(name);
    this.#setColumns(columns);
  }

  /**
   * @param {number} index Column index (0 based)
   * @returns {string} Column label e.g. "A" or "AC"
   */
  static getColumnLabelByIndex(index) {
    const columnLabelByIndex = Spreadsheet.columnLabelByIndex;

    if (columnLabelByIndex.has(index)) {
      return columnLabelByIndex.get(index);
    }

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let label = "";
    for (let quotient = index; quotient >= 0; quotient = Math.floor(quotient / 26) - 1) {
      label = alphabet[quotient % 26] + label;
    }

    columnLabelByIndex.set(index, label);
    Spreadsheet.columnIndexByLabel.set(label, index);

    return label;
  }

  /**
   * Get a column array index using a Microsoft Excel-like column label (e.g.
   * "A" or "AC"). Labels start from "A" and are base 26 with the alphabet
   * digits: "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
   * "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", and "Z".
   *
   * @param {string} label Column label
   * @returns {number} Column array index
   */
  static getColumnIndexByLabel(label) {
    const columnIndexByLabel = Spreadsheet.columnIndexByLabel;

    if (columnIndexByLabel.has(label)) {
      return columnIndexByLabel.get(label);
    }

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let index = 0;
    for (let i = 0; i < label.length; i++) {
      index *= 26;
      index += alphabet.indexOf(label.charAt(i)) + 1;
    }
    index--;

    columnIndexByLabel.set(label, index);
    Spreadsheet.columnLabelByIndex.set(index, label);

    return index;
  }

  /**
   * Get cells using a range e.g. "A1:B2" where "A1" labels the start of the range
   * and "B2" labels the end.
   *
   * @param {string} range Cell range
   * @returns {string[]} Cell labels included in the range
   * @see {@link Spreadsheet.getColumnIndexByLabel}
   */
  static getCellLabelsInRange(range) {
    const match = range.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/);

    if (!match) {
      throw new Error(`Parameter is not a cell range: ${range}`);
    }
    // Trim off full match at start
    const [, startColumnLabel, startRowLabel, endColumnLabel, endRowLabel] = match;

    const startRowIndex = Math.min(parseInt(startRowLabel), parseInt(endRowLabel)) - 1;
    const endRowIndex = Math.max(parseInt(startRowLabel), parseInt(endRowLabel)) - 1;
    const startColumnIndex = Spreadsheet.getColumnIndexByLabel(startColumnLabel);
    const endColumnIndex = Spreadsheet.getColumnIndexByLabel(endColumnLabel);

    //const includedLabels = Array((endRowIndex - startRowIndex + 1) * (endColumnIndex - startColumnIndex + 1));
    const includedLabels = [];
    let i = 0;
    for (let column = startColumnIndex; column <= endColumnIndex; column++) {
      for (let row = startRowIndex; row <= endRowIndex; row++) {
        includedLabels.push(`${Spreadsheet.getColumnLabelByIndex(column)}${row + 1}`);
        i++;
      }
    }

    return includedLabels;
  }

  /**
   * Get the name for this spreadsheet.
   *
   * @returns {this} Spreadsheet
   */
  getName() {
    return this.#name;
  }

  /**
   * Get all column in this spreadsheet, in order.
   *
   * Example:
   *
   * ```
   * ["<column-1>", "<column-2>", "<column-3>", "<column-4>", "<column-5>"]
   * ```
   *
   * @returns {Column[]} Columns
   */
  #getColumns() {
    return this.#columns;
  }

  /**
   * @returns {Workbook}
   */
  getWorkbook() {
    if (!this.#workbook) throw new Error(`${this.constructor.name} does not belong to a ${Workbook.name}`);

    return this.#workbook;
  }

  getCellByLabel(label) {
    const match = label.match(/^([A-Z]+)(\d+)$/);

    if (!match) {
      throw new Error(`Parameter is not a cell label: ${label}`);
    }

    return this.#getColumnByLabel(match[1]).getCellByLabel(match[2]);
  }

  /**
   * @param {string} label Column label e.g. "A" or "AC"
   * @returns {Column}
   */
  #getColumnByLabel(label) {
    return this.#getColumns()[Spreadsheet.getColumnIndexByLabel(label)];
  }

  /**
   * @returns {Cell[]} All selected cells
   */
  getSelectedCells() {
    return this.#selectedCells;
  }

  /**
   * Injects this spreadsheet into columns brokering upwards-hierarchy callbacks.
   *
   * @param {Column[]} columns
   * @returns {this} Spreadsheet
   * @see {@link Column#setSpreadsheet}
   */
  #setColumns(columns) {
    // TODO: Spreadsheet#renderHTMLTableElement
    for (let i = 0; i < columns.length; i++) {
      const column = columns[i];
      this.#setColumnIndexByColumn(this.getColumnIndexByColumn().set(column, i));
      column.setSpreadsheet(this);
    }
    this.#columns = columns;

    return this;
  }

  /**
   * @param {Map<Column, number>} columnIndexByColumn
   */
  getColumnIndexByColumn() {
    return this.#columnIndexByColumn;
  }

  /**
   * Enable upwards-hierarchy callbacks.
   *
   * @param {Workbook} workbook Encapsulating workbook
   * @returns {this} Spreadsheet
   */
  setWorkbook(workbook) {
    if (this.#workbook)
      throw new Error(`${this.constructor.name} instances can only be assigned a ${Workbook.name} once`);
    if (!(workbook instanceof Workbook)) throw new Error(`Invalid ${Workbook.name}`);

    this.#workbook = workbook;

    return this;
  }

  /**
   * Set the name for this spreadsheet.
   *
   * @returns {this} Spreadsheet
   */
  setName(name) {
    this.#name = name;

    return this;
  }

  /**
   * @param {Cell[]} cells The list of all currently selected cells
   * @param {string} range Cell range
   * @returns {this} This spreadsheet
   */
  setSelectedCells(cells, range = "") {
    this.#setSelectedCellsRange(range);

    this.#selectedCells.forEach((cell) => {
      cell.getHTMLTableCellElement().classList.remove("selected-cell");
      cell.getHTMLTableCellElement().style.backgroundColor = cell.getBackgroundColor();
    });

    cells.forEach((cell) => {
      if (!(cell instanceof Cell)) throw new Error(`Invalid value for cell data type: ${cell}`);

      cell.getHTMLTableCellElement().classList.add("selected-cell");
      cell.getHTMLTableCellElement().style.backgroundColor = "rgba(100, 150, 255, 0.3)";
    });

    this.#selectedCells = cells;
    return this;
  }

  /**
   * WARNING: Does not atually set the cells as selected. This ONLY updates the cache.
   *
   * A range e.g. "A1:B2" where "A1" labels the start of the range
   * and "B2" labels the end.
   *
   * @param {string} range Cell range
   * @returns {this} Spreadsheet
   */
  #setSelectedCellsRange(range) {
    this.#selectedCellsRange = range;
    return this;
  }

  /**
   * A range e.g. "A1:B2" where "A1" labels the start of the range
   * and "B2" labels the end.
   *
   * @returns {string} range Cell range
   */
  #getSelectedCellsRange() {
    return this.#selectedCellsRange;
  }

  /**
   * Call this when an input field in the UI is used for this cell.
   *
   * 1. Guesses the best fit data type using [data type ranks]({@link DataType.getRank});
   * 2. Renders cell with new data parsed from UI input text.
   *
   * @param {string} text Text content input into cell
   * @returns Spreadsheet
   */
  #inputSelection(labelRange) {
    this.setSelectedCells(
      Spreadsheet.getCellLabelsInRange(labelRange).map((label) => this.getCellByLabel(label)),
      labelRange,
    );
    this.#renderSelectionBar();

    return this;
  }

  /**
   * Render the selection bar for with this spreadsheet.
   *
   * @returns {this} Spreadsheet
   */
  #renderSelectionBar() {
    const htmlInputElement = this.getSelectionBarHTMLInputElement();
    htmlInputElement.value = this.#getSelectedCellsRange();

    return this;
  }

  #renderTabButton() {
    const htmlTabButtonElement = this.getTabHTMLButtonElement();
    htmlTabButtonElement.textContent = this.getName();

    return this;
  }

  /**
   * @param {Map<Column, number>} columnIndexByColumn
   * @returns {this} This spreadsheet
   */
  #setColumnIndexByColumn(columnIndexByColumn) {
    if (!(columnIndexByColumn instanceof Map)) throw Error("Parameter must be a map");
    this.#columnIndexByColumn = columnIndexByColumn;

    return this;
  }

  /**
   * Lazily load the <table> element for this spreadsheet.
   *
   * @returns {HTMLTableElement} A standard <table> element
   */
  getHTMLTableElement() {
    const htmlTableElement = this.#htmlTableElement;
    return htmlTableElement == null ? this.#createHTMLTableElement() : htmlTableElement;
  }

  /**
   * Lazily load the formula bar <input> element for this spreadsheet.
   *
   * @returns {HTMLInputElement} A standard <input> element
   */
  getFormulaBarHTMLInputElement() {
    const formulaBarHTMLInputElement = this.#formulaBarHTMLInputElement;
    return formulaBarHTMLInputElement == null ? this.createFormulaBarHTMLInputElement() : formulaBarHTMLInputElement;
  }

  getInsertChartHTMLButtonElement() {
    const htmlButtonElement = this.#insertChartHTMLButtonElement;
    return htmlButtonElement == null ? this.#createInsertChartHTMLButtonElement() : htmlButtonElement;
  }

  #getInsertChartMenuHTMLDivElement() {
    const htmlButtonElement = this.#insertChartMenuHTMLDivElement;
    return htmlButtonElement == null ? this.#createInsertChartMenuHTMLDivElement() : htmlButtonElement;
  }

  /**
   * Lazily load the selection bar <input> element for this spreadsheet.
   *
   * @returns {HTMLInputElement} A standard <input> element
   */
  getSelectionBarHTMLInputElement() {
    const selectionBarHTMLInputElement = this.#selectionBarHTMLInputElement;
    return selectionBarHTMLInputElement == null
      ? this.createSelectionBarHTMLInputElement()
      : selectionBarHTMLInputElement;
  }

  /**
   * Lazily load the bold <button> element for this cell.
   *
   * @returns {HTMLButtonElement} A standard <button> element */
  getBoldHTMLButtonElement() {
    const boldHTMLButtonElement = this.#boldHTMLButtonElement;
    return boldHTMLButtonElement == null ? this.#createBoldHTMLButtonElement() : boldHTMLButtonElement;
  }

  /**
   * Lazily load the bold <button> element for this cell.
   *
   * @returns {HTMLButtonElement} A standard <button> element */
  getItalicHTMLButtonElement() {
    const italicHTMLButtonElement = this.#italicHTMLButtonElement;
    return italicHTMLButtonElement == null ? this.#createItalicHTMLButtonElement() : italicHTMLButtonElement;
  }

  /** @returns {HTMLButtonElement} A standard <button> element*/
  getTabHTMLButtonElement() {
    const tabHTMLButtonElement = this.#tabHTMLButtonElement;
    return tabHTMLButtonElement == null ? this.#createTabHTMLButtonElement() : tabHTMLButtonElement;
  }

  /**
   * Lazily load the generate chart button element for this spreadsheet.
   *
   * @returns {HTMLButtonElement} A standard <button> element */
  #getGenerateChartHTMLButtonElement() {
    const generateChartButtonElement = this.#generateChartButtonElement;
    return generateChartButtonElement == null ? this.#createGenerateChartButtonElement() : generateChartButtonElement;
  }

  /**
   * Lazily load the chart title input element for this spreadsheet.
   *
   * @returns {HTMLButtonElement} A standard <input> element */
  #getChartTitleHTMLInputElement() {
    const chartTitleInputElement = this.#chartTitleInputElement;
    return chartTitleInputElement == null ? this.#createchartTitleInputElement() : chartTitleInputElement;
  }

  /**
   * Lazily load the label range input element for this spreadsheet.
   *
   * @returns {HTMLInputElement} A standard <input> element */
  #getLabelRangeHTMLInputElement() {
    const labelRangeInputElement = this.#labelRangeInputElement;
    return labelRangeInputElement == null ? this.#createLabelRangeInputElement() : labelRangeInputElement;
  }

  /**
   * Lazily load the chart-type input element for this spreadsheet.
   *
   * @returns {HTMLSelectElement} A standard <select> element */
  #getChartTypeHTMLSelectElement() {
    const htmlSelectElement = this.#chartTypeHTMLSelectElement;
    return htmlSelectElement == null ? this.#createChartTypeHTMLSelectElement() : htmlSelectElement;
  }

  /**
   * Lazily load the value range input element for this spreadsheet.
   *
   * @returns {HTMLButtonElement} A standard <input> element */
  #getValueRangeHTMLInputElement() {
    const valueRangeInputElement = this.#valueRangeInputElement;
    return valueRangeInputElement == null ? this.#createValueRangeInputElement() : valueRangeInputElement;
  }

  /**
   * Lazily load the chart container div element for this spreadsheet.
   *
   * @returns {HTMLButtonElement} A standard <div> element */
  getChartContainer() {
    const chartContainerElement = this.#chartContainerElement;
    return chartContainerElement == null ? this.#createChartContainerElement() : chartContainerElement;
  }

  getExportHTMLButtonElement() {
    const exportHTMLButtonElement = this.#exportHTMLButtonElement;
    return exportHTMLButtonElement == null ? this.#createExportHTMLButtonElement() : exportHTMLButtonElement;
  }

  getColorHTMLButtonElement() {
    const colorHTMLButtonElement = this.#colorHTMLButtonElement;
    return colorHTMLButtonElement == null ? this.#createColorHTMLButtonElement() : colorHTMLButtonElement;
  }

  getBackgroundColorHTMLButtonElement() {
    const backgroundColorHTMLButtonElement = this.#backgroundColorHTMLButtonElement;
    return backgroundColorHTMLButtonElement == null
      ? this.#createBackgroundColorHTMLButtonElement()
      : backgroundColorHTMLButtonElement;
  }

  /**
   * @param {HTMLTableElement} htmlTableElement A standard <table> element
   * @returns {this} Spreadsheet
   */
  #setHTMLTableElement(htmlTableElement) {
    if (!(htmlTableElement instanceof HTMLTableElement)) {
      throw new Error(`Invalid value for htmlTableElement: ${htmlTableElement}`);
    }

    if (this.#htmlTableElement instanceof HTMLTableElement) {
      this.#htmlTableElement.replaceWith(htmlTableElement);
    }
    this.#htmlTableElement = htmlTableElement;

    return this;
  }

  /**
   * @param {HTMLInputElement} htmlInputElement A standard <input> element
   * @returns {this} Spreadsheet
   */
  setFormulaBarHTMLInputElement(htmlInputElement) {
    if (!(htmlInputElement instanceof HTMLInputElement)) {
      throw new Error(`Invalid value for htmlInputElement: ${htmlInputElement}`);
    }

    if (this.#formulaBarHTMLInputElement instanceof HTMLInputElement) {
      this.#formulaBarHTMLInputElement.replaceWith(htmlInputElement);
    }
    this.#formulaBarHTMLInputElement = htmlInputElement;

    return this;
  }

  #setInsertChartHTMLButtonElement(htmlButtonElement) {
    if (!(htmlButtonElement instanceof HTMLButtonElement)) {
      throw new Error(`Invalid value: ${htmlButtonElement}`);
    }

    if (this.#insertChartHTMLButtonElement instanceof HTMLButtonElement) {
      this.#insertChartHTMLButtonElement.replaceWith(htmlButtonElement);
    }
    this.#insertChartHTMLButtonElement = htmlButtonElement;

    return this;
  }

  #setInsertChartMenuHTMLDivElement(htmlDivElement) {
    if (!(htmlDivElement instanceof HTMLDivElement)) {
      throw new Error(`Invalid value: ${htmlDivElement}`);
    }

    if (this.#insertChartMenuHTMLDivElement instanceof HTMLDivElement) {
      this.#insertChartMenuHTMLDivElement.replaceWith(htmlDivElement);
    }
    this.#insertChartMenuHTMLDivElement = htmlDivElement;

    return this;
  }

  /**
   * @param {HTMLInputElement} htmlInputElement A standard <input> element
   * @returns {this} Spreadsheet
   */
  setSelectionBarHTMLInputElement(htmlInputElement) {
    if (!(htmlInputElement instanceof HTMLInputElement)) {
      throw new Error(`Invalid value for htmlInputElement: ${htmlInputElement}`);
    }

    if (this.#selectionBarHTMLInputElement instanceof HTMLInputElement) {
      this.#selectionBarHTMLInputElement.replaceWith(htmlInputElement);
    }
    this.#selectionBarHTMLInputElement = htmlInputElement;

    return this;
  }

  /**
   * @param {HTMLButtonElement} htmlButtonElement A standard <button> element
   * @returns {this} Spreadsheet
   */
  #setBoldHTMLButtonElement(htmlButtonElement) {
    if (!(htmlButtonElement instanceof HTMLButtonElement)) {
      throw new Error(`Invalid value: ${htmlButtonElement}`);
    }

    if (this.#boldHTMLButtonElement instanceof HTMLButtonElement) {
      this.#boldHTMLButtonElement.replaceWith(htmlButtonElement);
    }
    this.#boldHTMLButtonElement = htmlButtonElement;

    return this;
  }

  /**
   * @param {HTMLButtonElement} htmlButtonElement A standard <button> element
   * @returns {this} Spreadsheet
   */
  #setItalicHTMLButtonElement(htmlButtonElement) {
    if (!(htmlButtonElement instanceof HTMLButtonElement)) {
      throw new Error(`Invalid value: ${htmlButtonElement}`);
    }

    if (this.#italicHTMLButtonElement instanceof HTMLButtonElement) {
      this.#italicHTMLButtonElement.replaceWith(htmlButtonElement);
    }
    this.#italicHTMLButtonElement = htmlButtonElement;

    return this;
  }

  /**
   * @param {HTMLButtonElement} htmlButtonElement A standard <button> element
   * @returns {this} Spreadsheet
   */
  #setGenerateChartButtonElement(htmlButtonElement) {
    if (!(htmlButtonElement instanceof HTMLButtonElement)) {
      throw new Error(`Invalid value: ${htmlButtonElement}`);
    }

    if (this.#generateChartButtonElement instanceof HTMLButtonElement) {
      this.#generateChartButtonElement.replaceWith(htmlButtonElement);
    }
    this.#generateChartButtonElement = htmlButtonElement;

    return this;
  }

  /**
   * @param {htmlInputElement} htmlInputElement A standard <input> element
   * @returns {this} Spreadsheet
   */
  setChartTitleInputElement(htmlInputElement) {
    if (!(htmlInputElement instanceof HTMLInputElement)) {
      throw new Error(`Invalid value for htmlInputElement: ${htmlInputElement}`);
    }

    if (this.#chartTitleInputElement instanceof HTMLInputElement) {
      this.#chartTitleInputElement.replaceWith(htmlInputElement);
    }
    this.#chartTitleInputElement = htmlInputElement;

    return this;
  }

  /**
   * @param {HTMLInputElement} htmlInputElement A standard <input> element
   * @returns {this} Spreadsheet
   */
  setLabelRangeInputElement(htmlInputElement) {
    if (!(htmlInputElement instanceof HTMLInputElement)) {
      throw new Error(`Invalid value for htmlInputElement: ${htmlInputElement}`);
    }

    if (this.#labelRangeInputElement instanceof HTMLInputElement) {
      this.#labelRangeInputElement.replaceWith(htmlInputElement);
    }
    this.#labelRangeInputElement = htmlInputElement;

    return this;
  }

  /**
   * @param {HTMLSelectElement} htmlSelectElement A standard <select> element
   * @returns {this} Spreadsheet
   */
  #setChartTypeHTMLSelectElement(htmlSelectElement) {
    if (!(htmlSelectElement instanceof HTMLSelectElement)) {
      throw new Error(`Invalid value: ${htmlSelectElement}`);
    }

    if (this.#chartTypeHTMLSelectElement instanceof HTMLSelectElement) {
      this.#chartTypeHTMLSelectElement.replaceWith(htmlSelectElement);
    }
    this.#chartTypeHTMLSelectElement = htmlSelectElement;

    return this;
  }

  /**
   * @param {htmlInputElement} htmlInputElement A standard <input> element
   * @returns {this} Spreadsheet
   */
  setValueRangeInputElement(htmlInputElement) {
    if (!(htmlInputElement instanceof HTMLInputElement)) {
      throw new Error(`Invalid value for htmlInputElement: ${htmlInputElement}`);
    }

    if (this.#valueRangeInputElement instanceof HTMLInputElement) {
      this.#valueRangeInputElement.replaceWith(htmlInputElement);
    }
    this.#valueRangeInputElement = htmlInputElement;

    return this;
  }

  /**
   * @param {htmlDivElement} htmlDivElement A standard <div> element
   * @returns {this} Spreadsheet
   */
  setChartContainerElement(htmlDivElement) {
    if (!(htmlDivElement instanceof HTMLDivElement)) {
      throw new Error(`Invalid value for htmlDivElement: ${htmlDivElement}`);
    }

    if (this.#chartContainerElement instanceof HTMLDivElement) {
      this.#chartContainerElement.replaceWith(htmlDivElement);
    }
    this.#chartContainerElement = htmlDivElement;

    return this;
  }

  #setTabHTMLButtonElement(htmlButtonElement) {
    if (!(htmlButtonElement instanceof HTMLButtonElement)) {
      throw new Error(`Invalid value: ${htmlButtonElement}`);
    }

    if (this.#tabHTMLButtonElement instanceof HTMLButtonElement) {
      this.#tabHTMLButtonElement.replaceWith(htmlButtonElement);
    }
    this.#tabHTMLButtonElement = htmlButtonElement;

    return this;
  }

  #setExportHTMLButtonElement(htmlButtonElement) {
    if (!(htmlButtonElement instanceof HTMLButtonElement)) {
      throw new Error(`Invalid value: ${htmlButtonElement}`);
    }

    if (this.#exportHTMLButtonElement instanceof HTMLButtonElement) {
      this.#colorHTMLButtonElement.replaceWith(htmlButtonElement);
    }
    this.#exportHTMLButtonElement = htmlButtonElement;

    return this;
  }

  setColorHTMLButtonElement(htmlButtonElement) {
    if (!(htmlButtonElement instanceof HTMLButtonElement)) {
      throw new Error(`Invalid value: ${htmlButtonElement}`);
    }

    if (this.#colorHTMLButtonElement instanceof HTMLButtonElement) {
      this.#colorHTMLButtonElement.replaceWith(htmlButtonElement);
    }
    this.#colorHTMLButtonElement = htmlButtonElement;

    return this;
  }

  setBackgroundColorHTMLButtonElement(htmlButtonElement) {
    if (!(htmlButtonElement instanceof HTMLButtonElement)) {
      throw new Error(`Invalid value: ${htmlButtonElement}`);
    }

    if (this.#backgroundColorHTMLButtonElement instanceof HTMLButtonElement) {
      this.#backgroundColorHTMLButtonElement.replaceWith(htmlButtonElement);
    }
    this.#backgroundColorHTMLButtonElement = htmlButtonElement;

    return this;
  }

  /** @returns {HTMLTableElement} A standard HTML <table> element */
  #createHTMLTableElement() {
    const htmlTableElement = document.createElement("table");

    Object.assign(htmlTableElement.style, Spreadsheet.style.htmlTableElement);

    const htmlTableCellElementColumnArray = this.#getColumns().map((column) =>
      column.getCells().map((cell) => cell.getHTMLTableCellElement()),
    );

    const htmlTableCellElementRowCount = htmlTableCellElementColumnArray[0].length;

    // Create header row
    const htmlTableRowElement = document.createElement("tr");
    htmlTableRowElement.appendChild(document.createElement("th")); // blank top left corner
    for (let i = 0; i < this.#getColumns().length; i++) {
      const htmlTableHeaderElement = document.createElement("th");
      htmlTableHeaderElement.textContent = Spreadsheet.getColumnLabelByIndex(i);
      htmlTableRowElement.appendChild(htmlTableHeaderElement);
    }
    htmlTableElement.appendChild(htmlTableRowElement);

    for (let i = 0; i < htmlTableCellElementRowCount; i++) {
      const htmlTableRowElement = document.createElement("tr");

      // Create header column
      const htmlTableHeaderElement = document.createElement("th");
      htmlTableHeaderElement.textContent = String(i + 1);
      htmlTableRowElement.appendChild(htmlTableHeaderElement);

      htmlTableCellElementColumnArray.forEach((htmlTableCellElementColumn) => {
        htmlTableRowElement.appendChild(htmlTableCellElementColumn[i]);
      });

      htmlTableElement.appendChild(htmlTableRowElement);
    }

    var selectX = 0;
    var selectY = 0;
    var selectEndX = 0;
    var selectEndY = 0;
    //Click drag to select listeners
    //Drag select listeners
    htmlTableElement.addEventListener("mousedown", (event) => {
      selectX = event.clientX;
      selectY = event.clientY;
    });

    htmlTableElement.addEventListener("mouseup", (event) => {
      /**
       * @param {Cell} cell
       * @returns {string} Cell label
       */
      const getCellLabel = (cell) => {
        const column = cell.getColumn();
        const spreadsheet = column.getSpreadsheet();
        const columnIndex = spreadsheet.getColumnIndexByColumn().get(column);
        const columnLabel = Spreadsheet.getColumnLabelByIndex(columnIndex);
        const rowIndex = column.getCellIndexByCell().get(cell);
        return `${columnLabel}${rowIndex + 1}`;
      };

      selectEndX = event.clientX;
      selectEndY = event.clientY;

      const startCellElement = document.elementFromPoint(selectX, selectY);
      const endCellElement = document.elementFromPoint(selectEndX, selectEndY);

      if (
        !(startCellElement instanceof HTMLTableCellElement && startCellElement.cellInstance) ||
        !(endCellElement instanceof HTMLTableCellElement && endCellElement.cellInstance)
      ) {
        return;
      }

      const startCellInstance = startCellElement.cellInstance;
      const endCellInstance = endCellElement.cellInstance;
      const startCellLabel = getCellLabel(startCellInstance);
      const endCellLabel = getCellLabel(endCellInstance);

      //console.log(startCellElement, " X: ",selectX, " Y:" ,selectY, "\n",endCellElement, " X: ",selectEndX, " Y: ",selectEndY);
      //No matter the direction of selection, the first cell is the top left and last cell is bottom right.
      //Console log is for debug. For some reason Y increases down the page, not sure if it is an error in my
      //implementation or not but it works for now.

      // Selection to left of original click
      if (selectX > selectEndX) {
        this.#inputSelection(`${endCellLabel}:${startCellLabel}`);
      }
      //Selection to right of original click
      else {
        this.#inputSelection(`${startCellLabel}:${endCellLabel}`);
      }
    });

    this.#setHTMLTableElement(htmlTableElement);

    return htmlTableElement;
  }

  setFullSheetSelection() {
    this.#inputSelection("A1:AA1000");
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  createFormulaBarHTMLInputElement() {
    const htmlInputElement = document.createElement("input");

    htmlInputElement.type = "text"; // not the data type from this code! (all cell input looks like text)
    htmlInputElement.value = "";
    htmlInputElement.placeholder = "Select a cell to enter a formula";
    htmlInputElement.id = "formula-bar";

    this.setFormulaBarHTMLInputElement(htmlInputElement);

    return htmlInputElement;
  }

  #createInsertChartHTMLButtonElement() {
    const htmlButtonElement = document.createElement("button");

    htmlButtonElement.textContent = "Insert Chart";
    htmlButtonElement.addEventListener("click", () => {
      this.#getInsertChartMenuHTMLDivElement().style.display = "block";
    });

    this.#setInsertChartHTMLButtonElement(htmlButtonElement);

    return htmlButtonElement;
  }

  #createInsertChartMenuHTMLDivElement() {
    const htmlDivElement = document.createElement("div");

    this.getHTMLTableElement().appendChild(htmlDivElement);
    Object.assign(htmlDivElement.style, Spreadsheet.style.insertChartMenuHTMLDivElement);

    /**
     * @param {string} labelTextContent
     * @param {HTMLInputElement} htmlInputElement
     */
    function appendLabelWithInput(labelTextContent, htmlInputElement) {
      const htmlLabelElement = document.createElement("label");
      htmlLabelElement.textContent = labelTextContent;
      htmlLabelElement.appendChild(htmlInputElement);
      htmlDivElement.appendChild(htmlLabelElement);
    }

    appendLabelWithInput("Chart Title: ", this.#getChartTitleHTMLInputElement());
    htmlDivElement.appendChild(document.createElement("br"));
    appendLabelWithInput("Label Range: ", this.#getLabelRangeHTMLInputElement());
    htmlDivElement.appendChild(document.createElement("br"));
    appendLabelWithInput("Value Range: ", this.#getValueRangeHTMLInputElement());
    htmlDivElement.appendChild(document.createElement("br"));
    appendLabelWithInput("Chart Type: ", this.#getChartTypeHTMLSelectElement());

    htmlDivElement.appendChild(this.#getGenerateChartHTMLButtonElement());

    const cancelHTMLButtonElement = document.createElement("button");
    cancelHTMLButtonElement.textContent = "Cancel";
    cancelHTMLButtonElement.addEventListener("click", () => {
      this.#getInsertChartMenuHTMLDivElement().style.display = "none";
    });
    htmlDivElement.appendChild(cancelHTMLButtonElement);

    this.#setInsertChartMenuHTMLDivElement(htmlDivElement);

    return htmlDivElement;
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  createSelectionBarHTMLInputElement() {
    const htmlInputElement = document.createElement("input");

    htmlInputElement.type = "text"; // not the data type from this code! (all cell input looks like text)
    htmlInputElement.value = "";
    htmlInputElement.id = "selection-bar";

    htmlInputElement.addEventListener("blur", () => this.#inputSelection(htmlInputElement.value));
    htmlInputElement.addEventListener("keydown", (e) => {
      if (e.key === "Enter") htmlInputElement.blur();
    });

    this.setSelectionBarHTMLInputElement(htmlInputElement);

    return htmlInputElement;
  }

  /** @returns {HTMLButtonElement} A standard <button> element */
  #createBoldHTMLButtonElement() {
    const htmlButtonElement = document.createElement("button");

    htmlButtonElement.textContent = "B";
    Object.assign(htmlButtonElement.style, Spreadsheet.style.boldHTMLButtonElement);

    htmlButtonElement.addEventListener("click", () => {
      const selectedCells = this.getSelectedCells();
      const shouldBeBold = !selectedCells.every((cell) => cell.getIsBold());
      selectedCells.forEach((cell) => cell.setIsBold(shouldBeBold));
    });

    this.#setBoldHTMLButtonElement(htmlButtonElement);

    return htmlButtonElement;
  }

  /** @returns {HTMLButtonElement} A standard <button> element */
  #createItalicHTMLButtonElement() {
    const htmlButtonElement = document.createElement("button");

    htmlButtonElement.textContent = "I";
    Object.assign(htmlButtonElement.style, Spreadsheet.style.italicHTMLButtonElement);

    htmlButtonElement.addEventListener("click", () => {
      const selectedCells = this.getSelectedCells();
      const shouldBeBold = !selectedCells.every((cell) => cell.getIsItalic());
      selectedCells.forEach((cell) => cell.setIsItalic(shouldBeBold));
    });

    this.#setItalicHTMLButtonElement(htmlButtonElement);

    return htmlButtonElement;
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  #createchartTitleInputElement() {
    const htmlInputElement = document.createElement("input");

    htmlInputElement.type = "text";
    htmlInputElement.value = "";
    htmlInputElement.placeholder = "e.g., Bar Chart";

    this.setChartTitleInputElement(htmlInputElement);
    return htmlInputElement;
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  #createLabelRangeInputElement() {
    const htmlInputElement = document.createElement("input");

    htmlInputElement.type = "text";
    htmlInputElement.value = "";
    htmlInputElement.placeholder = "e.g., A1:A5";

    this.setLabelRangeInputElement(htmlInputElement);
    return htmlInputElement;
  }

  /** @returns {HTMLSelectElement} A standard <select> element */
  #createChartTypeHTMLSelectElement() {
    const htmlSelectElement = document.createElement("select");

    /**
     * @param {string} textContent
     * @param {string} value
     */
    function appendOption(textContent, value) {
      const htmlOptionElement = document.createElement("option");
      htmlOptionElement.value = value;
      htmlOptionElement.textContent = textContent;
      htmlSelectElement.appendChild(htmlOptionElement);
    }

    appendOption("Bar", "bar");
    appendOption("Line", "line");
    appendOption("Pie", "pie");

    this.#setChartTypeHTMLSelectElement(htmlSelectElement);

    return htmlSelectElement;
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  #createValueRangeInputElement() {
    const htmlInputElement = document.createElement("input");

    htmlInputElement.type = "text";
    htmlInputElement.value = "";
    htmlInputElement.placeholder = "e.g., B1:B5";

    this.setValueRangeInputElement(htmlInputElement);
    return htmlInputElement;
  }

  /** @returns {HTMLButtonElement} A standard <button> element */
  #createGenerateChartButtonElement() {
    const htmlButtonElement = document.createElement("button");
    htmlButtonElement.textContent = "Generate Chart";
    Object.assign(htmlButtonElement.style, Spreadsheet.style.italicHTMLButtonElement);

    htmlButtonElement.addEventListener("click", async () => {
      const chartTitle = this.#getChartTitleHTMLInputElement().value;
      const labelRange = this.#getLabelRangeHTMLInputElement().value;
      const valueRange = this.#getValueRangeHTMLInputElement().value;

      const labelCells = Spreadsheet.getCellLabelsInRange(labelRange).map((label) => this.getCellByLabel(label));
      const valueCells = Spreadsheet.getCellLabelsInRange(valueRange).map((label) => this.getCellByLabel(label));

      if (labelCells.length !== valueCells.length) {
        alert("Labels and values must have equal amounts");
        return;
      }

      const labels = [];
      const values = [];
      for (let i = 0; i < labelCells.length; i++) {
        const labelVal = labelCells[i].getData().getValue();
        const valueCell = valueCells[i];
        const valueData = valueCells[i].getData();

        const valueEval =
          valueData.constructor.name === "FormulaType"
            ? parseFloat(valueCell.getHTMLTableCellElement().innerHTML)
            : parseFloat(valueData.getValue());

        const value = isNaN(valueEval) ? 0 : valueEval;

        labels.push(labelVal);
        values.push(value);
      }
      const type = this.#getChartTypeHTMLSelectElement().value;

      try {
        const imgBlob = await this.fetchChartImage(chartTitle, labels, values, type);
        this.createNewChart(imgBlob);
      } catch (error) {
        alert("Error generating chart");
      }
    });

    this.#setGenerateChartButtonElement(htmlButtonElement);
    return htmlButtonElement;
  }

  /** @returns {HTMLDivElement} A standard <div> element */
  #createChartContainerElement() {
    const chartContainer = document.createElement("div");
    chartContainer.id = "chart-container";

    const chartImg = document.createElement("img");
    chartImg.id = "chart-image";
    chartImg.ondragstart = () => false;
    this.#chartImgElement = chartImg;

    chartContainer.appendChild(chartImg);

    return chartContainer;
  }

  /**
   * Creates a new chart container element in the spreadsheet container nesting the given image.
   * Chart container will include:
   * - An image created by fetchChartImage()
   * - A delete button to remove the entire element on click
   * - A resize handle to allow users to resize the element (Preserves aspect ratio)
   * The container is made draggable and resizable through helper methods makeDraggable() and makeResizable()
   *
   * @param {*} imgBlob
   */
  createNewChart(imgBlob) {
    const chartContainer = document.createElement("div");
    chartContainer.classList.add("chart-container");

    const chartImg = document.createElement("img");
    chartImg.src = URL.createObjectURL(imgBlob);
    chartImg.ondragstart = () => false;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "X";
    deleteButton.classList.add("delete-chart-button");
    deleteButton.addEventListener("click", () => {
      chartContainer.remove();
    });

    const resizeHandle = document.createElement("div");
    resizeHandle.classList.add("resize-handle");

    chartContainer.appendChild(chartImg);
    chartContainer.appendChild(deleteButton);
    chartContainer.appendChild(resizeHandle);
    this.getHTMLTableElement().appendChild(chartContainer);
    this.makeDraggable(chartContainer);
    this.makeResizeable(chartContainer, chartImg);
  }

  /**
   * Sends a POST request to the chart generation server to create a chart image.
   * Accepts all required chart meta data.
   *
   * @param {*} chartTitle - The title of the chart, placed at the top of the image
   * @param {*} labels - Array of labels (E.g. X-axis in bar charts, such as Jan, Feb, etc)
   * @param {*} values - Array of numerical values (E.g. Y-axis in bar charts)
   * @param {*} type -Type of chart to create (Bar, line, or pie)
   * @returns {Promise<Blob>} A promise that resolves to the chart image as a blob
   * @throws Will throw an error if the request fails, times out, or the server responds with an error
   */
  async fetchChartImage(chartTitle, labels, values, type) {
    const renderURL = "https://uol-202425-comp208-spreadsheet-software.onrender.com";
    const localhost = "127.0.0.1";
    try {
      const response = await fetch(`${renderURL}/generate-chart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chartTitle, labels, values, type }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }

      return await response.blob();
    } catch (error) {
      console.error("Failed to generate chart:", error);
      throw error;
    }
  }

  /**
   * Enables drag functionality on an element
   * Intended to be used solely with the chart container element
   *
   * @param {HTMLElement} element - The element to make draggable
   */
  makeDraggable(element) {
    let isDragging = false;
    let dragStartX, dragStartY;

    element.addEventListener("mousedown", (e) => {
      if (e.target.classList.contains("resize-handle")) return;
      isDragging = true;
      dragStartX = e.clientX - element.offsetLeft;
      dragStartY = e.clientY - element.offsetTop;
    });

    document.addEventListener("mousemove", (e) => {
      if (!isDragging) return;

      const wrapper = this.getHTMLTableElement();

      const offsetX = e.clientX + wrapper.scrollLeft - dragStartX;
      const offsetY = e.clientY + wrapper.scrollTop - dragStartY;

      element.style.left = offsetX + "px";
      element.style.top = offsetY + "px";
    });

    document.addEventListener("mouseup", () => {
      isDragging = false;
    });
  }

  /**
   * Enables resize functionality for a chart container that preserves aspect ratio
   *
   * @param {*} chartContainer - The chart container to make resizeable
   * @param {*} chartImg - The chart image
   */
  makeResizeable(chartContainer, chartImg) {
    const handle = chartContainer.querySelector(".resize-handle");

    let startX, startY, startWidth;

    handle.addEventListener("mousedown", (e) => {
      e.preventDefault();
      startX = e.clientX;
      startY = e.clientY;
      startWidth = chartImg.offsetWidth;

      const onMouseMove = (e) => {
        const dx = e.clientX - startX;
        const newWidth = Math.max(100, startWidth + dx); // minimum width
        chartImg.style.width = `${newWidth}px`;
        chartImg.style.height = "auto"; // maintain aspect ratio
      };

      const onMouseUp = () => {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
      };

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    });
  }

  #createTabHTMLButtonElement() {
    const tabHTMLButtonElement = document.createElement("button");

    Object.assign(tabHTMLButtonElement.style, Spreadsheet.style.tabHTMLButtonElement);

    tabHTMLButtonElement.textContent = this.getName();
    tabHTMLButtonElement.addEventListener("click", () => this.getWorkbook().setActiveSpreadsheet(this));

    this.#setTabHTMLButtonElement(tabHTMLButtonElement);

    return tabHTMLButtonElement;
  }

  #createExportHTMLButtonElement() {
    const exportHTMLButtonElement = document.createElement("button");

    exportHTMLButtonElement.textContent = "Export Data";
    exportHTMLButtonElement.addEventListener("click", () => {
      //File Creation
      const blob = new Blob([this.#exportCSV()], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      //Automatic Download
      const hyperlink = document.createElement("a");
      hyperlink.href = url;
      // WARNING: does not throw bad filenames
      hyperlink.download = `${this.getName()}.csv`;
      document.body.appendChild(hyperlink);
      hyperlink.click();
      document.body.removeChild(hyperlink);
      URL.revokeObjectURL(url);
    });

    this.#setExportHTMLButtonElement(exportHTMLButtonElement);

    return exportHTMLButtonElement;
  }

  #createColorHTMLButtonElement() {
    const colorHTMLButtonElement = document.createElement("button");

    // placeholder button
    colorHTMLButtonElement.textContent = "🎨";

    this.setColorHTMLButtonElement(colorHTMLButtonElement);

    return colorHTMLButtonElement;
  }

  #createBackgroundColorHTMLButtonElement() {
    const backgroundColorHTMLButtonElement = document.createElement("button");

    // placeholder button
    backgroundColorHTMLButtonElement.textContent = "bg";

    this.setBackgroundColorHTMLButtonElement(backgroundColorHTMLButtonElement);

    return backgroundColorHTMLButtonElement;
  }

  /**
   * see workbook.importCSV
   *
   * @returns {string} CSV
   */
  #exportCSV() {
    let csv = "";

    const array = this.#getColumns().map((column) => column.getCells().map((cell) => cell.getHTMLTableCellElement().innerHTML));

    // Assumes all columns are of the same length
    const entriesLength = array[0].length;
    const entryLength = array.length;
    for (let i = 0; i < entriesLength; i++) {
      for (let j = 0; j < entryLength; j++) {
        // Transposed cell data value from column to row
        csv += array[j][i];
        if (j < entryLength - 1) csv += ",";
      }
      if (i < entriesLength - 1) csv += "\n";
    }

    return csv;
  }
  setSelectionTextColor(color) {
    let cells = this.#selectedCells;
    cells.forEach((cell) => {
      cell.setTextColor(color);
    });
  }
  setSelectionBackgroundColor(color){
    let cells = this.#selectedCells;
    cells.forEach((cell) => {
      cell.setBackgroundColor(color);
    });
  }
}

