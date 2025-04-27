import { Spreadsheet } from "./spreadsheet.js";

import { DependencyGraph } from "../dependency-graph/index.js";

/**
 *
 * @class
 * @classdesc A workbook contains some unique spreadsheets
 */
export class Workbook {
  static style = {
    tabsHTMLDivElement: {
      display: "flex",
      backgroundColor: "#f1f1f1",
      width: "100%",
      justifyContent: "start",
      borderTop: "1px solid #ccc",
    },
    toolbarHTMLDivElement: {
      display: "flex",
      gap: "10px",
      padding: "10px",
      backgroundColor: "#f4f4f4",
      width: "100%",
      justifyContent: "center",
      borderBottom: "1px solid #ccc",
    },
    spreadsheetContainerHTMLDivElement: {
      marginTop: "10px",
      marginBottom: "10px",
      overflowX: "auto",
      width: "90%",
      maxWidth: "1000px",
      height: "100%",
      maxHeight: "600px",
    },
  };

  /** @type {Set<Spreadsheet>} */
  #spreadsheets;
  #dependencyGraph = new DependencyGraph();

  /** @type {Spreadsheet} */
  #activeSpreadsheet;

  /** @type {Map<string, Spreadsheet>} */
  #spreadsheetsByName;

  #tabsHTMLDivElement;
  #spreadsheetContainerHTMLDivElement;
  #tabHTMLTableElement;
  #toolbarHTMLDivElement;
  #newSpreadsheetHTMLButtonElement;
  #importHTMLButtonElement;

  /** @param {Set<Spreadsheet>} spreadsheets */
  constructor(spreadsheets = new Set()) {
    this.setSpreadsheets(spreadsheets);
    if (spreadsheets.size > 0) this.setActiveSpreadsheet([...spreadsheets][0]);
    else this.#newTab();
  }

  /**
   * @param {Map<string, Spreadsheet>} spreadsheetsByName
   * @returns {this} Workbook
   */
  #setSpreadsheetsByName(spreadsheetsByName) {
    this.#spreadsheetsByName = spreadsheetsByName;

    return this;
  }

  setActiveSpreadsheet(spreadsheet) {
    if (!this.getSpreadsheets().has(spreadsheet)) throw new Error("spreadsheet not in workbook");

    if (this.#activeSpreadsheet) {
      const lastSpreadsheetTab = this.#activeSpreadsheet.getTabHTMLButtonElement();
      lastSpreadsheetTab.style.borderTop = null;
      lastSpreadsheetTab.style.fontWeight = "normal";
    }
    this.#activeSpreadsheet = spreadsheet;
    const nextSpreadsheetTab = spreadsheet.getTabHTMLButtonElement();
    nextSpreadsheetTab.style.borderTop = "2px solid red";
    nextSpreadsheetTab.style.fontWeight = "bold";

    this.#renderTabHTMLTableElement();
    this.#renderToolbarHTMLDivElement();

    return this;
  }

  /** @returns {Spreadsheet} */
  getActiveSpreadsheet() {
    return this.#activeSpreadsheet;
  }

  #renderTabHTMLTableElement() {
    this.#setTabHTMLTableElement(this.getActiveSpreadsheet().getHTMLTableElement());
    return this;
  }

  #renderToolbarHTMLDivElement() {
    const toolbarHTMLDivElement = document.createElement("div");

    Object.assign(toolbarHTMLDivElement.style, Workbook.style.toolbarHTMLDivElement);

    const activeSpreadsheet = this.getActiveSpreadsheet();

    toolbarHTMLDivElement.appendChild(this.#getImportHTMLButtonElement());
    toolbarHTMLDivElement.appendChild(activeSpreadsheet.getExportHTMLButtonElement());
    toolbarHTMLDivElement.appendChild(activeSpreadsheet.getBoldHTMLButtonElement());
    toolbarHTMLDivElement.appendChild(activeSpreadsheet.getItalicHTMLButtonElement());
    toolbarHTMLDivElement.appendChild(activeSpreadsheet.getColorHTMLButtonElement());
    toolbarHTMLDivElement.appendChild(activeSpreadsheet.getBackgroundColorHTMLButtonElement());
    toolbarHTMLDivElement.appendChild(activeSpreadsheet.getSelectionBarHTMLInputElement());
    toolbarHTMLDivElement.appendChild(activeSpreadsheet.getFormulaBarHTMLInputElement());
    toolbarHTMLDivElement.appendChild(activeSpreadsheet.getInsertChartHTMLButtonElement());

    this.#setToolbarHTMLDivElement(toolbarHTMLDivElement);

    return this;
  }

  #renderTabsHTMLDivElement() {
    const tabsHTMLDivElement = document.createElement("div");

    Object.assign(tabsHTMLDivElement.style, Workbook.style.tabsHTMLDivElement);

    const spreadsheets = this.getSpreadsheets();

    for (const spreadsheet of spreadsheets) {
      tabsHTMLDivElement.appendChild(spreadsheet.getTabHTMLButtonElement());
    }
    tabsHTMLDivElement.appendChild(this.#getNewSpreadsheetHTMLButtonElement());
    this.#setTabsHTMLDivElement(tabsHTMLDivElement);

    return this;
  }

  /**
   * @param {string} name
   * @returns {Map<string, Spreadsheet>} spreadsheetsByName
   */
  getSpreadsheetsByName() {
    return this.#spreadsheetsByName;
  }

  /** @returns {Set<Spreadsheet>} */
  getSpreadsheets() {
    return this.#spreadsheets;
  }

  /**
   * Sets new spreadsheets for this workbook
   *
   * Injects this cell into data types brokering upwards-hierarchy callbacks.
   *
   * @param {Set<Spreadsheet>} spreadsheets New spreadsheets
   * @returns {Workbook} Workbook
   * @see {@link Spreadsheet#setWorkbook}
   */
  setSpreadsheets(spreadsheets) {
    const spreadsheetsByName = new Map();
    for (const spreadsheet of spreadsheets) {
      try {
        spreadsheet.setWorkbook(this);
      } catch (e) {
        // ignore multiple workbook errors
      }
      // NOTE: Assume the user doesn't create many spreadsheets
      // (we don't do garbage collection)
      spreadsheetsByName.set(spreadsheet.getName(), spreadsheet);
    }
    this.#setSpreadsheetsByName(spreadsheetsByName);
    this.#spreadsheets = spreadsheets;

    return this;
  }

  /**
   * @returns {DependencyGraph}
   */
  getDependencyGraph() {
    return this.#dependencyGraph;
  }

  /**
   * @returns {HTMLDivElement} A standard <div> element
   */
  getTabsHTMLDivElement() {
    const tabsHTMLDivElement = this.#tabsHTMLDivElement;
    return tabsHTMLDivElement == null ? this.#createTabsHTMLDivElement() : tabsHTMLDivElement;
  }

  getSpreadsheetContainerHTMLDivElement() {
    const spreadsheetContainerHTMLDivElement = this.#spreadsheetContainerHTMLDivElement;
    return spreadsheetContainerHTMLDivElement == null
      ? this.#createSpreadsheetContainerHTMLDivElement()
      : spreadsheetContainerHTMLDivElement;
  }

  getTabHTMLTableElement() {
    const tabHTMLTableElement = this.#tabHTMLTableElement;
    return tabHTMLTableElement == null ? this.#createTabHTMLTableElement() : tabHTMLTableElement;
  }

  getToolbarHTMLDivElement() {
    const toolbarHTMLDivElement = this.#toolbarHTMLDivElement;
    return toolbarHTMLDivElement == null ? this.#createToolbarHTMLDivElement() : toolbarHTMLDivElement;
  }

  #getNewSpreadsheetHTMLButtonElement() {
    const newSpreadsheetHTMLButtonElement = this.#newSpreadsheetHTMLButtonElement;
    return newSpreadsheetHTMLButtonElement == null
      ? this.#createNewSpreadsheetHTMLButtonElement()
      : newSpreadsheetHTMLButtonElement;
  }

  #getImportHTMLButtonElement() {
    const importHTMLButtonElement = this.#importHTMLButtonElement;
    return importHTMLButtonElement == null ? this.#createImportHTMLButtonElement() : importHTMLButtonElement;
  }

  /**
   * @returns {HTMLDivElement} A standard <div> element
   */
  #createTabsHTMLDivElement() {
    const tabsHTMLDivElement = document.createElement("div");

    Object.assign(tabsHTMLDivElement.style, Workbook.style.tabsHTMLDivElement);

    const spreadsheets = this.getSpreadsheets();

    for (const spreadsheet of spreadsheets) {
      tabsHTMLDivElement.appendChild(spreadsheet.getTabHTMLButtonElement());
    }
    tabsHTMLDivElement.appendChild(this.#getNewSpreadsheetHTMLButtonElement());
    this.#setTabsHTMLDivElement(tabsHTMLDivElement);

    return tabsHTMLDivElement;
  }

  #createNewSpreadsheetHTMLButtonElement() {
    const newSpreadsheetHTMLButtonElement = document.createElement("button");

    newSpreadsheetHTMLButtonElement.textContent = "+";
    newSpreadsheetHTMLButtonElement.style.fontWeight = "bold";

    newSpreadsheetHTMLButtonElement.addEventListener("click", () => this.#newTab());

    this.#setNewSpreadsheetHTMLButtonElement(newSpreadsheetHTMLButtonElement);

    return newSpreadsheetHTMLButtonElement;
  }

  #newTab(
    spreadsheet = new Spreadsheet(
      (() => {
        const spreadsheets = this.getSpreadsheets();
        let name;
        do {
          name = `Sheet${spreadsheets.size + 1}`;
        } while (spreadsheets.has(name));
        return name;
      })(),
      Array(1000)
        .fill()
        .map(() => Array(27).fill("")),
    ),
  ) {
    this.setSpreadsheets(this.getSpreadsheets().add(spreadsheet));
    this.#renderTabsHTMLDivElement();
    this.setActiveSpreadsheet(spreadsheet);
    this.getActiveSpreadsheet().getCellByLabel("A1").getHTMLTableCellElement().click();
    return this;
  }

  #createSpreadsheetContainerHTMLDivElement() {
    const spreadsheetContainerHTMLDivElement = document.createElement("div");

    Object.assign(spreadsheetContainerHTMLDivElement.style, Workbook.style.spreadsheetContainerHTMLDivElement);

    spreadsheetContainerHTMLDivElement.appendChild(this.getTabHTMLTableElement());

    this.#setSpreadsheetContainerHTMLDivElement(spreadsheetContainerHTMLDivElement);

    return spreadsheetContainerHTMLDivElement;
  }

  #createTabHTMLTableElement() {
    const tabHTMLTableElement = this.getActiveSpreadsheet().getHTMLTableElement();

    this.#setTabHTMLTableElement(tabHTMLTableElement);

    return tabHTMLTableElement;
  }

  #createToolbarHTMLDivElement() {
    const toolbarHTMLDivElement = document.createElement("div");

    Object.assign(toolbarHTMLDivElement.style, Workbook.style.toolbarHTMLDivElement);

    this.#setToolbarHTMLDivElement(toolbarHTMLDivElement);

    return toolbarHTMLDivElement;
  }

  #createImportHTMLButtonElement() {
    const importHTMLButtonElement = document.createElement("button");

    importHTMLButtonElement.textContent = "Import Data";
    importHTMLButtonElement.addEventListener("click", () => {
      const htmlInputElement = document.createElement("input");
      htmlInputElement.type = "file";
      htmlInputElement.accept = ".csv";
      htmlInputElement.addEventListener("change", (event) => {
        const file = event.target.files[0];
        const fileReader = new FileReader();
        fileReader.onload = (e) => this.#importCSV(e.target.result);
        fileReader.readAsText(file);
      });
      htmlInputElement.click();
    });

    this.#setImportHTMLButtonElement(importHTMLButtonElement);

    return importHTMLButtonElement;
  }

  /**
   * @returns {this} Workbook
   */
  #setTabsHTMLDivElement(tabsHTMLDivElement) {
    if (!(tabsHTMLDivElement instanceof HTMLDivElement)) {
      throw new Error(`Invalid value: ${tabsHTMLDivElement}`);
    }

    if (this.#tabsHTMLDivElement instanceof HTMLDivElement) {
      this.#tabsHTMLDivElement.replaceWith(tabsHTMLDivElement);
    }
    this.#tabsHTMLDivElement = tabsHTMLDivElement;

    return this;
  }

  #setSpreadsheetContainerHTMLDivElement(spreadsheetContainerHTMLDivElement) {
    if (!(spreadsheetContainerHTMLDivElement instanceof HTMLDivElement)) {
      throw new Error(`Invalid value: ${spreadsheetContainerHTMLDivElement}`);
    }

    this.#spreadsheetContainerHTMLDivElement = spreadsheetContainerHTMLDivElement;

    return this;
  }

  #setTabHTMLTableElement(tabHTMLTableElement) {
    if (!(tabHTMLTableElement instanceof HTMLTableElement)) {
      throw new Error(`Invalid value: ${tabHTMLTableElement}`);
    }

    if (this.#tabHTMLTableElement instanceof HTMLTableElement) {
      this.#tabHTMLTableElement.replaceWith(tabHTMLTableElement);
    }
    this.#tabHTMLTableElement = tabHTMLTableElement;

    return this;
  }

  #setToolbarHTMLDivElement(toolbarHTMLDivElement) {
    if (!(toolbarHTMLDivElement instanceof HTMLDivElement)) {
      throw new Error(`Invalid value: ${toolbarHTMLDivElement}`);
    }

    if (this.#toolbarHTMLDivElement instanceof HTMLDivElement) {
      this.#toolbarHTMLDivElement.replaceWith(toolbarHTMLDivElement);
    }
    this.#toolbarHTMLDivElement = toolbarHTMLDivElement;

    return this;
  }

  #setNewSpreadsheetHTMLButtonElement(newSpreadsheetHTMLButtonElement) {
    if (!(newSpreadsheetHTMLButtonElement instanceof HTMLButtonElement)) {
      throw new Error(`Invalid value: ${newSpreadsheetHTMLButtonElement}`);
    }

    if (this.#newSpreadsheetHTMLButtonElement instanceof HTMLButtonElement) {
      this.#newSpreadsheetHTMLButtonElement.replaceWith(newSpreadsheetHTMLButtonElement);
    }
    this.#newSpreadsheetHTMLButtonElement = newSpreadsheetHTMLButtonElement;

    return this;
  }

  #setImportHTMLButtonElement(htmlButtonElement) {
    if (!(htmlButtonElement instanceof HTMLButtonElement)) {
      throw new Error(`Invalid value: ${htmlButtonElement}`);
    }

    if (this.#importHTMLButtonElement instanceof HTMLButtonElement) {
      this.#importHTMLButtonElement.replaceWith(htmlButtonElement);
    }
    this.#importHTMLButtonElement = htmlButtonElement;

    return this;
  }

  /**
   * Creates a new tab
   *
   * see spreadsheet.exportCSV
   *
   * @param {string} csv [TODO:parameter]
   * @returns {this} Workbook
   */
  #importCSV(csv) {
    this.#newTab(
      new Spreadsheet(
        (() => {
          const spreadsheets = this.getSpreadsheets();
          let name;
          do {
            name = `Sheet${spreadsheets.size + 1}`;
          } while (spreadsheets.has(name));
          return name;
        })(),
        csv.split("\n").map((record) => record.split(",").map((feild) => feild.trim().replace(/\r+/g, ""))),
      ),
    );
    return this;
  }
}
