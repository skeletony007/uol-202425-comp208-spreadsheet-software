class Cell {
  static availableTypes = [NullType, TextType, NumberType, DateType, FormulaType];
  static style = {
    dataElement: {
      height: "20px",
      width: "100px",
      verticalAlign: "middle",
      overflow: "hidden",
      whiteSpace: "nowrap",
      display: "flex",
    },
    inputElement: {
      width: "100%",
      height: "100%",
      boxSizing: "border-box",
    },
  };
  static invalidDataTypeError = new TypeError("Cell content must be an instance of a valid data type");

  data;
  dataElement;

  /** @param {DataType} data */
  constructor(data = new NullType()) {
    if (!Cell.getAvailableTypes().some((dataType) => data instanceof dataType)) {
      throw Cell.invalidDataTypeError;
    }

    this.setData(data);
  }

  static getAvailableTypes() {
    return this.availableTypes;
  }

  getCompatibleTypes() {
    return Cell.getAvailableTypes().filter((dataType) => dataType.test(this.getData().getValue()));
  }

  getData() {
    return this.data;
  }

  setData(data) {
    if (!Cell.getAvailableTypes().some((dataType) => data instanceof dataType)) {
      throw Cell.invalidDataTypeError;
    }

    this.data = data;

    return this;
  }

  createElement() {
    const rowElement = document.createElement("tr");
    this.dataElement = document.createElement("td");

    Object.assign(this.dataElement.style, Cell.style.dataElement);
    this.dataElement.addEventListener("click", this.renderAsInput.bind(this));

    rowElement.appendChild(this.dataElement);
    this.renderAsText();

    return rowElement;
  }

  renderAsText() {
    const data = this.getData();
    this.dataElement.textContent =
      data instanceof FormulaType ? formulaEngine.evaluate(data.getValue()) : data.getValue();

    return this;
  }

  renderAsInput() {
    const inputElement = document.createElement("input");

    Object.assign(inputElement.style, Cell.style.inputElement);

    inputElement.type = "text";
    inputElement.value = this.getData().getValue();

    inputElement.addEventListener("input", (e) => {
      const value = e.target.value;
      const matchingType = Cell.getAvailableTypes()
        .filter((dataType) => dataType.test(value))
        .sort((a, b) => b.getRank() - a.getRank())[0];

      if (!matchingType) {
        // This should never happen because test() always succeeds for data type null or text
        throw new Error("Cell input did not match any available data type");
      }

      this.setData(matchingType.parse(value));
    });
    inputElement.addEventListener("blur", this.renderAsText.bind(this));

    this.dataElement.innerHTML = "";
    this.dataElement.appendChild(inputElement);
    inputElement.focus();
    inputElement.select();

    inputElement.addEventListener("keydown", (e) => {
      if (e.key === "Enter") inputElement.blur();
    });

    return this;
  }
}
