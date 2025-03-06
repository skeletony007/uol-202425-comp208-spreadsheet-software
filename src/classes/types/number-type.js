class NumberType extends DataType {
  static typeName = "number";
  static rank = 1;

  static test(value) {
    return !isNaN(value) && !isNaN(parseFloat(value));
  }

  static parse(value) {
    return new NumberType(String(parseFloat(value)));
  }
}
