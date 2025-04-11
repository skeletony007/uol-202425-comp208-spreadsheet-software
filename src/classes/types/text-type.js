class TextType extends DataType {
  static typeName = "text";
  static patterns = [/^.+$/];
  static rank = 1;

  static parse(value) {
    return new TextType(String(value));
  }
}
