import { NumberType } from "../types/index.js";
import { Spreadsheet, Cell } from "../data-structures/index.js";

import { DataType } from "./data-type.js";

export class FormulaType extends DataType {
  static typeName = "formula";
  static patterns = [/^\=.+$/];
  static rank = Infinity;

  static parse(value) {
    return new this(String(value));
  }

  /**
   * @param {DataType} dataType FormulaType (or DataType) instance
   * @param {Set<DataType>} visited Set of all visited DataType instances during this evaluation path (for DFS)
   * @param {DataType} lastVisited the last visited DataType instance (always FormulaType)
   * @param {Cell} cause Cause (for DependencyGraph)
   * @returns {string} Formula result
   */
  static evaluate(dataType, visited = new Set(), lastVisited = null, cause = null) {
    if (!(visited instanceof Set)) throw new Error(`Parameter visited must be a ${Set.name}`);
    if (lastVisited && !(lastVisited instanceof FormulaType)) throw new Error();
    if (cause && !(cause instanceof Cell)) throw new Error();

    if (visited.has(dataType)) {
      const dependencyGraph = dataType.getCell().getColumn().getSpreadsheet().getWorkbook().getDependencyGraph();
      dependencyGraph.removeDependenciesByCause(cause);

      throw new Error(`DFS cycle found on ${this.getName()}`);
    }

    if (lastVisited && cause) {
      const dependencyGraph = dataType.getCell().getColumn().getSpreadsheet().getWorkbook().getDependencyGraph();
      dependencyGraph.addDependency(dataType.getCell(), lastVisited.getCell(), cause);
    }

    if (!(dataType instanceof this)) return dataType.getValue();

    // NOTE: Now we know that DataType is of data type formula (this, FormulaType)
    const formulaTypeValue = dataType.getValue();

    const sumMatch = formulaTypeValue.match(/^=SUM\(([A-Z]+\d+):([A-Z]+\d+)\)$/);
    if (sumMatch) {
      const spreadsheet = dataType.getCell().getColumn().getSpreadsheet();
      const range = `${sumMatch[1]}:${sumMatch[2]}`;

      const labels = Spreadsheet.getCellLabelsInRange(range);
      const values = FormulaType.getNumericValuesFromLabels(labels, spreadsheet, dataType, visited, dataType.getCell());

      const total = values.reduce((sum, val) => sum + val, 0);
      return String(total);
    }

    const averageMatch = formulaTypeValue.match(/^=AVERAGE\(([A-Z]+\d+):([A-Z]+\d+)\)$/);
    if (averageMatch) {
      const spreadsheet = dataType.getCell().getColumn().getSpreadsheet();
      const range = `${averageMatch[1]}:${averageMatch[2]}`;

      const labels = Spreadsheet.getCellLabelsInRange(range);
      const values = FormulaType.getNumericValuesFromLabels(labels, spreadsheet, dataType, visited, dataType.getCell());
      const total = values.reduce((sum, val) => sum + val, 0);
      const average = total / values.length;

      if (values.length === 0) return "0";
      return String(Number(average.toFixed(4)));
    }

    const minMatch = formulaTypeValue.match(/^=MIN\(([A-Z]+\d+):([A-Z]+\d+)\)$/);
    if (minMatch) {
      const spreadsheet = dataType.getCell().getColumn().getSpreadsheet();
      const labels = Spreadsheet.getCellLabelsInRange(`${minMatch[1]}:${minMatch[2]}`);
      const values = FormulaType.getNumericValuesFromLabels(labels, spreadsheet, dataType, visited, dataType.getCell());

      if (values.length === 0) return "0";
      return String(Math.min(...values));
    }

    const maxMatch = formulaTypeValue.match(/^=MAX\(([A-Z]+\d+):([A-Z]+\d+)\)$/);
    if (maxMatch) {
      const spreadsheet = dataType.getCell().getColumn().getSpreadsheet();
      const labels = Spreadsheet.getCellLabelsInRange(`${maxMatch[1]}:${maxMatch[2]}`);
      const values = FormulaType.getNumericValuesFromLabels(labels, spreadsheet, dataType, visited, dataType.getCell());

      if (values.length === 0) return "0";
      return String(Math.max(...values));
    }

    const match = formulaTypeValue.match(/^=([A-Z]+)(\d+)$/); // Formula is a single-cell reference (e.g. "E4")
    if (match)
      return this.evaluate(
        dataType.getCell().getColumn().getSpreadsheet().getCellByLabel(`${match[1]}${match[2]}`).getData(),
        new Set(visited).add(dataType),
        dataType,
        cause ? cause : dataType.getCell(),
      );

    // Formula is a cross workbook reference (e.g. "=Sheet2!E4")
    const crossWorkbookSingleCellReferenceMatch = formulaTypeValue.match(/^=([A-Za-z0-9_]+)!([A-Z]+)(\d+)$/);
    if (crossWorkbookSingleCellReferenceMatch)
      return this.evaluate(
        dataType
          .getCell()
          .getColumn()
          .getSpreadsheet()
          .getWorkbook()
          .getSpreadsheetsByName()
          .get(crossWorkbookSingleCellReferenceMatch[1])
          .getCellByLabel(`${crossWorkbookSingleCellReferenceMatch[2]}${crossWorkbookSingleCellReferenceMatch[3]}`)
          .getData(),
        new Set(visited).add(dataType),
        dataType,
        cause ? cause : dataType.getCell(),
      );

    throw new Error(`Could not evaluate formula: ${formulaTypeValue}`);
  }

  static getNumericValuesFromLabels(labels, spreadsheet, dataType, visited, cause = null) {
    const values = [];

    for (const label of labels) {
      const refCell = spreadsheet.getCellByLabel(label);
      const refCellData = refCell.getData();

      const value = FormulaType.evaluate(
        refCellData,
        new Set(visited).add(dataType),
        dataType,
        cause ? cause : dataType.getCell(),
      );

      if (NumberType.test(value)) {
        values.push(Number(value));
      }
    }

    return values;
  }
}
