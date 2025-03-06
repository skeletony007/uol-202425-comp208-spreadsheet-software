/**
 *
 * @class
 * @abstract
 * @classdesc Simulates abstract class for data types
 */
class DataType {
  /* The unique name of this type (for showing on buttons, etc.) */
  static typeName;

  static patterns = [];

  /* 0 (zero) is the lowest rank. A higher rank means that a type is more descriptive of the value */
  static rank = 0; // the lowest rank is the default.

  value;

  constructor(value) {
    if (new.target === DataType) {
      throw new TypeError(`Cannot construct ${DataType.name} instances directly`);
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
      throw new TypeError(`Invalid value for data type: ${this.constructor.getName()}`);
    }

    this.value = value;

    return this;
  }

  /**
   * @returns {string} The unique name of this type (for showing in UI buttons
   */
  static getName() {
    if (this === DataType) {
      throw new TypeError(`Cannot call ${this.getName.name} on abstract class ${DataType.name}`);
    }

    return this.typeName;
  }

  /**
   * @returns {number} The rank of the type. Higher values mean more descriptive
   */
  static getRank() {
    if (this === DataType) {
      throw new TypeError(`Cannot call ${this.getRank.name} on abstract class ${DataType.name}`);
    }

    return this.rank;
  }

  /**
   * @param {string} value The value to be tested
   * @returns {Boolean} True if value can be this data type, false otherwise
   */
  static test(value) {
    if (this === DataType) {
      throw new TypeError(`Cannot call ${this.test.name} on abstract class ${DataType.name}`);
    }

    return this.patterns.some((regex) => regex.test(value));
  }

  /**
   * @param {string} value The value to be transformed
   * @returns {Type} The transformed value in this type
   */
  static parse(value) {
    if (this === DataType) {
      throw new TypeError(`Cannot call ${this.parse.name} on abstract class ${DataType.name}`);
    }

    throw new Error(
      `Abstract method ${DataType.parse.name} must be implemented for data type: ${this.constructor.typeName}`,
    );
  }
}
