class Spreadsheet {
  #name;
  #columns;
  #workbook;
  #selectedCells = [];
  #htmlTableElement;
  #formulaBarHTMLInputElement;
  dependencyGraph = new Map(); //Cell -> Set<Cell>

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
   * @param {String} name Name for this spreadsheet
   * @param {Array[]} array Two dimensional array (rows can have different numbers of columns)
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
   * @param {string} label Column label e.g. "A" or "AC"
   * @returns {number} Column index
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
   * @param {string} range Cell range e.g. "A1:B2"
   * @returns {string[]} List-like-vector of cell labels included in the range
   */
  static getCellLabelsInRange(range) {
    const match = range.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/);

    if (!match) {
      throw new Error(`Parameter is not a cell range: ${range}`);
    }

    const [, startColumnLabel, startRowLabel, endColumnLabel, endRowLabel] = match; // trim off full match at start

    const startRowIndex = parseInt(startRowLabel) - 1;
    const endRowIndex = parseInt(endRowLabel) - 1;
    const startColumnIndex = Spreadsheet.getColumnIndexByLabel(startColumnLabel);
    const endColumnIndex = Spreadsheet.getColumnIndexByLabel(endColumnLabel);

    const includedLabels = Array((endRowIndex - startRowIndex + 1) * (endColumnIndex - startColumnIndex + 1));
    let i = 0;
    for (let column = startColumnIndex; column <= endColumnIndex; column++) {
      for (let row = startRowIndex; row <= endRowIndex; row++) {
        includedLabels[i] = `${Spreadsheet.getColumnLabelByIndex(column)}${row + 1}`;
        i++;
      }
    }

    return includedLabels;
  }

  getName() {
    return this.#name;
  }

  /**
   * @returns {Column[]}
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
   * @param {Column[]} columns
   */
  #setColumns(columns) {
    this.#columns = columns.map((column) => column.setSpreadsheet(this));

    return this;
  }

  /**
   * @param {Workbook} workbook The Workbook instance encapsulating this Spreadsheet
   * @returns {Spreadsheet} This Spreadsheet instance
   */
  setWorkbook(workbook) {
    if (this.#workbook)
      throw new Error(`${this.constructor.name} instances can only be assigned a ${Workbook.name} once`);
    if (!(workbook instanceof Workbook)) throw new Error(`Invalid ${Workbook.name}`);

    this.#workbook = workbook;

    return this;
  }

  setName(name) {
    this.#name = name;

    return this;
  }

  /**
   * @param {Cell[]} cells List-like-vector of cell ranges (e.g. ["A1:B2"])
   * @returns {Spreadsheet} This Spreadsheet instance
   */
  setSelectedCells(cells) {
    cells.forEach((cell) => {
      if (!(cell instanceof Cell)) {
        throw new Error(`Invalid value for cell data type: ${cell}`);
      }
    });

    this.#selectedCells = cells;

    return this;
  }

  /** @returns {HTMLTableElement} A standard <table> element */
  getHTMLTableElement() {
    const htmlTableElement = this.#htmlTableElement;
    return htmlTableElement == null ? this.#createHTMLTableElement() : htmlTableElement;
  }

  /**
   * @param {HTMLTableElement} htmlTableElement A standard <table> element
   * @returns {Spreadsheet} This Spreadsheet instance
   */
  #setHTMLTableElement(htmlTableElement) {
    if (!(htmlTableElement instanceof HTMLTableElement)) {
      throw new Error(`Invalid value for htmlTableElement: ${htmlTableElement}`);
    }

    this.#htmlTableElement = htmlTableElement;

    return this;
  }

  /** @returns {HTMLTableElement} A standard HTML <table> element */
  #createHTMLTableElement() {
    const htmlTableElement = document.createElement("table");

    const htmlTableCellElementColumnArray = this.#getColumns().map((column) =>
      column.getCells().map((cell) => cell.getHTMLTableCellElement()),
    );

    const htmlTableCellElementRowCount = htmlTableCellElementColumnArray[0].length;

    // create header row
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

      // create header column
      const htmlTableHeaderElement = document.createElement("th");
      htmlTableHeaderElement.textContent = String(i + 1);
      htmlTableRowElement.appendChild(htmlTableHeaderElement);

      htmlTableCellElementColumnArray.forEach((htmlTableCellElementColumn) => {
        htmlTableRowElement.appendChild(htmlTableCellElementColumn[i]);
      });

      htmlTableElement.appendChild(htmlTableRowElement);
    }

    this.#setHTMLTableElement(htmlTableElement);

    return htmlTableElement;
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  getFormulaBarHTMLInputElement() {
    const formulaBarHTMLInputElement = this.#formulaBarHTMLInputElement;
    return formulaBarHTMLInputElement == null ? this.createFormulaBarHTMLInputElement() : formulaBarHTMLInputElement;
  }

  /**
   * @param {HTMLInputElement} htmlInputElement A standard <input> element
   * @returns {Spreadsheet} This Spreadsheet instance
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

  /** @returns {HTMLInputElement} A standard <input> element */
  createFormulaBarHTMLInputElement() {
    const htmlInputElement = document.createElement("input");

    htmlInputElement.type = "text"; // not the data type from this code! (all cell input looks like text)
    htmlInputElement.value = "";
    htmlInputElement.placeholder = "Select a cell to enter a formula";

    htmlInputElement.addEventListener("blur", () => {});
    htmlInputElement.addEventListener("keydown", (e) => {
      if (e.key === "Enter") htmlInputElement.blur();
    });

    this.setFormulaBarHTMLInputElement(htmlInputElement);

    return htmlInputElement;
  }

  /**
   * Registers a dependency, where 'dependentCell' relies on the value of 'sourceCell'
   * For example, if A1 is =B1, then B1 is the source and A1 is the dependent
   * 
   * @param {Cell} sourceCell 
   * @param {Cell} dependentCell 
   */
  addDependency(sourceCell, dependentCell) {
    if (!this.dependencyGraph.has(sourceCell)) {
      this.dependencyGraph.set(sourceCell, new Set());
    }
    this.dependencyGraph.get(sourceCell).add(dependentCell);
  }

  /**
   * Removes all dependency references from a given cell
   * 
   * @param {Cell} dependentCell 
   */
  removeDependenciesFrom(dependentCell) {
    for (const dependencies of this.dependencyGraph.values()) {
      dependencies.delete(dependentCell);
    }
  }

  /**
   * Recursively updates cells that depend on sourceCell
   * For example, if B1 is =A1 and C1 is =B1, then changing A1 (The source cell) will recompute both B1 and C1
   * 
   * @param {Cell} sourceCell The changed cell, triggering updates in cells that depend upon it
   * @returns 
   */
  updateDependentsOf(sourceCell) {
    const dependents = this.dependencyGraph.get(sourceCell) || new Set();
    if (dependents.size == 0) {
      return;
    }
    for (const dependent of dependents) {
      const data = dependent.getData();
      if (data instanceof FormulaType) {
        //Things that are able to reference other cells can only be formulas, so should be true in all cases
        dependent.recompute();
        this.updateDependentsOf(dependent);
      }
    }
  }
}
