/**
 *
 * @class
 * @abstract
 * @classdesc Simulates abstract class for bespoke types
 */
class BespokeType {
  /* The unique name of this type (for showing on buttons, etc.) */
  static typeName;

  static patterns = [];

  /* 0 (zero) is the lowest rank. A higher rank means that a type is more descriptive of the value */
  static rank = 0; // the lowest rank is the default.

  value;

  constructor(value) {
    if (new.target === BespokeType) {
      throw new TypeError("Cannot construct BespokeType instances directly");
    }

    this.setValue(value);
  }

  /**
   * @returns {string}
   */
  getValue() {
    return this.value;
  }

  setValue(value) {
    if (!this.constructor.test(value)) {
      throw new TypeError(`Invalid value for type: ${this.constructor.typeName}`);
    }

    this.value = value;

    return this;
  }

  /**
   * @returns {string} The unique name of this type (for showing in UI buttons
   */
  static getName() {
    return this.typeName;
  }

  /**
   * @returns {number} The rank of the type. Higher values mean more descriptive
   */
  static getRank() {
    if (this === BespokeType) {
      throw new TypeError("Cannot call getRank() on abstract class BespokeType.");
    }

    return this.rank;
  }

  /**
   * @param {string} value The value to be tested
   * @returns {Boolean} True if value can be this BespokeType, false otherwise
   */
  static test(value) {
    if (this === BespokeType) {
      throw new TypeError("Cannot call test() on abstract class BespokeType.");
    }

    return this.patterns.some((regex) => regex.test(value));
  }

  /**
   * @param {string} value The value to be transformed
   * @returns {Type} The transformed value in this type
   */
  static parse(value) {
    throw new Error('Abstract method "parse" must be implemented');
  }
}
