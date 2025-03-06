class Column {
  /**
   * NOT ENFORCED, used as a guess for sorting.
   * The user can select what type of data they meant to enter.
   */
  bestFitType;
  cells = [];

  /**
   * @param {Cell[]} cells
   * @param {DataType} bestFitType Overall column data type
   */
  constructor(cells = [], bestFitType = TextType) {
    this.setCells(cells);
    this.setBestFitType(bestFitType);
  }

  getBestFitType() {
    return this.bestFitType;
  }

  /**
   * @returns {Cell[]}
   */
  getCells() {
    return this.cells;
  }

  /**
   * @param {string} id Microsoft Excel-like column address (e.g. EASY)
   * @returns {Cell}
   */
  getCellById(id) {
    return this.getCells()[parseInt(id) - 1];
  }

  getCompatibleTypes() {
    return this.getCells()
      .map((cell) => {
        const cellData = cell.getData();
        switch (true) {
          case cellData instanceof NullType:
            // data type null is compatible with all other data types types in sorting/comparison
            return Cell.getAvailableTypes();

          case cellData instanceof FormulaType:
            // data type formula is compatible with data types types from the result in sorting/comparison
            const formulaRes = formulaEngine.evaluate(cellData.getValue());
            return Cell.getAvailableTypes().filter((dataType) => dataType.test(formulaRes));

          default:
            return cell.getCompatibleTypes();
        }
      })
      .reduce((acc, dataTypes) => acc.filter((dataType) => dataTypes.includes(dataType)));
  }

  setBestFitType(dataType) {
    if (!this.getCompatibleTypes().includes(dataType)) {
      throw new Error(`Best fit type is not compatible with this column: ${dataType.getName()}`);
    }

    this.bestFitType = dataType;

    return this;
  }

  /**
   * @param {Cell[]} cells
   */
  setCells(cells) {
    this.cells = cells;

    return this;
  }

  createElement() {
    const columnElement = document.createElement("table");
    const thead = document.createElement("thead"); // data type selector/header/formula buttons
    const tbody = document.createElement("tbody"); // the cells

    const renderCells = () => {
      tbody.innerHTML = "";
      const cells = this.getCells();
      cells.forEach((cell) => tbody.appendChild(cell.createElement()));
    };

    const typeSelector = document.createElement("select");
    const populateOptions = () => {
      typeSelector.innerHTML = "";
      const compatibleTypes = this.getCompatibleTypes();
      compatibleTypes.forEach((dataType) => {
        const option = document.createElement("option");
        const dataTypeName = dataType.getName();
        option.value = dataTypeName;
        option.textContent = dataTypeName;
        typeSelector.appendChild(option);
      });
      typeSelector.value = this.getBestFitType().getName();
    };
    typeSelector.addEventListener("focus", populateOptions);
    typeSelector.addEventListener("change", (event) => {
      const typesByName = new Map(
        this.getCompatibleTypes().map((dataType) => {
          return [dataType.getName(), dataType];
        }),
      );
      this.setBestFitType(typesByName.get(event.target.value));
      renderCells(this);
    });

    renderCells();
    populateOptions();

    thead.appendChild(typeSelector);
    columnElement.appendChild(thead);
    columnElement.appendChild(tbody);
    return columnElement;
  }
}
