class TextType extends DataType {
  static typeName = "text";
  static rank = 0;

  static test(value) {
    // It is always possible that a value is data type text
    return true;
  }

  static parse(value) {
    return new TextType(String(value));
  }
}
