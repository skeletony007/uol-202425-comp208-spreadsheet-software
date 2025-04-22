import { Workbook, Spreadsheet } from "./classes/index.js";

//#region initialise spreadsheets and formulaEngine

// Create a new spreadsheet with a 27 by 1000 array of ""
const spreadsheet = new Spreadsheet(
  "Sheet1",
  Array(1000)
    .fill()
    .map(() => Array(27).fill("")),
);

// Coordinate the spreadsheets using a Workbook
new Workbook([spreadsheet]);

//#endregion

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("spreadsheet-container").appendChild(spreadsheet.getHTMLTableElement());
  document.getElementById("formula-bar").replaceWith(spreadsheet.getFormulaBarHTMLInputElement());
  document.getElementById("selection-bar").replaceWith(spreadsheet.getSelectionBarHTMLInputElement());
  document.getElementById("bold-button").replaceWith(spreadsheet.getBoldHTMLButtonElement());
  document.getElementById("italic-button").replaceWith(spreadsheet.getItalicHTMLButtonElement());
  document.getElementById("insert-chart-button").addEventListener("click", () => {
    document.getElementById("chart-modal").style.display = "block";
  });
  document.getElementById("chart-title-input").replaceWith(spreadsheet.getChartTitleInputElement());
  document.getElementById("label-range-input").replaceWith(spreadsheet.getLabelRangeInputElement());
  document.getElementById("value-range-input").replaceWith(spreadsheet.getValueRangeInputElement());

  document.getElementById("generate-chart").replaceWith(spreadsheet.getGenerateChartButtonElement());
  document.getElementById("chart-container").replaceWith(spreadsheet.getChartContainer());

  
});
