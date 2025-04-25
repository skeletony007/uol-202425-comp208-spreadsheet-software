import { Workbook, Spreadsheet } from "./classes/index.js";
//#region initialise spreadsheets and formulaEngine

// Create a new spreadsheet with a 27 by 1000 array of ""
const spreadsheet = new Spreadsheet(
  "Sheet1",
  Array(1000)
    .fill()
    .map(() => Array(27).fill("")),
);
let currentSpreadsheet = spreadsheet

// Coordinate the spreadsheets using a Workbook
const workbook = new Workbook([spreadsheet]);

//#endregion

//#region toolbar
let colorMenuIsToggled = false;

function importData(data){
  let fullData = new Array(1000)
      .fill()
      .map(() => Array(27).fill(""));
  console.log(data);
  for(let i=0; i < data.length; i++){
    for(let j = 0; j < data[0].length; j++){
      if(fullData[i][j] != undefined) {
        fullData[i][j] = data[i][j];
      }
    }
  }
  const importedSheet = new Spreadsheet("Imported Sheet", fullData);
  workbook.setSpreadsheets([importedSheet])
  currentSpreadsheet = importedSheet;
  //Replace html elements
  document.getElementById("spreadsheet-container").children[1].remove();
  replaceDOMElements(importedSheet);
}


function toggleColorMenu(type){
  let menu = document.getElementById("colorMenu");
  let bgToggle = menu.getAttribute("data-bg-color-toggled");
  let textToggle = menu.getAttribute("data-text-color-toggled");
  //Handles button press from closed menu
  if (!colorMenuIsToggled) {
    if (type === "background"){
      menu.setAttribute("data-bg-color-toggled", "true");
    }
    else if (type === "text"){
      menu.setAttribute("data-text-color-toggled", "true");
    }
    menu.style.display = "block";
    colorMenuIsToggled = true;
  }
  //Handles button pressed when menu already open
  else{
    if (type === "background"){
      if (bgToggle === "true") {
        menu.setAttribute("data-bg-color-toggled", "false");
        menu.style.display = "none";
        colorMenuIsToggled = false;
      }
      if (textToggle === "true") {
        menu.setAttribute("data-text-color-toggled", "false");
        menu.setAttribute("data-bg-color-toggled", "true");
      }
    }
    else if (type === "text"){
      if (bgToggle === "true") {
        menu.setAttribute("data-bg-color-toggled", "false");
        menu.setAttribute("data-text-color-toggled", "true");
      }
      if (textToggle === "true") {
        menu.setAttribute("data-text-color-toggled", "false");
        menu.style.display = "none";
        colorMenuIsToggled = false;
      }
    }
  }
}
function changeColor(color){
  let menu = document.getElementById("colorMenu");
  const selectedCells = currentSpreadsheet.getSelectedCells();
  if(menu.getAttribute("data-text-color-toggled") === "true") {
    selectedCells.forEach((cell) => cell.setTextColor(color));
  }
  if(menu.getAttribute("data-bg-color-toggled") === "true") {
    selectedCells.forEach((cell) => cell.setBackgroundColor(color));
  }
}

function toggleBold() {
  // TODO: Bold should toggle all cells in the same direction Bold <-> not Bold
  const selectedCells = currentSpreadsheet.getSelectedCells();
  selectedCells.forEach((cell) => cell.setIsBold(!cell.getIsBold()));
}

function toggleItalic() {
  // TODO: Italic button should toggle all cells in the same direction Italic <-> not Italic
  const selectedCells = currentSpreadsheet.getSelectedCells();
  selectedCells.forEach((cell) => cell.setIsItalic(!cell.getIsItalic()));
}
function replaceDOMElements(spreadsheet){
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
}
//#endregion

document.addEventListener("DOMContentLoaded", () => {
  replaceDOMElements(spreadsheet);
  document.toggleColorMenu = toggleColorMenu;
  document.changeColor = changeColor;

  const CSV = document.getElementById("csv");
  CSV.addEventListener("change", (event) => {
    const file = event.target.files[0];
    let fileReader = new FileReader();
    fileReader.onload = (e) => {
      const fileContent = e.target.result;
      const split = fileContent.split('\n').map(row => row.split(','));
      console.log(split);
      for(let i = 0; i < split.length; i++) {
        for (let j = 0; j < split[0].length; j++) {
          if(split[i][j] != undefined){
            split[i][j] = split[i][j].trim().replace(/\r+/g, "");
          }

        }
      }
      importData(split);
      fileReader = null;
    }
    fileReader.readAsText(file);

  });

  const exportButton = document.getElementById("export");
  exportButton.addEventListener("click", () => {
    let CSVArray = [];
    let CSVString = "";

    currentSpreadsheet.setFullSheetSelection();
    const cells = currentSpreadsheet.getSelectedCells();
    cells.forEach((cell, index) => {
      let string = "";
      const column = cell.getColumn();
      const columnIndex = currentSpreadsheet.getColumnIndexByColumn().get(column);
      const rowIndex = column.getCellIndexByCell().get(cell);
      //Add new empty array for each row
      if(rowIndex === 0){
        CSVArray.push([]);
      }

      string += (cell.getData().getValue());
      //New line and no comma at the end of each array except for last element in last array
      if (columnIndex === 26){
        if(rowIndex !== 999) {
          string += ("\r\n")
        }
      }

      else{
        string += (",");
      }
      CSVArray[columnIndex].push(string);
    });

    for(let i = 0; i < CSVArray[0].length; i++){
      for(let j = 0; j < CSVArray.length; j++){
        CSVString += CSVArray[j][i];
      }
    }
    console.log(CSVArray);
    //Clean up large array
    CSVArray = null;

    //File Creation
    const blob = new Blob([CSVString],  { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    //Automatic Download
    const hyperlink = document.createElement('a');
    hyperlink.href = url;
    hyperlink.download = 'data.csv';
    document.body.appendChild(hyperlink);
    hyperlink.click();
    document.body.removeChild(hyperlink);
    URL.revokeObjectURL(url);
  });
});


