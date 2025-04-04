class Spreadsheet {
  /** Special styles applied dynamically (unlike traditional `styles.css`). */
  static style = {
    htmlTableElement: {
      userSelect: "none",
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

  #htmlTableElement;
  #formulaBarHTMLInputElement;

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
    this.#columns = columns.map((column) => column.setSpreadsheet(this));

    return this;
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
   * @returns {this} This spreadsheet
   */
  setSelectedCells(cells) {
    this.#selectedCells.forEach((cell) => {
      cell.getHTMLTableCellElement().classList.remove("selected-cell");
    });

    cells.forEach((cell) => {
      if (!(cell instanceof Cell)) throw new Error(`Invalid value for cell data type: ${cell}`);

      cell.getHTMLTableCellElement().classList.add("selected-cell");
    });

    this.#selectedCells = cells;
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

  /**
   * @param {HTMLTableElement} htmlTableElement A standard <table> element
   * @returns {this} Spreadsheet
   */
  #setHTMLTableElement(htmlTableElement) {
    if (!(htmlTableElement instanceof HTMLTableElement)) {
      throw new Error(`Invalid value for htmlTableElement: ${htmlTableElement}`);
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
      const getCellLabel = (cell) => {
        const column = cell.getColumn();
        const spreadsheet = column.getSpreadsheet();
        const columnIndex = spreadsheet.#getColumns().indexOf(column);
        const columnLabel = Spreadsheet.getColumnLabelByIndex(columnIndex);
        const rowIndex = column.getCells().indexOf(cell);
        return `${columnLabel}${rowIndex + 1}`;
      };

      selectEndX = event.clientX;
      selectEndY = event.clientY;

      var startCellElement = document.elementFromPoint(selectX, selectY);
      var endCellElement = document.elementFromPoint(selectEndX, selectEndY);

      if (
        !(startCellElement instanceof HTMLTableCellElement && startCellElement.cellInstance) ||
        !(endCellElement instanceof HTMLTableCellElement && endCellElement.cellInstance)
      ) {
        return;
      }

      let startCellInstance = startCellElement.cellInstance;
      let endCellInstance = endCellElement.cellInstance;
      let startCellLabel = getCellLabel(startCellInstance);
      let endCellLabel = getCellLabel(endCellInstance);

      let selectedCells = [];

      //console.log(startCellElement, " X: ",selectX, " Y:" ,selectY, "\n",endCellElement, " X: ",selectEndX, " Y: ",selectEndY);
      //No matter the direction of selection, the first cell is the top left and last cell is bottom right.
      //Console log is for debug. For some reason Y increases down the page, not sure if it is an error in my
      //implementation or not but it works for now.

      //Click just one cell (Not necessary just here for debug purposes)
      if (selectX === selectEndX && selectY === selectEndY) {
        this.setSelectedCells([startCellInstance]);
        this.#formulaBarHTMLInputElement.value = startCellLabel;
        return;
      }
      // Selection to left of original click
      else if (selectX > selectEndX) {
        let selectedCellLabels = Spreadsheet.getCellLabelsInRange(`${endCellLabel}:${startCellLabel}`);
        for (const label of selectedCellLabels) {
          selectedCells.push(this.getCellByLabel(label));
        }
        this.#formulaBarHTMLInputElement.value = `${startCellLabel}:${endCellLabel}`;
      }
      //Selection to right of original click
      else if (selectX < selectEndX) {
        let selectedCellLabels = Spreadsheet.getCellLabelsInRange(`${startCellLabel}:${endCellLabel}`);
        for (const label of selectedCellLabels) {
          selectedCells.push(this.getCellByLabel(label));
        }
        this.#formulaBarHTMLInputElement.value = `${startCellLabel}:${endCellLabel}`;
      }
      this.setSelectedCells(selectedCells);
    });
    this.#setHTMLTableElement(htmlTableElement);

    return htmlTableElement;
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
}
