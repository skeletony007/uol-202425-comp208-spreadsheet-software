import { beforeEach, describe, expect, test } from "@jest/globals";
import { Cell } from "./cell.js";
import { NullType } from "../types/null-type.js";
import { TextType } from "../types/text-type.js";
import { FormulaType } from "../types/formula-type.js";
import { DateType } from "../types/date-type.js";
import { NumberType } from "../types/number-type.js";

describe("Cell constructor", () => {
  test("can be instanciated with no parameter", () => {
    expect(() => new Cell()).not.toThrow();
  });

  test("can be instanciated with a custom data type", () => {
    expect(() => new Cell(new NullType())).not.toThrow();
    expect(() => new Cell(new TextType("Hello world!"))).not.toThrow();
  });
});

describe("Cell implementations", () => {
  /** @type {Cell} */
  let cell;
  beforeEach(() => {
    cell = new Cell();
  });

  test("initializes with custom type null by default", () => {
    expect(cell.getData()).toBeInstanceOf(NullType);
  });

  test("getHTMLTableCellElement returns the same instance on repeated calls", () => {
    const cellHTMLTableCellElement = cell.getHTMLTableCellElement();
    expect(cellHTMLTableCellElement).toBeInstanceOf(HTMLTableCellElement);
    expect(cell.getHTMLTableCellElement()).toBe(cellHTMLTableCellElement);
  });

  test("setData replaces stored data type and value", () => {
    cell.setData(new TextType("Hello world!"));

    expect(cell.getData()).toBeInstanceOf(TextType);
    expect(cell.getData().getValue()).toBe("Hello world!");
  });

  test("getCompatibleTypes returns expected types for various custom type text values", () => {
    // data type null is compatible with all other data types
    expect(cell.getCompatibleTypes().sort()).toEqual(Cell.getAvailableTypes().sort());

    cell.setData(new TextType("Hello world!"));
    expect(cell.getCompatibleTypes()).toEqual([TextType]);

    cell.setData(new TextType("=E4"));
    expect(cell.getCompatibleTypes().sort()).toEqual([TextType, FormulaType].sort());

    cell.setData(new TextType("20250505"));
    expect(cell.getCompatibleTypes().sort()).toEqual([TextType, NumberType, DateType].sort());

    cell.setData(new TextType("111"));
    expect(cell.getCompatibleTypes().sort()).toEqual([TextType, NumberType].sort());
  });
});
