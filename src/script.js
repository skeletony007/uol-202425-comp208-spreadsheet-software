let activeCell = null;
let isEditingFormula = false;
let cellData = {};
let dependencyGraph = {};

document.addEventListener("DOMContentLoaded", () => {
  const rows = 20;
  const cols = 30; //Will need to implement logic for AA to increase

  const columnHeaders = document.getElementById("column-headers");
  const tableBody = document.getElementById("spreadsheet-body");
  const formulaBar = document.getElementById("formula-bar");
  const CSV = document.getElementById("csv");
  const exportButton = document.getElementById("export");

  //Column Headers
  for (let col = 0; col < cols; col++) {
    let th = document.createElement("th");
    //th.textContent = col === 0 ? "" : String.fromCharCode(64 + col);
    th.textContent = col === 0 ? "" : getColumnHeader(col);
    columnHeaders.appendChild(th);
  }

  //Row header things
  for (let row = 1; row < rows; row++) {
    let tr = document.createElement("tr");
    let rowHead = document.createElement("th");
    rowHead.textContent = row;
    tr.appendChild(rowHead);

    //Creates cells
    for (let col = 0; col < cols - 1; col++) {
      let cell = document.createElement("td");
      cell.contentEditable = "true";

      //Hidden cell data
      //let cellID = `${String.fromCharCode(65 + col)}${row}`; //A0, B0, C1, etc...
      let cellID = `${getColumnHeader(col + 1)}${row}`;
      cell.id = cellID;
      //cell.dataset.cell = cellID
      cellData[cellID] = {
        element: cell,
        formula: null,
        isBold: false,
        isItalic: false,
        color: "black",
      };
      //dependencyGraph[cellID] = new Set();

      //On single click, allow editing of computed value
      cell.addEventListener("click", () => {
        activeCell = cellID;
        if (!isEditingFormula) {
          handleCellSingleClick(cellID);
        }
      });

      //On double click, allow editing of formula (And hide styling)
      cell.addEventListener("dblclick", () => {
        isEditingFormula = true;
        handleCellDoubleClick(cellID);
        cell.style.fontWeight = "normal";
        cell.style.fontStyle = "normal";
        cell.style.color = "black";
      });

      //On unfocus, reapply styling, recompute formula, and update necessary cells
      cell.addEventListener("blur", (event) => {
        applyStyling(cellID);
        isEditingFormula = false;
        if (cellData[cellID].formula) {
          cell.textContent = evaluateFormula(cellData[cellID].formula, cellID);

          if (detectCycleDFS(cellID, cellData[cellID].formula)) {
            cell.textContent = "Error";
            cellData[cellData[cellID].formula].element.textContent = "Error";
            updateDependencies(cellID);
            return;
          }
        }

        updateDependencies(cellID);
        applyStyling(cellID);
      });

      //Mainly for formula bar update
      cell.addEventListener("focus", () => {
        isEditingFormula = true;
        activeCell = cellID;
        if (cellData[cellID].formula) {
          formulaBar.value = cellData[cellID].formula;
        } else {
          formulaBar.value = cell.textContent;
        }
      });

      //Update cell on Enter press
      cell.addEventListener("keypress", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          cell.blur();
        }
      });

      cell.addEventListener("input", () => {
        handleCellInput(event, cellID);
      });

      tr.appendChild(cell);
    }

    tableBody.appendChild(tr);
  }
  //Commented out code is code for resizing cells. Doesnt work yet so commented out so I can work on other things -will
  // const table = document.getElementById("table")
  // var height = table.offsetHeight;
  // var div = createDiv(height);
  // for(var i = 0; i < table.cols; i++) {
  //   table.rows[1].cells[i].appendChild(div);
  //   div.addEventListener('mouseover', function(e) {
  //     e.target.style.borderRight = '2px solid #0000ff';
  //   });
  // }
  //
  //
  // function createDiv(height) {
  //   var div = document.createElement('div');
  //   div.style.top = '0';
  //   div.style.right = '0';
  //   div.style.width = '5px';
  //   div.style.position = 'absolute';
  //   div.style.cursor = 'col-resize';
  //   div.style.userSelect = 'none';
  //   div.style.height = 100 + 'px';
  //   div.style.borderRight = 'red';
  //   return div;
  // }
  function handleCellInput(event, cellID) {
    const cell = event.target;
    const value = cell.textContent;

    if (value.startsWith("=")) {
      //Need to sort all this out so it's not 300 if value.starts lines
      //For simple = formula
      let referenceID = value.substring(1).toUpperCase(); //=a0 => A0 etc
      clearOldDependencies(cellID);
      if (isValidSumFormula(value)) {
        let sumResult = computeSum(referenceID);
        cell.textContent = sumResult;
        cellData[cellID].formula = referenceID;

        let match = referenceID.match(/^SUM\(([^)]+)\)$/i);
        if (!match) {
          return;
        }
        let range = match[1];
        let cellsInRange = getCellsInRange(range);

        if (cellsInRange.includes(cellID)) {
          cellData[cellID].element.textContent = "ERROR";
          return;
        }

        cellsInRange.forEach((refCell) => {
          if (!dependencyGraph[refCell]) {
            dependencyGraph[refCell] = new Set();
          }
          dependencyGraph[refCell].add(cellID);
        });

        updateCell(cellID);
      }

      if (cellData[referenceID]) {
        cellData[cellID].formula = referenceID;

        if (!dependencyGraph[referenceID]) {
          //If no dependency cet (Should always be one)
          dependencyGraph[referenceID] = new Set();
        }
        dependencyGraph[referenceID].add(cellID); //Add dependency, e.g. B0 referencing A0 adds B0 to A0's set
        updateCell(cellID);
      } else {
        //Need to do anything?
      }
    } else {
      cellData[cellID].formula = null; //Needs to be changed when we have non =CELL formulas
      removeDependency(cellID);
    }
    formulaBar.value = value;
  }

  function handleCellSingleClick(cellID) {
    let cell = cellData[cellID];

    if (cell.formula) {
      cell.element.textContent = evaluateFormula(cell.formula, cellID); //Show computed value
    }
  }

  function handleCellDoubleClick(cellID) {
    let cell = cellData[cellID];

    if (cell.formula) {
      cell.element.textContent = "=" + cell.formula; //Show formula (Only for = right now)
    }
  }

  function updateCell(CellID) {
    let cell = cellData[CellID];

    if (!cell.formula) return;

    let formula = cell.formula.toUpperCase();

    if (isValidSumFormula(formula, CellID)) {
      cell.element.textContent = computeSum(formula, CellID);
    } else {
      let referencedCell = cellData[cell.formula];
      if (referencedCell) {
        cell.element.textContent = referencedCell.element.textContent;
      } else {
        cell.element.textContent = "Not Found";
      }
    }
  }

  function updateDependencies(cellID) {
    if (dependencyGraph[cellID]) {
      dependencyGraph[cellID].forEach((dependentCell) => {
        if (cellData[cellID].element.textContent == "Error") {
          //Propagate error text
          console.log("Setting cell " + dependentCell + " to error");
          cellData[dependentCell].element.textContent = "Error";
          return;
        }
        updateCell(dependentCell);
        updateDependencies(dependentCell);
      });
    }
  }

  function removeDependency(cellID) {
    Object.keys(dependencyGraph).forEach((key) => {
      dependencyGraph[key].delete(cellID);
    });
  }

  function clearOldDependencies(cellID) {
    Object.keys(dependencyGraph).forEach((refCell) => {
      dependencyGraph[refCell].delete(cellID);
      if (dependencyGraph[refCell].size === 0) {
        delete dependencyGraph[refCell]; // Clean up empty entries
      }
    });
  }

  function detectCycleDFS(startCell, targetCell, visited = new Set()) {
    if (!dependencyGraph[targetCell]) {
      return false; //No dependencies
    }

    if (visited.has(targetCell)) {
      return true; //Cycle found
    }

    visited.add(targetCell);

    for (let cell of dependencyGraph[targetCell]) {
      //Main DFS traversal
      if (detectCycleDFS(startCell, cell, visited)) {
        return true;
      }
    }

    return false;
  }

  function computeFormula(refID) {
    let refCell = cellData[refID];
    return refCell ? refCell.element.textContent : "Not Found";
  }

  function evaluateFormula(formula, currentCell) {
    if (!formula || typeof formula !== "string") {
      return null;
    }

    if (isValidSumFormula(formula)) {
      return computeSum(formula, currentCell);
    } else if (cellData[formula]) {
      return computeFormula(formula);
    } else {
      return "Formula error";
    }
  }

  function computeSum(formula, currentCell) {
    let match = formula.match(/^SUM\(([^)]+)\)$/i);
    if (!match) {
      return;
    }
    let range = match[1];
    let cells = getCellsInRange(range);

    if (!cells) {
      return;
    }

    if (cells.includes(currentCell)) {
      return "ERROR";
    }

    if (detectCycleDFS(currentCell, currentCell)) {
      return "ERROR";
    }

    sum = 0;
    cells.forEach((cellID) => {
      let cellVal = cellData[cellID].element.textContent;

      let num = parseFloat(cellVal);
      if (!isNaN(num)) {
        sum += num;
      }
    });

    return sum;
  }

  function getCellsInRange(range) {
    let match = range.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/);

    if (!match) {
      return;
    }

    let [, startCol, startRow, endCol, endRow] = match; //Assign and trim off full match at start

    startRow = parseInt(startRow);
    endRow = parseInt(endRow);
    startCol = getColumnIndex(startCol);
    endCol = getColumnIndex(endCol);

    let selectedCells = [];

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        let cellID = `${getColumnHeader(col)}${row}`;

        selectedCells.push(cellID);
      }
    }

    return selectedCells;
  }

  function isValidSumFormula(formula) {
    if (formula.startsWith("=")) {
      formula = formula.substring(1);
    }
    let match = formula
      .trim()
      .toUpperCase()
      .match(/^SUM\(([A-Z]+\d+):([A-Z]+\d+)\)$/);
    if (!match) return false;

    let [, startCell, endCell] = match;
    return isValidCellReference(startCell) && isValidCellReference(endCell);
  }

  function isValidCellReference(cell) {
    return /^[A-Z]+[0-9]+$/.test(cell);
  }

  function getColumnHeader(col) {
    let label = "";
    while (col > 0) {
      let letterNum = (col - 1) % 26;
      label = String.fromCharCode(65 + letterNum) + label;
      col = Math.floor((col - 1) / 26);
    }
    return label;
  }

  function getColumnIndex(col) {
    let index = 0;
    for (let i = 0; i < col.length; i++) {
      index = index * 26 + (col.charCodeAt(i) - 64);
    }
    return index;
  }

  //Variables for drag select
  const spreadsheet = document.getElementById("table");
  var selectX = 0;
  var selectY = 0;
  var selectEndX = 0;
  var selectEndY = 0;

  //Drag select listeners
  spreadsheet.addEventListener("mousedown", (event) => {
    selectX = event.clientX;
    selectY = event.clientY;
  });

  spreadsheet.addEventListener("mouseup", (event) => {
    selectEndX = event.clientX;
    selectEndY = event.clientY;
    var cell = document.elementFromPoint(selectX, selectY);
    var endcell = document.elementFromPoint(selectEndX, selectEndY);

    //console.log(cell.id, " X: ",selectX, " Y:" ,selectY, "\n",endcell.id, " X: ",selectEndX, " Y: ",selectEndY);
    //No matter the direction of selection, the first cell is the top left and last cell is bottom right.
    //Console log is for debug. For some reason Y increases down the page, not sure if it is an error in my
    //implementation or not but it works for now.

    //Click just one cell (Not necessary just here for debug purposes)
    if (selectX === selectEndX && selectY === selectEndY) {
       console.log(cell.id);
    }
    // Selection to left of original click
    else if (selectX > selectEndX){
      // Left and Up
      if (selectY > selectEndY) {
        console.log(endcell.id, ":", cell.id);
      }
      //Left and Down
      if (selectY < selectEndY) {
        endcell = document.elementFromPoint(selectX, selectEndY);
        cell = document.elementFromPoint(selectEndX, selectY);
        console.log(cell.id, ":", endcell.id);
      }
    }
    //Selection to right of original click
    else if (selectX < selectEndX) {
      //Right and Down (default)
      if(selectY < selectEndY) {
        console.log(cell.id, ":", endcell.id);
      }
      //Right and up
      if (selectY > selectEndY) {
        cell = document.elementFromPoint(selectX, selectEndY);
        endcell = document.elementFromPoint(selectEndX, selectY);
        console.log(cell.id, ":", endcell.id);
      }
    }
  });

  //Basic parsing of CSV file.
  //TODO dynamically size sheet if CSV file is larger than default.
  CSV.addEventListener("change", (event) => {
    const file = event.target.files[0];
    let fileReader = new FileReader();
    fileReader.onload = (e) => {
      const fileContent = e.target.result;
      const split = fileContent.split('\n').map(row => row.split(','));
      console.log(split);
      for(let i = 0; i < split.length; i++) {
        for (let j = 0; j < split[0].length; j++) {
          //TODO - Doesnt work past Z
          let id = String.fromCharCode(65 + j) + (i +1);
          console.log(id);
          let cell = document.getElementById(id);
          cell.innerText = split[i][j];
          fileReader = null;
        }
      }
    }
    fileReader.readAsText(file);

  });

  //Export to CSV file, compatible with Google Sheets.
  exportButton.addEventListener("click", (event) => {
    let CSVstring = "";
    for(let i = 0; i < rows; i++){
      for(let j = 0; j < cols; j++){
        let id = String.fromCharCode(65 + j) + (i +1);
        let cell = document.getElementById(id);
        if (!cell){
          console.log(id);
        }
        else {
          CSVstring += cell.textContent + ',';
        }
      }
      CSVstring += '\n';
    }
    console.log(CSVstring);

    const blob = new Blob([CSVstring],  { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);

    const hyperlink = document.createElement('a');
    hyperlink.href = url;
    hyperlink.download = 'data.csv';
    document.body.appendChild(hyperlink);
    hyperlink.click();
    document.body.removeChild(hyperlink);
    URL.revokeObjectURL(url);

  });


});


//#region Text stuff

function toggleBold() {
  if (activeCell && !isEditingFormula) {
    cell = cellData[activeCell];
    cell.isBold = !cell.isBold;
    applyStyling(activeCell);
  }
}

function toggleItalic() {
  if (activeCell && !isEditingFormula) {
    let cellInfo = cellData[activeCell];
    cellInfo.isItalic = !cellInfo.isItalic;
    applyStyling(activeCell);
  }
}

//Displays floating color select menu.
function toggleColorMenu(){
  var div = document.getElementById("colorMenu")
  var flag = div.getAttribute("data-toggled");
  if (flag === "false"){
    div.style.display = "block";
    div.setAttribute("data-toggled", "true");
  }
  if (flag === "true"){
    div.style.display = "none";
    div.setAttribute("data-toggled", "false");
  }
}

function changeColor(color){
  if (activeCell && !isEditingFormula) {
    let cellInfo = cellData[activeCell];
    cellInfo.color = color;
    applyStyling(activeCell);
  }
}

function applyStyling(cellID) {
  let cell = cellData[cellID];
  if (!isEditingFormula) {
    cell.element.style.fontWeight = cell.isBold ? "bold" : "normal";
    cell.element.style.fontStyle = cell.isItalic ? "italic" : "normal";
    cell.element.style.color = cell.color
  }
}

//TODO Add Rows Cols functions
//arrow key movment
//Cell Resize

///#endregion
