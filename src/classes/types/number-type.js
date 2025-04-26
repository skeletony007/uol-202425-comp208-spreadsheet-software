import { DataType } from "./data-type.js";

export class NumberType extends DataType {
  static typeName = "number";
  static patterns = [/^-?\d*\.?\d+$/];
  static rank = 2;

  static parse(value) {
    return new NumberType(String(parseFloat(value)));
  }
}
