import { describe, expect, test, beforeEach } from "@jest/globals";
import { FormulaType } from "./formula-type.js";
import { Workbook, Spreadsheet, Cell } from "../data-structures/index.js";

describe("Evaluate formula", () => {
  /** @type {Spreadsheet} */
  let spreadsheet;

  beforeEach(() => {
    spreadsheet = new Spreadsheet("Sheet1", [
      ["1", "2", "3", "4", "5"],
      ["6", "7", "8", "9", "10"],
      ["11", "12", "13", "14", "15"],
    ]);
    new Workbook(new Set([spreadsheet]));
  });

  test("cell reference", () => {
    const cell = spreadsheet.getCellByLabel("A1");
    cell.setData(new FormulaType("=A2"));
    expect(FormulaType.evaluate(cell.getData())).toBe("6");
  });

  test("sum", () => {
    const cell = spreadsheet.getCellByLabel("A1");
    cell.setData(new FormulaType("=SUM(B2:D3)"));
    expect(FormulaType.evaluate(cell.getData())).toBe("63");
  });
});
