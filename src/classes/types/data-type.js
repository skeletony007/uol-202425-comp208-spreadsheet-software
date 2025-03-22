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

  #value;
  #workbook;

  constructor(value) {
    if (this === DataType) throw new Error(`Cannot construct ${this.name} instances directly`);

    this.setValue(value);
  }

  /**
   * @returns {string}
   */
  getValue() {
    return this.#value;
  }

  /**
   * @returns {Workbook} The Workbook instance encapsulating this DataType
   */
  getWorkbook() {
    return this.#workbook;
  }

  setValue(value) {
    if (!this.constructor.test(value))
      throw new Error(`Invalid value for data type ${this.constructor.getName()}: ${value}`);

    this.#value = value;

    return this;
  }

  /**
   * @param {Workbook} workbook The Workbook instance encapsulating this DataType
   * @returns {DataType} This data type instance
   */
  setWorkbook(workbook) {
    if (this.#workbook)
      throw new Error(`${this.constructor.name} instances can only be assigned a ${Workbook.name} once`);
    if (!(workbook instanceof Workbook)) throw new Error(`Invalid ${Workbook.name}`);

    this.#workbook = workbook;

    return this;
  }

  /**
   * @returns {string} The unique name of this type (for showing in UI buttons
   */
  static getName() {
    if (this === DataType) {
      throw new Error(`Cannot call ${this.getName.name} on abstract class ${this.name}`);
    }

    return this.typeName;
  }

  /**
   * @returns {number} The rank of the type. Higher values mean more descriptive
   */
  static getRank() {
    if (this === DataType) throw new Error(`Cannot call ${this.getRank.name} on abstract class ${this.name}`);

    return this.rank;
  }

  /**
   * @param {string} value The value to be tested
   * @returns {Boolean} True if value can be this data type, false otherwise
   */
  static test(value) {
    if (this === DataType) throw new Error(`Cannot call ${this.test.name} on abstract class ${this.name}`);

    return this.patterns.some((regex) => regex.test(value));
  }

  /**
   * @param {string} value The value to be transformed
   * @returns {DataType} The transformed value in this data type
   */
  static parse(value) {
    if (this === DataType) throw new Error(`Cannot call ${this.parse.name} on abstract class ${this.name}`);

    throw new Error(
      `Abstract method ${this.parse.name} must be implemented explicitly for data type ${this.getName()} (and every other implementation of ${DataType.name})`,
    );
  }
}
