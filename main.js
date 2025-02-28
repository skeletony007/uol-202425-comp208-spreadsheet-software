class TypeSystem {
  static typeDescriptors = {
    text: {
      rank: 2,
      test: (value) => true, // Always returns true for text type
      transform: (value) => String(value),
    },
    number: {
      rank: 1,
      test: (value) => value == "" || (!isNaN(value) && !isNaN(parseFloat(value))),
      transform: (value) => parseFloat(value),
    },
    date: {
      rank: 0,
      test: (value) => value == "" || !isNaN(Date.parse(value)),
      transform: (value) => new Date(value),
    },
  };

  /**
   * @param {any} type
   * @returns {Number} rank Lower is better
   */
  static getTypeRank(type) {
    return this.typeDescriptors[type]?.rank || Infinity;
  }

  /**
   * @param String value
   * @returns {Array} All matching (bespoke) Type descriptors
   */
  static getPossibleTypes(value) {
    const types = [];

    for (const [type, descriptor] of Object.entries(this.typeDescriptors)) {
      if (descriptor.test(value)) {
        types.push(type);
      }
    }

    return types;
  }

  /**
   * Validate if a value is of a specific type
   * @param {String} value - The value to validate
   * @param {String} type - The type to check against
   * @returns {Boolean} - True if the value matches the type, false otherwise
   */
  static validateType(type, value) {
    const descriptor = this.typeDescriptors[type];
    if (!descriptor) {
      throw new Error(`Type '${type}' is not defined.`);
    }
    return descriptor.test(value);
  }

  /**
   * Transform a value to a specified type
   * @param {String} value - The value to transform
   * @param {String} type - The type to transform to
   * @returns {any} - The transformed value
   */
  static transform(value, fromType, toType) {
    if (toType === fromType) {
      return value;
    }

    const descriptor = this.typeDescriptors[toType];
    if (!descriptor) {
      throw new Error(`Type '${toType}' is not defined.`);
    }
    return descriptor.transform(value);
  }
}

/**
 *
 * @class
 * @classdesc Formulas reside in this class.
 */
class Data {
  constructor(type, value, isFormula = false) {
    this.value = value;
    this.setType(type);
    this.setIsFormula(isFormula);
  }

  getType() {
    return this.type;
  }

  getValue() {
    return this.value;
  }

  getResult() {
    // Formula evaluate here
    const value = this.getValue();

    return (this, this.getIsFormula()) ? formulaEngine.evaluate(value) : value;
  }

  getIsFormula() {
    return this.isFormula;
  }

  setType(type) {
    const value = this.getValue();
    if (!TypeSystem.validateType(type, value)) {
      throw new Error(`Value '${value}' is not valid for type '${type}'.`);
    }
    this.type = type;

    return this;
  }

  setValue(value) {
    // Formula storage here
    if (typeof value === "string" && value.startsWith("=")) {
      this.setIsFormula(true);
    } else {
      const expectedType = this.getType();
      if (!TypeSystem.validateType(expectedType, value)) {
        throw new Error(`Value '${value}' is not valid for current type '${expectedType}'.`);
      }
    }
    this.value = value;

    return this;
  }

  setIsFormula(isFormula) {
    this.isFormula = isFormula;

    return this;
  }
}

class Cell {
  /**
   * @param {Data} data
   */
  constructor(data) {
    this.setData(data);
  }

  /**
   * @param {Data} data
   */
  getData() {
    return this.data;
  }

  /**
   * @param {Data} data
   */
  setData(data) {
    this.data = data;

    return this;
  }

  createElement() {
    const rowElement = document.createElement("tr");
    const cellElement = document.createElement("td");
    const data = this.getData();

    cellElement.style.width = "100px";
    cellElement.style.height = "20px";
    cellElement.style.verticalAlign = "middle";
    cellElement.style.overflow = "hidden";
    cellElement.style.whiteSpace = "nowrap";
    cellElement.style.display = "flex";

    const renderResult = () => {
      cellElement.textContent = data.getResult();
    };

    const renderInput = () => {
      const inputElement = document.createElement("input");

      inputElement.style.width = "100%";
      inputElement.style.height = "100%";
      inputElement.style.boxSizing = "border-box";

      inputElement.type = "text";
      inputElement.value = data.getValue();

      inputElement.addEventListener("input", (e) => data.setValue(e.target.value));
      inputElement.addEventListener("blur", renderResult);

      cellElement.innerHTML = "";
      cellElement.appendChild(inputElement);
      inputElement.focus();
      inputElement.select();

      inputElement.addEventListener("keydown", (e) => {
        if (e.key === "Enter") inputElement.blur();
      });
    };

    cellElement.addEventListener("click", renderInput);
    renderResult();

    rowElement.appendChild(cellElement);
    return rowElement;
  }
}

class Column {
  /**
   * @param {String} type Overall (enforced) column type
   * @param {Cell[]} cells
   */
  constructor(type, cells = []) {
    this.setCells([]); // TODO: fix this (needed so getCells() is defined in setType
    this.setType(type);
    this.setCells(cells);
  }

  getType() {
    return this.type;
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

  getAlturnativeTypes() {
    return this.getCells()
      .map((cell) => TypeSystem.getPossibleTypes(cell.getData().getResult()))
      .reduce((acc, types) => acc.filter((type) => types.includes(type)));
  }

  setType(type) {
    this.type = type;

    return this.setCells(this.getCells().map((cell) => cell.setData(cell.getData().setType(type))));
  }

  /**
   * @param {Cell[]} cells
   */
  setCells(cells) {
    cells.forEach((cell) => {
      const expectedType = this.getType();
      const value = cell.getData().getValue();
      if (!TypeSystem.validateType(expectedType, value)) {
        throw new Error(`Cell value '${value}' is not valid for column type '${expectedType}'.`);
      }
    });

    this.cells = cells;

    return this;
  }

  createElement() {
    const columnElement = document.createElement("table");
    const thead = document.createElement("thead"); // type selector/header/formula buttons
    const tbody = document.createElement("tbody"); // the cells

    const renderCells = () => {
      tbody.innerHTML = "";
      const cells = this.getCells();
      cells.forEach((cell) => tbody.appendChild(cell.createElement()));
    };

    const typeSelector = document.createElement("select");
    const populateOptions = () => {
      typeSelector.innerHTML = "";
      const alternativeTypes = this.getAlturnativeTypes();
      alternativeTypes.forEach((type) => {
        const option = document.createElement("option");
        option.value = type;
        option.textContent = type;
        typeSelector.appendChild(option);
      });
      typeSelector.value = this.getType();
    };
    typeSelector.addEventListener("focus", populateOptions);
    typeSelector.addEventListener("change", (event) => {
      this.setType(event.target.value);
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

class Table {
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

/**
 *
 * @class
 * @classdesc All the spreadsheet tables are in the formula engine
 */
class FormulaEngine {
  /** @param {Table[]} tables */
  constructor(tables = []) {
    this.setTables(tables);
  }

  getTables() {
    return this.tables;
  }

  setTables(tables) {
    this.tables = tables;

    return this;
  }

  /**
   * @param {string} formula
   */
  evaluate(formula) {
    // TESTING: Assume we only have this.getTables()[0]
    let match;
    let result;

    match = formula.match(/^=([A-Z]+)(\d+)$/); // Formula is a single-cell reference (e.g. "E4")
    if (match) {
      result = this.getTables()[0].getColumnById(match[1]).getCellById(match[2]).getData().getResult();
    } else {
      result = "Did not evaluate";
    }
    return result;
  }
}

// START HELPER FUNCTIONS

function csvToArray(csv, delimiter = ",") {
  return csv.split("\n").map((line) => line.split(delimiter));
}

function arrayToTable(tableName = "", array) {
  const columns = [];

  const columnCount = array.reduce((max, tableElement) => Math.max(max, tableElement.length), 0);

  for (let i = 0; i < columnCount; i++) {
    const possibleColumnTypes = [];
    const cells = [];

    for (let tableElement = 0; tableElement < array.length; tableElement++) {
      const value = i <= array[tableElement].length ? array[tableElement][i] : "";

      cells.push(new Cell(new Data("text", value))); // NOTE: Initially assume all values are of type "text"
      possibleColumnTypes.push(TypeSystem.getPossibleTypes(value));
    }

    const column = new Column("text", cells); // NOTE: Initially assume all values are of type "text"
    const bestRankedColumnType = column.getAlturnativeTypes().sort((a, b) => {
      const aRank = TypeSystem.getTypeRank(a);
      const bRank = TypeSystem.getTypeRank(b);
      return aRank - bRank;
    })[0];

    columns.push(column.setType(bestRankedColumnType));
  }

  const tableObject = new Table(tableName, columns);

  return tableObject;
}

// STOP HELPER FUNCTIONS

const csvData = `,2,,,
2,1,,,
,1,,,
,1,this is in E1,,this is in E1
,1,,,
,1,this is C4 in sheet 2,,`;

const table = arrayToTable("sheet 1", csvToArray(csvData));
const formulaEngine = new FormulaEngine([table]);

function renderTable(table) {
  const spreadsheetElement = document.getElementById("spreadsheet");
  spreadsheetElement.innerHTML = "";

  const tableElement = table.createElement();

  spreadsheetElement.appendChild(tableElement);
}

renderTable(table);
