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

//#region toolbar

function toggleBold() {
  // TODO: Bold should toggle all cells in the same direction Bold <-> not Bold
  const selectedCells = spreadsheet.getSelectedCells();
  selectedCells.forEach((cell) => cell.setIsBold(!cell.getIsBold()));
}

function toggleItalic() {
  // TODO: Italic button should toggle all cells in the same direction Italic <-> not Italic
  const selectedCells = spreadsheet.getSelectedCells();
  selectedCells.forEach((cell) => cell.setIsItalic(!cell.getIsItalic()));
}

//#endregion

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("spreadsheet-container").appendChild(spreadsheet.getHTMLTableElement());
  document.getElementById("formula-bar").replaceWith(spreadsheet.getFormulaBarHTMLInputElement());
  document.getElementById("selection-bar").replaceWith(spreadsheet.getSelectionBarHTMLInputElement());
});
