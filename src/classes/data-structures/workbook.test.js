import { beforeAll, describe, expect, test } from "@jest/globals";
import { Workbook } from "./workbook.js";
import { Spreadsheet } from "./spreadsheet.js";

describe("Workbook constructor", () => {
  test("can be instanciated with no parameter", () => {
    expect(() => new Workbook()).not.toThrow();
  });

  test("can be instanciated with set of spreadsheets", () => {
    expect(() => new Workbook(new Set())).not.toThrow();

    // Each workbook spreadsheet requires at least one cell because spreadsheet
    // HTMLTableElement requires at least one cell and workbook depends on
    // HTMLTableElement.
    expect(() => new Workbook(new Set([new Spreadsheet()]))).toThrow();

    expect(() => new Workbook(new Set([new Spreadsheet("Sheet1", [["A1", "B1", "C1"]])]))).not.toThrow();
  });
});

describe("Workbook implementations", () => {
  /** @type {Workbook} */
  let workbook;
  beforeAll(() => {
    workbook = new Workbook();
  });

  test("initialises with a single spreadsheet by default", () => {
    expect(workbook.getSpreadsheets().size).toBe(1);
  });

  test("getTabsHTMLDivElement returns the same instance on repeated calls", () => {
    const workbookTabsHTMLDivElement = workbook.getTabsHTMLDivElement();
    expect(workbookTabsHTMLDivElement).toBeInstanceOf(HTMLDivElement);
    expect(workbook.getTabsHTMLDivElement()).toBe(workbookTabsHTMLDivElement);
  });

  test("getSpreadsheetContainerHTMLDivElement returns the same instance on repeated calls", () => {
    const workbookSpreadsheetContainerHTMLDivElement = workbook.getSpreadsheetContainerHTMLDivElement();
    expect(workbookSpreadsheetContainerHTMLDivElement).toBeInstanceOf(HTMLDivElement);
    expect(workbook.getSpreadsheetContainerHTMLDivElement()).toBe(workbookSpreadsheetContainerHTMLDivElement);
  });

  test("getTabHTMLTableElement returns the same instance on repeated calls", () => {
    const workbookTabHTMLTableElement = workbook.getTabHTMLTableElement();
    expect(workbookTabHTMLTableElement).toBeInstanceOf(HTMLTableElement);
    expect(workbook.getTabHTMLTableElement()).toBe(workbookTabHTMLTableElement);
  });

  test("getToolbarHTMLDivElement returns the same instance on repeated calls", () => {
    const workbookToolbarHTMLDivElement = workbook.getToolbarHTMLDivElement();
    expect(workbookToolbarHTMLDivElement).toBeInstanceOf(HTMLDivElement);
    expect(workbook.getToolbarHTMLDivElement()).toBe(workbookToolbarHTMLDivElement);
  });
});
