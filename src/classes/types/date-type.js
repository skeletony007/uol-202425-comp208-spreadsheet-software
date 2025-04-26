import { DataType } from "./data-type.js";

export class DateType extends DataType {
  static typeName = "date";
  static patterns = [
    /^\d{4}[01]\d[0-3]\d$/, // YYYYMMDD (e.g., 20250201)
    /^\d{2}-\d{2}-\d{4}$/, // DD-MM-YYYY (e.g., 09-12-2003)
    /^\d{1-2}\/\d{1-2}\/\d{4}$/, // DD/MM/YYYY (e.g., 12/09/2002)
  ];
  static rank = 3;

  static parse(value) {
    const date = new Date(value);
    return new this(`${date.getDate()}/${date.getMonth()}/${date.getFullYear()}`);
  }
}
