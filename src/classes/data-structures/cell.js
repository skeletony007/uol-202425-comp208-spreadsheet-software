import { DataType, NullType, TextType, NumberType, DateType, FormulaType } from "../types/index.js";
import { DependencyGraph } from "../dependency-graph/index.js";
import { Column } from "./column.js";

export class Cell {
  /** Special styles applied dynamically (unlike traditional `styles.css`). */
  static style = {
    htmlTableCellElement: {
      userSelect: "none",
    },

    htmlTableCellElementBold: {
      fontWeight: "bold",
    },
    htmlTableCellElementResetBold: {
      fontWeight: "normal",
    },

    htmlTableCellElementItalic: {
      fontStyle: "italic",
    },
    htmlTableCellElementResetItalic: {
      fontStyle: "normal",
    },
  };

  #data;
  #column;

  #htmlTableCellElement;
  #formulaBarHTMLInputElement;

  #isBold = false;
  #isItalic = false;
  #textColor = "black";
  #backgroundColor = "white";

  /** @type {boolean} */
  #isEditing = false;

  /** @param {DataType} dataType Starting data ([data can change]({@link Cell#setData})) */
  constructor(dataType = new NullType()) {
    if (!Cell.getAvailableTypes().some((d) => dataType instanceof d))
      throw new Error("Data must be an instance of a valid data type");

    this.setData(dataType);
  }

  /**
   * All available data types for cell. Results are not _necessarily_ compatible.
   *
   * @returns {DataType[]} All available data types
   * @see {@link Cell#getCompatibleTypes}
   */
  static getAvailableTypes() {
    return [NullType, TextType, NumberType, DateType, FormulaType];
  }

  /**
   * Get **compatible** data types, which can be used for sorting/comparison
   *
   * @returns {DataType[]} All compatible data types
   */
  getCompatibleTypes() {
    const data = this.getData();
    const availableTypes = Cell.getAvailableTypes();
    switch (true) {
      case data instanceof NullType:
        // data type null is compatible with all other data types types in sorting/comparison
        // (we can have empty cells)
        return availableTypes;

      case data instanceof FormulaType:
        // data type formula is compatible with data types types from the result in sorting/comparison
        const dataFormulaResult = FormulaType.evaluate(data);
        return availableTypes.filter((dataType) => dataType.test(dataFormulaResult));

      default:
        const dataValue = data.getValue();
        return availableTypes.filter((dataType) => dataType.test(dataValue));
    }
  }

  /** @returns {DataType} Associated data */
  getData() {
    return this.#data;
  }

  /** @returns {Column} Encapsulating column */
  getColumn() {
    if (!this.#column) throw new Error(`${this.constructor.name} does not belong to a ${Column.name}`);

    return this.#column;
  }

  /** @returns {boolean} True if bold, false otherwise */
  getIsBold() {
    return this.#isBold;
  }

  /** @returns {boolean} True if italic, false otherwise */
  getIsItalic() {
    return this.#isItalic;
  }

  /** @returns {boolean} True if editing (right now/has focus), false otherwise */
  #getIsEditing() {
    return this.#isEditing;
  }

  /**
   * Sets new data and updates the dependency graph. Also re-renders dependent
   * cells from dependency graph.
   *
   * Injects this cell into data types brokering upwards-hierarchy callbacks.
   *
   * @param {DataType} data New data
   * @returns {this} This cell
   * @see {@link DependencyGraph}
   * @see {@link DataType#setCell}
   */
  setData(data) {
    if (!Cell.getAvailableTypes().some((dataType) => data instanceof dataType))
      throw new Error("Data must be an instance of a valid data type");

    /** @type {DependencyGraph} */
    let dependencyGraph;
    try {
      dependencyGraph = this.getColumn().getSpreadsheet().getWorkbook().getDependencyGraph();
      dependencyGraph.removeDependenciesByCause(this);
    } catch (error) {}
    this.#data = data.setCell(this);
    if (dependencyGraph)
      dependencyGraph.recursiveGetDependentsBySource(this).forEach((dependecy) => dependecy.renderCell());

    return this;
  }

  /**
   * Enable upwards-hierarchy callbacks.
   *
   * @param {Column} column Encapsulating column
   * @returns {this} This cell
   */
  setColumn(column) {
    if (this.#column) throw new Error("Cells can only be assigned a column once");
    if (!(column instanceof Column)) throw new Error("Invalid column");

    this.#column = column;

    return this;
  }

  /**
   * @param {boolean} isBold True if bold, false otherwise
   * @returns {this} This cell
   */
  setIsBold(isBold) {
    if (typeof isBold !== "boolean") {
      throw new Error(`Invalid value for isBold: ${isBold}`);
    }

    this.#isBold = isBold;
    this.renderCell();
    return this;
  }

  /**
   * @param {boolean} isItalic True if italic, false otherwise
   * @returns {this} This cell
   */
  setIsItalic(isItalic) {
    if (typeof isItalic !== "boolean") {
      throw new Error(`Invalid value for isItalic: ${isItalic}`);
    }

    this.#isItalic = isItalic;
    this.renderCell();
    return this;
  }

  setTextColor(textColor) {
    this.#textColor = textColor;
    this.renderTextColour(textColor);
    return this;
  }

  setBackgroundColor(backgroundColor) {
    this.#backgroundColor = backgroundColor;
    this.renderCellColour(backgroundColor);
    return this;
  }

  /**
   * Used to limit {@link Cell#renderCell} while editing in the UI.
   *
   * @param {boolean} isEditing True if the cell is being edited, false otherwise
   * @returns {this} This cell
   */
  #setIsEditing(isEditing) {
    if (typeof isEditing !== "boolean") {
      throw new Error(`Invalid value for isEditing: ${isEditing}`);
    }

    this.#isEditing = isEditing;
    return this;
  }

  /**
   * Call this when an input field in the UI is used for this cell.
   *
   * 1. Guesses the best fit data type using [data type ranks]({@link DataType.getRank});
   * 2. Renders cell with new data parsed from UI input text.
   *
   * @param {string} text Text content input into cell
   */
  #inputText(text) {
    const matchingType = Cell.getAvailableTypes()
      .filter((dataType) => dataType.test(text))
      .sort((a, b) => b.getRank() - a.getRank())[0];

    // This should never happen because data type null or text always matches
    if (!matchingType) {
      throw new Error("Cell input did not match any available data type");
    }

    this.setData(matchingType.parse(text));
    this.renderCell();
    this.#renderFormulaBar();
  }

  /**
   * Lazily load the formula bar <input> element for this cell.
   *
   * @returns {HTMLInputElement} A standard <input> element */
  #getFormulaBarHTMLInputElement() {
    const formulaBarHTMLInputElement = this.#formulaBarHTMLInputElement;
    return formulaBarHTMLInputElement == null ? this.#createFormulaBarHTMLInputElement() : formulaBarHTMLInputElement;
  }

  /**
   * Lazily load the <td> element for this cell.
   *
   * @returns {HTMLTableCellElement} A standard <td> element
   */
  getHTMLTableCellElement() {
    const htmlTableCellElement = this.#htmlTableCellElement;
    return htmlTableCellElement == null ? this.#createHTMLTableCellElement() : htmlTableCellElement;
  }

  getBackgroundColor() {
    return this.#backgroundColor;
  }

  /**
   * @param {HTMLInputElement} htmlInputElement A standard <input> element
   * @returns {this} cell
   */
  #setFormulaBarHTMLInputElement(htmlInputElement) {
    if (!(htmlInputElement instanceof HTMLInputElement)) {
      throw new Error(`Invalid value for htmlInputElement: ${htmlInputElement}`);
    }

    this.#formulaBarHTMLInputElement = htmlInputElement;

    return this;
  }

  /**
   * @param {HTMLTableCellElement} htmlTableCellElement A standard <td> element
   * @returns {this} Cell
   */
  #setHTMLTableCellElement(htmlTableCellElement) {
    if (!(htmlTableCellElement instanceof HTMLTableCellElement)) {
      throw new Error(`Invalid value for htmlTableCellElement: ${htmlTableCellElement}`);
    }

    this.#htmlTableCellElement = htmlTableCellElement;

    return this;
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  #createFormulaBarHTMLInputElement() {
    const htmlInputElement = document.createElement("input");

    htmlInputElement.type = "text"; // not the data type from this code! (all cell input looks like text)
    htmlInputElement.value = this.getData().getValue();
    htmlInputElement.placeholder = "Enter a formula";

    htmlInputElement.addEventListener("blur", () => this.#inputText(htmlInputElement.value));
    htmlInputElement.addEventListener("keydown", (e) => {
      if (e.key === "Enter") htmlInputElement.blur();
    });

    this.#setFormulaBarHTMLInputElement(htmlInputElement);

    return htmlInputElement;
  }

  /** @returns {HTMLTableCellElement} A standard <td> element */
  #createHTMLTableCellElement() {
    const htmlTableCellElement = document.createElement("td");
    htmlTableCellElement.cellInstance = this;

    Object.assign(htmlTableCellElement.style, Cell.style.htmlTableCellElement);

    htmlTableCellElement.contentEditable = false;

    htmlTableCellElement.addEventListener("click", () => {
      this.getColumn().getSpreadsheet().setSelectedCells([this]);
      this.getColumn().getSpreadsheet().setFormulaBarHTMLInputElement(this.#getFormulaBarHTMLInputElement());
      console.log(this.#data);
    });
    htmlTableCellElement.addEventListener("dblclick", () => {
      if (this.#getIsEditing()) return;
      this.#setIsEditing(true);
      htmlTableCellElement.textContent = this.getData().getValue();
      htmlTableCellElement.contentEditable = true;
      htmlTableCellElement.focus();

      this.getColumn().getSpreadsheet().setSelectedCells([this]);
      this.getColumn().getSpreadsheet().setFormulaBarHTMLInputElement(this.#getFormulaBarHTMLInputElement());
    });
    htmlTableCellElement.addEventListener("blur", () => {
      this.#setIsEditing(false);
      this.#inputText(htmlTableCellElement.textContent);
      htmlTableCellElement.contentEditable = false;
    });
    htmlTableCellElement.addEventListener("keydown", (e) => {
      if (e.key === "Enter") htmlTableCellElement.blur();
    });

    this.#setHTMLTableCellElement(htmlTableCellElement);
    this.renderCell();

    return htmlTableCellElement;
  }

  /**
   * Render the formula bar associated with this cell.
   *
   * Only shown in the UI if this cell is the single selected cell, but we
   * keep it up-to-date/ready anyway.
   *
   * @returns {this} Cell
   */
  #renderFormulaBar() {
    const htmlInputElement = this.#getFormulaBarHTMLInputElement();
    htmlInputElement.value = this.getData().getValue();

    return this;
  }

  /**
   * Render this cell in the UI, including formatting/formula evaluation, etc.
   *
   * - DOES NOT RENDER THE FORMULA BAR;
   * - Often called from {@link Cell#setData} when re-rendering dependent cells
   *   after a text content input event.
   *
   * Does nothing (exits early) if this cell is being edited right now - otherwise
   * the user would be kicked out of a cell and lose progress.
   *
   * @returns {this} This cell
   */
  renderCell() {
    // TODO: Find something neater than isEditing
    if (this.#getIsEditing()) return this;

    const data = this.getData();
    const htmlTableCellElement = this.getHTMLTableCellElement();

    if (this.getIsBold()) {
      Object.assign(htmlTableCellElement.style, Cell.style.htmlTableCellElementBold);
    } else {
      Object.assign(htmlTableCellElement.style, Cell.style.htmlTableCellElementResetBold);
    }
    if (this.getIsItalic()) {
      Object.assign(htmlTableCellElement.style, Cell.style.htmlTableCellElementItalic);
    } else {
      Object.assign(htmlTableCellElement.style, Cell.style.htmlTableCellElementResetItalic);
    }
    htmlTableCellElement.textContent = data instanceof FormulaType ? FormulaType.evaluate(data) : data.getValue();

    return this;
  }
  renderTextColour(color) {
    const htmlTableCellElement = this.getHTMLTableCellElement();
    htmlTableCellElement.style.color = color;
    return this;
  }
  renderCellColour(color) {
    const htmlTableCellElement = this.getHTMLTableCellElement();
    htmlTableCellElement.style.backgroundColor = color;
    return this;
  }
}
