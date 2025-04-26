import { describe, expect, test, beforeEach } from "@jest/globals";
import { Cell } from "../data-structures/index.js";
import { DataType } from "./data-type.js";

/**
 *
 * @class
 * @implements {DataType}
 * @classdesc Implementation for these tests
 */
class CustomDataType extends DataType {
  static typeName = "custom";
  static patterns = [/^foo$/];
  static rank = Infinity;

  static parse(value) {
    return new this(String(value));
  }
}

describe("Abstract", () => {
  test("throws on direct instantiation", () => {
    expect(() => {
      new DataType();
    }).toThrow("Cannot construct DataType instances directly");
  });
});

describe("Implementation instantiation", () => {
  test("constructor with valid value", () => {
    expect(() => new CustomDataType("foo")).not.toThrow();
  });

  test("constructor throws on invalid value", () => {
    expect(() => new CustomDataType("bar")).toThrow("Invalid value for data type");
  });
});

describe("Implementation", () => {
  /** @type {CustomDataType} */
  let customDataType;

  beforeEach(() => {
    customDataType = new CustomDataType("foo");
  });

  test("get value", () => {
    expect(customDataType.getValue()).toBe("foo");
  });

  test("set cell", () => {
    const cell = new Cell();
    expect(() => customDataType.setCell(cell)).not.toThrow();

    expect(customDataType.getCell()).toBe(cell);
    expect(() => customDataType.setCell(new Cell())).toThrow();
  });
});
