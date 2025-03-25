class Cell {
  static availableTypes = [NullType, TextType, NumberType, DateType, FormulaType];
  static style = {
    htmlTableCellElement: {},
    htmlInputElement: {},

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

  // an error I don't want to write twice
  static invalidDataTypeError = new Error("Cell content must be an instance of a valid data type");

  #data;
  #column;
  #htmlTableCellElement;
  #htmlInputElement;
  #formulaBarHTMLInputElement;

  #isBold = false;
  #isItalic = false;

  /**
   * @param {DataType} data
   */
  constructor(data = new NullType()) {
    if (!Cell.getAvailableTypes().some((dataType) => data instanceof dataType)) {
      console.log("test");
      throw Cell.invalidDataTypeError;
    }

    this.setData(data);
  }

  static getAvailableTypes() {
    return this.availableTypes;
  }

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

  /**
   * @returns {DataType}
   */
  getData() {
    return this.#data;
  }

  /**
   * @returns {Column}
   */
  getColumn() {
    if (!this.#column) throw new Error(`${this.constructor.name} does not belong to a ${Column.name}`);

    return this.#column;
  }

  /** @returns {boolean} */
  getIsBold() {
    return this.#isBold;
  }

  /** @returns {boolean} */
  getIsItalic() {
    return this.#isItalic;
  }

  /**
   * @param {DataType} data
   * @returns {Cell} This Cell instance
   */
  setData(data) {
    console.log("Called setdata");
    if (!Cell.getAvailableTypes().some((dataType) => data instanceof dataType)) {
      console.log(data);
      console.log("Error 1");
      throw Cell.invalidDataTypeError;
    }

    if (!this.#column) {
      this.#data = data;
      return;
    }

    // if (this.#data === data) {
    //   return; // avoid unnecessary reprocessing
    // }

    const spreadsheet = this.getColumn().getSpreadsheet();
    spreadsheet.removeDependenciesFrom(this);
    this.#data = data;

    if (data instanceof FormulaType) {
      try {
        data.getCell();
      } catch (error) {
        data.setCell(this);
      }
      const refs = data.getReferencedCells(data);
      console.log(refs);
      for (const source of refs) {
        spreadsheet.addDependency(source, this);
      }
    }

    this.#renderAsText();
    spreadsheet.updateDependentsOf(this);
    return this;
  }

  recompute() {
    const spreadsheet = this.getColumn().getSpreadsheet();
    if (this.#data instanceof FormulaType) {
      const value = FormulaType.evaluate(this.#data);
      this.#renderAsText(value); // update UI with new value
    }
  }

  /**
   * @param {Column} column The Column instance encapsulating this Cell
   * @returns {Cell} This Cell instance
   */
  setColumn(column) {
    if (this.#column) throw new Error(`${this.constructor.name} instances can only be assigned a ${Column.name} once`);
    if (!(column instanceof Column)) throw new Error(`Invalid ${Column.name}`);

    this.#column = column;

    return this;
  }

  /**
   * @param {boolean} isBold
   * @returns {Cell} This Cell instance
   */
  setIsBold(isBold) {
    if (typeof isBold !== "boolean") {
      throw new Error(`Invalid value for isBold: ${isBold}`);
    }

    this.#isBold = isBold;
    this.#renderAsText();
    return this;
  }

  /**
   * @param {boolean} isItalic
   * @returns {Cell} This Cell instance
   */
  setIsItalic(isItalic) {
    if (typeof isItalic !== "boolean") {
      throw new Error(`Invalid value for isItalic: ${isItalic}`);
    }

    this.#isItalic = isItalic;
    this.#renderAsText();
    return this;
  }

  /** @returns {HTMLTableCellElement} A standard <td> element */
  getHTMLTableCellElement() {
    const htmlTableCellElement = this.#htmlTableCellElement;
    return htmlTableCellElement == null ? this.#createHTMLTableCellElement() : htmlTableCellElement;
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  #getHTMLInputElement() {
    const htmlInputElement = this.#htmlInputElement;
    return htmlInputElement == null ? this.#createHTMLInputElement() : htmlInputElement;
  }

  /**
   * @param {HTMLTableCellElement} htmlTableCellElement A standard <td> element
   * @returns {Cell} This Cell instance
   */
  #setHTMLTableCellElement(htmlTableCellElement) {
    if (!(htmlTableCellElement instanceof HTMLTableCellElement)) {
      throw new Error(`Invalid value for htmlTableCellElement: ${htmlTableCellElement}`);
    }

    this.#htmlTableCellElement = htmlTableCellElement;

    return this;
  }

  /**
   * @param {HTMLInputElement} htmlInputElement A standard <input> element
   * @returns {Cell} This Cell instance
   */
  #setHTMLInputElement(htmlInputElement) {
    if (!(htmlInputElement instanceof HTMLInputElement)) {
      throw new Error(`Invalid value for htmlInputElement: ${htmlInputElement}`);
    }

    this.#htmlInputElement = htmlInputElement;

    return this;
  }

  /** @returns {HTMLTableCellElement} A standard <td> element */
  #createHTMLTableCellElement() {
    const htmlTableCellElement = document.createElement("td");

    Object.assign(htmlTableCellElement, Cell.style.htmlTableCellElement);

    htmlTableCellElement.addEventListener("click", () => {
      this.getColumn().getSpreadsheet().setSelectedCells([this]);
      this.getColumn().getSpreadsheet().setFormulaBarHTMLInputElement(this.#getFormulaBarHTMLInputElement());
    });
    htmlTableCellElement.addEventListener("dblclick", () => {
      this.getColumn().getSpreadsheet().setSelectedCells([this]);
      this.getColumn().getSpreadsheet().setFormulaBarHTMLInputElement(this.#getFormulaBarHTMLInputElement());
      this.#renderAsInput();
    });
    this.#setHTMLTableCellElement(htmlTableCellElement);
    this.#renderAsText();

    return htmlTableCellElement;
  }

  #inputValue(value) {
    const matchingType = Cell.getAvailableTypes()
      .filter((dataType) => dataType.test(value))
      .sort((a, b) => b.getRank() - a.getRank())[0];

    if (!matchingType) {
      // This should never happen because test() always succeeds for data type null or text
      throw new Error("Cell input did not match any available data type");
    }

    console.log("Calling set data from inputValue");
    this.setData(matchingType.parse(value));
    this.#renderAsText();
    this.#renderFormulaBar();
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  #createHTMLInputElement() {
    const htmlInputElement = document.createElement("input");

    Object.assign(htmlInputElement, Cell.style.htmlInputElement);

    htmlInputElement.type = "text"; // not the data type from this code! (all cell input looks like text)
    htmlInputElement.value = this.getData().getValue();

    htmlInputElement.addEventListener("blur", () => this.#inputValue(htmlInputElement.value));
    htmlInputElement.addEventListener("keydown", (e) => {
      if (e.key === "Enter") htmlInputElement.blur();
    });

    this.#setHTMLInputElement(htmlInputElement);

    return htmlInputElement;
  }

  /** @returns {Cell} This Cell instance */
  #renderAsText() {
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

  /** @returns {Cell} This Cell instance */
  #renderAsInput() {
    const htmlInputElement = this.#getHTMLInputElement();

    Object.assign(htmlInputElement.style, Cell.style.htmlTableCellElementResetBold);
    Object.assign(htmlInputElement.style, Cell.style.htmlTableCellElementResetItalic);
    if (!(this.getData() instanceof FormulaType)) {
      // cells with formula data type are not shown in Bold or Italic
      if (this.getIsBold()) {
        Object.assign(htmlInputElement.style, Cell.style.htmlTableCellElementBold);
      }
      if (this.getIsItalic()) {
        Object.assign(htmlInputElement.style, Cell.style.htmlTableCellElementItalic);
      }
    }

    const htmlTableCellElement = this.getHTMLTableCellElement();
    htmlTableCellElement.innerHTML = "";
    htmlTableCellElement.appendChild(htmlInputElement);

    htmlInputElement.focus();
    htmlInputElement.select();

    return this;
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  #getFormulaBarHTMLInputElement() {
    const formulaBarHTMLInputElement = this.#formulaBarHTMLInputElement;
    return formulaBarHTMLInputElement == null ? this.#createFormulaBarHTMLInputElement() : formulaBarHTMLInputElement;
  }

  /**
   * @param {HTMLInputElement} htmlInputElement A standard <input> element
   * @returns {Cell} This Cell instance
   */
  #setFormulaBarHTMLInputElement(htmlInputElement) {
    if (!(htmlInputElement instanceof HTMLInputElement)) {
      throw new Error(`Invalid value for htmlInputElement: ${htmlInputElement}`);
    }

    this.#formulaBarHTMLInputElement = htmlInputElement;

    return this;
  }

  /** @returns {HTMLInputElement} A standard <input> element */
  #createFormulaBarHTMLInputElement() {
    const htmlInputElement = document.createElement("input");

    htmlInputElement.type = "text"; // not the data type from this code! (all cell input looks like text)
    htmlInputElement.value = this.getData().getValue();
    htmlInputElement.placeholder = "Enter a formula";

    htmlInputElement.addEventListener("blur", () => this.#inputValue(htmlInputElement.value));
    htmlInputElement.addEventListener("keydown", (e) => {
      if (e.key === "Enter") htmlInputElement.blur();
    });

    this.#setFormulaBarHTMLInputElement(htmlInputElement);

    return htmlInputElement;
  }

  /** @returns {Cell} This Cell instance */
  #renderFormulaBar() {
    const htmlInputElement = this.#getFormulaBarHTMLInputElement();
    htmlInputElement.value = this.getData().getValue();

    return this;
  }
}
