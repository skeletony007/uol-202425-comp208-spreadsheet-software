/**
 * 
 * @class
 * @classdesc Data type for empty cells ("")
 */
class NullType extends DataType {
  static typeName = "null";
  static patterns = [/^$/];
  static rank = 0;

  constructor(value = "") {
    super(value);
  }

  static parse(value) {
    return new NullType(String(value));
  }
}
