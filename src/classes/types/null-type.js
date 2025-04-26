import { DataType } from "./data-type.js";

/**
 *
 * @class
 * @classdesc Data type for empty cells ("")
 */
export class NullType extends DataType {
  static typeName = "null";
  static patterns = [/^$/];
  static rank = 0;

  constructor(value = "") {
    super(value);
  }

  static parse(_) {
    return new this();
  }
}
