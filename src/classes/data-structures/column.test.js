import { beforeEach, describe, expect, test } from "@jest/globals";
import { Cell } from "./cell.js";
import { Column } from "./column.js";
import { NullType } from "../types/null-type.js";
import { TextType } from "../types/text-type.js";
import { NumberType } from "../types/number-type.js";
import { FormulaType } from "../types/formula-type.js";
import { DateType } from "../types/date-type.js";

describe("Column constructor", () => {
  test("can be instanciated with no parameter", () => {
    expect(() => new Column()).not.toThrow();
  });

  test("can be instanciated with array of cells", () => {
    expect(() => new Column(new Array())).not.toThrow();
    expect(() => new Column([new Cell(), new Cell(), new Cell()])).not.toThrow();
  });

  test("can be instanciated with array of cells and bestFitType", () => {
    expect(() => new Column(new Array(), TextType)).not.toThrow();

    // Best fit type cannot be null data type
    expect(() => new Column(new Array(), NullType)).toThrow();
  });
});

describe("Column implementations", () => {
  /** @type {Column} */
  let column;
  beforeEach(() => {
    column = new Column();
  });

  test("initializes with no cells by default", () => {
    expect(column.getCells()).toEqual(new Array());
  });

  test("setCells replaces cells", () => {
    const newCells = [new Cell(), new Cell(), new Cell()];
    column.setCells(newCells);

    expect(column.getCells().sort()).toEqual(newCells.sort());
  });

  test("getCompatibleTypes returns expected types", () => {
    // No cells is compatible with all data types except NullType and FormulaType
    expect(column.getCompatibleTypes()).toEqual(
      Cell.getAvailableTypes().filter((dataType) => !(dataType == NullType || dataType == FormulaType)),
    );

    column.setCells([new Cell(new TextType("Hello")), new Cell(new TextType("world")), new Cell(new TextType("!"))]);
    expect(column.getCompatibleTypes()).toEqual([TextType]);

    // FormulaType is not suggested as a compatible type
    column.setCells([new Cell(new TextType("=E4"))]);
    expect(column.getCompatibleTypes()).toEqual([TextType]);

    column.setCells([new Cell(new TextType("20250505")), new Cell(new TextType("20250506"))]);
    expect(column.getCompatibleTypes().sort()).toEqual([TextType, NumberType, DateType].sort());

    column.setCells([new Cell(new TextType("1")), new Cell(new TextType("1")), new Cell(new TextType("1"))]);
    expect(column.getCompatibleTypes().sort()).toEqual([TextType, NumberType].sort());
  });

  test("setBestFitType and getBestFitType", () => {
    expect(column.getBestFitType()).toBe(TextType);

    column.setBestFitType(NumberType);
    expect(column.getBestFitType()).toBe(NumberType);

    expect(() => column.setBestFitType(NullType)).toThrow();
    expect(() => column.setBestFitType(FormulaType)).toThrow();
    expect(column.getBestFitType()).toBe(NumberType);

    column.setCells([new Cell(new TextType("1")), new Cell(new TextType("1")), new Cell(new TextType("1"))]);

    expect(() => column.setBestFitType(TextType)).not.toThrow();
    expect(column.getBestFitType()).toBe(TextType);

    expect(() => column.setBestFitType(NumberType)).not.toThrow();
    expect(column.getBestFitType()).toBe(NumberType);

    expect(() => column.setBestFitType(DateType)).toThrow();
    expect(column.getBestFitType()).toBe(NumberType);
  });

  test("getCellByLabel", () => {
    const a = new Cell(new TextType("A"));
    const b = new Cell(new TextType("B"));
    const c = new Cell(new TextType("C"));

    column.setCells([a, b, c]);

    expect(column.getCellByLabel("1")).toBe(a);
    expect(column.getCellByLabel("2")).toBe(b);
    expect(column.getCellByLabel("3")).toBe(c);
  });
});
