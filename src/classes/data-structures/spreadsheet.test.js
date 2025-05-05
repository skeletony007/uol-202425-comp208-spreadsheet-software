import { beforeAll, describe, expect, test } from "@jest/globals";
import { Spreadsheet } from "./spreadsheet.js";
import { Column } from "./column.js";
import { Cell } from "./cell.js";
import { NullType } from "../types/null-type.js";
import { TextType } from "../types/text-type.js";

describe("Spreadsheet constructor", () => {
  test("can be instanciated with no parameter", () => {
    expect(() => new Spreadsheet()).not.toThrow();
  });

  test("can be instanciated with just a name", () => {
    expect(() => new Spreadsheet("Sheet1")).not.toThrow();
  });

  test("can be instanciated with a name and columns", () => {
    expect(() => new Spreadsheet("Sheet1", [["A1", "B1", "C1"]])).not.toThrow();
  });

  test("instances with non-uniform number of cells in each column", () => {
    /** @type {Spreadsheet} */
    let spreadsheet;
    expect(
      () =>
        (spreadsheet = new Spreadsheet("Sheet1", [
          ["A1", "B1", "C1"],
          ["A2", "B2"],
        ])),
    ).not.toThrow();

    // NOTE: not essential for this specific test, but it is easy to assert here
    expect(spreadsheet.getCellByLabel("C1").getData()).toBeInstanceOf(TextType);

    expect(spreadsheet.getCellByLabel("C2").getData()).toBeInstanceOf(NullType);
  });
});

describe("Spreadsheet implementations", () => {
  /** @type {Spreadsheet} */
  let spreadsheet;
  beforeAll(() => {
    spreadsheet = new Spreadsheet();
  });

  test("initializes with no columns by default", () => {
    expect(spreadsheet.getColumns()).toEqual(new Array());
  });

  test("getHTMLTableElement returns the same instance on repeated calls", () => {
    // spreadsheet HTMLTableElement requires at least one cell
    spreadsheet.setColumns([new Column([new Cell()])]);

    const spreadsheetHTMLTableElement = spreadsheet.getHTMLTableElement();
    expect(spreadsheetHTMLTableElement).toBeInstanceOf(HTMLTableElement);
    expect(spreadsheet.getHTMLTableElement()).toBe(spreadsheetHTMLTableElement);
  });

  test("getFormulaBarHTMLInputElement returns the same instance on repeated calls", () => {
    const spreadsheetFormulaBarHTMLInputElement = spreadsheet.getFormulaBarHTMLInputElement();
    expect(spreadsheetFormulaBarHTMLInputElement).toBeInstanceOf(HTMLInputElement);
    expect(spreadsheet.getFormulaBarHTMLInputElement()).toBe(spreadsheetFormulaBarHTMLInputElement);
  });

  test("getInsertChartHTMLButtonElement returns the same instance on repeated calls", () => {
    const spreadsheetInsertChartHTMLButtonElement = spreadsheet.getInsertChartHTMLButtonElement();
    expect(spreadsheetInsertChartHTMLButtonElement).toBeInstanceOf(HTMLButtonElement);
    expect(spreadsheet.getInsertChartHTMLButtonElement()).toBe(spreadsheetInsertChartHTMLButtonElement);
  });

  test("getSelectionBarHTMLInputElement returns the same instance on repeated calls", () => {
    const spreadsheetSelectionBarHTMLInputElement = spreadsheet.getSelectionBarHTMLInputElement();
    expect(spreadsheetSelectionBarHTMLInputElement).toBeInstanceOf(HTMLInputElement);
    expect(spreadsheet.getSelectionBarHTMLInputElement()).toBe(spreadsheetSelectionBarHTMLInputElement);
  });

  test("getBoldHTMLButtonElement returns the same instance on repeated calls", () => {
    const spreadsheetBoldHTMLButtonElement = spreadsheet.getBoldHTMLButtonElement();
    expect(spreadsheetBoldHTMLButtonElement).toBeInstanceOf(HTMLButtonElement);
    expect(spreadsheet.getBoldHTMLButtonElement()).toBe(spreadsheetBoldHTMLButtonElement);
  });

  test("getItalicHTMLButtonElement returns the same instance on repeated calls", () => {
    const spreadsheetItalicHTMLButtonElement = spreadsheet.getItalicHTMLButtonElement();
    expect(spreadsheetItalicHTMLButtonElement).toBeInstanceOf(HTMLButtonElement);
    expect(spreadsheet.getItalicHTMLButtonElement()).toBe(spreadsheetItalicHTMLButtonElement);
  });

  test("getTabHTMLButtonElement returns the same instance on repeated calls", () => {
    const spreadsheetTabHTMLButtonElement = spreadsheet.getTabHTMLButtonElement();
    expect(spreadsheetTabHTMLButtonElement).toBeInstanceOf(HTMLButtonElement);
    expect(spreadsheet.getTabHTMLButtonElement()).toBe(spreadsheetTabHTMLButtonElement);
  });

  test("setColumns replaces columns", () => {
    const newColumns = [new Column(), new Column(), new Column()];
    spreadsheet.setColumns(newColumns);

    expect(spreadsheet.getColumns().sort()).toEqual(newColumns.sort());
  });
});
