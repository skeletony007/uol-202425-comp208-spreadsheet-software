class Formula extends BespokeType {
  static typeName = "formula";
  static patterns = [/^=.*$/];
  static rank = Infinity;

  getValue() {
    return formulaEngine.evaluate(this.value);
  }

  /**
   * @returns {string} The formula
   */
  getFormula() {
    return this.value;
  }

  static parse(value) {
    return new Formula(String(value));
  }
}
