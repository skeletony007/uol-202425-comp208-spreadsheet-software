class BespokeText extends BespokeType {
  static typeName = "text";
  static rank = 0;

  static test(value) {
    // It is always possible that a value is BespokeText
    return true;
  }

  static parse(value) {
    return new BespokeText(String(value));
  }
}
