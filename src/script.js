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
workbook = new Workbook([spreadsheet]);

//#endregion

//#region toolbar
function importData(data){
  let fullData = new Array(1000)
      .fill()
      .map(() => Array(27).fill(""));
  console.log(data);
  for(let i=0; i < data.length; i++){
    for(let j = 0; j < data[0].length; j++){
      fullData[i][j] = data[i][j];
    }
  }
  const importedSheet = new Spreadsheet("Imported Sheet", fullData);
  workbook.setSpreadsheets([importedSheet])
  currentSpreadsheet = importedSheet;
  //Replace html elements
  document.getElementById("spreadsheet-container").children[1].remove();
  document.getElementById("spreadsheet-container").appendChild(importedSheet.getHTMLTableElement())
  document.getElementById("formula-bar").replaceWith(importedSheet.getFormulaBarHTMLInputElement());
  document.getElementById("selection-bar").replaceWith(importedSheet.getSelectionBarHTMLInputElement());
}

function toggleColorMenu(){
  let menu = document.getElementById("colorMenu")
  if(menu.getAttribute("data-toggled") == "false"){
    menu.setAttribute("data-toggled", "true");
    menu.style.display = "block";
  }
  else{
    menu.setAttribute("data-toggled", "false");
    menu.style.display = "none";
  }
}
function changeColor(color){
  const selectedCells = currentSpreadsheet.getSelectedCells();
  selectedCells.forEach((cell) => cell.setTextColor(color));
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

//#endregion

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("spreadsheet-container").appendChild(spreadsheet.getHTMLTableElement());
  document.getElementById("formula-bar").replaceWith(spreadsheet.getFormulaBarHTMLInputElement());
  document.getElementById("selection-bar").replaceWith(spreadsheet.getSelectionBarHTMLInputElement());
  document.getElementById("bold-button").replaceWith(spreadsheet.getBoldHTMLButtonElement());
  document.getElementById("italic-button").replaceWith(spreadsheet.getItalicHTMLButtonElement());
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
          split[i][j] = split[i][j].trim().replace(/\r+/g, "");

        }
      }
      importData(split);
      fileReader = null;
    }
    fileReader.readAsText(file);

  });
});
