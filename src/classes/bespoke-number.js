class BespokeNumber extends BespokeType {
  static typeName = "number";
  static rank = 1;

  static test(value) {
    return !isNaN(value) && !isNaN(parseFloat(value));
  }

  static parse(value) {
    return new BespokeNumber(String(parseFloat(value)));
  }
}
