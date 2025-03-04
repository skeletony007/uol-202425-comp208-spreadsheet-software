class Column {
  /**
   * NOT ENFORCED, used as a guess for sorting.
   * The user can select what type of data they meant to enter.
   */
  bestFitType;
  cells = [];

  /**
   * @param {Cell[]} cells
   * @param {BespokeType} bestFitType Overall column bespokeType
   */
  constructor(cells = [], bestFitType = BespokeText) {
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
      .map((cell) => cell.getCompatibleTypes())
      .reduce((acc, types) => acc.filter((bespokeType) => types.includes(bespokeType)));
  }

  setBestFitType(bespokeType) {
    if (!this.getCompatibleTypes().includes(bespokeType)) {
      throw new Error(`Best fit type is not compatible with this column: ${bespokeType}`);
    }

    this.bestFitType = bespokeType;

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
    const thead = document.createElement("thead"); // bespokeType selector/header/formula buttons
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
      compatibleTypes.forEach((bespokeType) => {
        const option = document.createElement("option");
        const bespokeTypeName = bespokeType.getName();
        option.value = bespokeTypeName;
        option.textContent = bespokeTypeName;
        typeSelector.appendChild(option);
      });
      typeSelector.value = this.getBestFitType().getName();
    };
    typeSelector.addEventListener("focus", populateOptions);
    typeSelector.addEventListener("change", (event) => {
      const typesByName = new Map(
        this.getCompatibleTypes().map((bespokeType) => {
          return [bespokeType.getName(), bespokeType];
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
