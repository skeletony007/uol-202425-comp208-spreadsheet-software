
class Table {
  //TODO: Ensure all added columns have the correct number of cells

  /**
   * @param {String} name Name of the table
   * @param {Column[]} columns
   */
  constructor(name, columns = []) {
    this.name = name;
    this.columns = columns;
  }

  getName() {
    return this.name;
  }

  /**
   * @returns {Column[]}
   */
  getColumns() {
    return this.columns;
  }

  /**
   * @param {string} id Microsoft Excel-like row address (1 based)
   * @returns {Cell}
   */
  getColumnById(id) {
    let index = 0;
    for (let i = 0; i < id.length; i++) {
      index *= 26;
      index += id.charCodeAt(i) - "A".charCodeAt(0) + 1;
    }

    return this.getColumns()[index - 1];
  }

  /**
   * @param {Column[]} columns
   */
  setColumns(columns) {
    this.columns = columns;

    return this;
  }

  setName(name) {
    this.name = name;

    return this;
  }

  createElement() {
    const containerElement = document.createElement("div");
    const titleElement = document.createElement("div");
    const tableElement = document.createElement("tr");

    titleElement.textContent = this.getName();

    this.columns.forEach((column) => {
      const cell = document.createElement("td");
      const input = column.createElement();

      cell.appendChild(input);
      tableElement.appendChild(cell);
    });

    containerElement.appendChild(titleElement);
    containerElement.appendChild(tableElement);

    return containerElement;
  }
}
