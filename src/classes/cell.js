class Cell {
  static availableTypes = [BespokeText, BespokeNumber, BespokeDate, Formula];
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

  data;
  dataElement;

  /** @param {BespokeType} data */
  constructor(data) {
    if (!Cell.availableTypes.some((bespokeType) => data instanceof bespokeType)) {
      throw new TypeError("Cell content must be an instance of a valid BespokeType");
    }

    this.setData(data);
  }

  getCompatibleTypes() {
    return Cell.availableTypes.filter((bespokeType) => bespokeType.test(this.getData().getValue()));
  }

  getData() {
    return this.data;
  }

  setData(data) {
    if (!Cell.availableTypes.some((bespokeType) => data instanceof bespokeType)) {
      throw new TypeError("Cell content must be an instance of a valid BespokeType");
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
    this.renderAsValue();

    return rowElement;
  }

  renderAsValue() {
    this.dataElement.textContent = this.getData().getValue();

    return this;
  }

  renderAsInput() {
    const inputElement = document.createElement("input");

    Object.assign(inputElement.style, Cell.style.inputElement);

    const data = this.getData();
    inputElement.type = "text";
    inputElement.value = data instanceof Formula ? data.getFormula() : data.getValue();

    inputElement.addEventListener("input", (e) => {
      const value = e.target.value;
      const matchingType = Cell.availableTypes
        .filter((bespokeType) => bespokeType.test(value))
        .sort((a, b) => b.getRank() - a.getRank())[0];

      if (!matchingType) {
        throw new Error(
          "Cell input did not match any available type. This should never happen because BespokeText.test() always succeeds.",
        );
      }

      this.setData(matchingType.parse(value));
    });
    inputElement.addEventListener("blur", this.renderAsValue.bind(this));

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
