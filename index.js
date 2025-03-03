var gridArray = [];
var rows = 25;
var cols = 14;
var oldRows = 0;
var oldCols = 0;
var selected = "A1";
const rowsAddNumber = 10;
const regexFormula = new RegExp("^=(.+)");
const columnButton = document.getElementById("columnAdd");
const addRowButton = document.getElementById("rowAdd");
const boldButton = document.getElementById("boldButton");
var csv = ",1,2\n" +
    "A2,B2,C2\n" +
    "A3,B3,C3\n" +
    "A4,B4,C4";


columnButton.addEventListener("click", function () {
    //Stops at table header of Z
    if (cols < 26) {
        cols++;
        updateGrid(rows, cols);
        addColumn();
        console.log(gridArray);
    }
    else{
        alert("Maximum amount of columns reached.");
    }
});

addRowButton.addEventListener("click", function () {
    addRow(rowsAddNumber);
    updateGrid(rows, cols);
    console.log(gridArray);
});

//gridArray is updated to reflect the number of columns and rows in the table.
function updateGrid(rows, cols) {
    if (oldRows === rows){
        for (i = 0; i < rows; i++) {
            gridArray[i].push("");
        }
    }
    if (oldCols === cols){
        for (i = oldRows; i < rows; i++) {
            gridArray.push([]);
            for (j = 0; j < cols; j++) {
                gridArray[i][j] = "";
            }
        }
    }
    else {
        for (i = oldRows; i < rows; i++) {
            gridArray[i] = [];
            for (var j = oldCols; j < cols; j++) {
                gridArray[i][j] = "";
            }
        }
    }
    oldRows = rows;
    oldCols = cols;
}
//Creates the table dynamically.
function displayGrid() {
    const div = document.getElementById('tableDiv');
    const table = document.getElementById('table');
    const tableBody = document.getElementById("tableBody");

    for (var i = 0; i < rows+1; i++){
        var tr = document.createElement("tr");
        tr.style.border = "1px solid black";

        for (var j = 0; j < cols+1; j++){

            var cell = document.createElement("td");
            var header = document.createElement("th");
            cell.style.border = "1px solid black";

            //Top headers
            if (i === 0 && j > 0){
                header.innerText = String.fromCharCode(j + 64);
                header.style.backgroundColor = "lightgray";
                header.style.border = "1px solid black";
                header.style.textAlign = "center";
                header.style.width = "100px";
            }
            //Left headers
            else if (j === 0 && i > 0){
                cell.innerText = i;
                cell.style.textAlign = "center";
                cell.style.backgroundColor = "lightgray";
                cell.style.width = "10px";
                cell.className = "leftHeader";
            }

            else if (j > 0 && i > 0){
                cell.setAttribute("contenteditable", "true");
                cell.setAttribute("spellcheck", "false");
                cellCreate(cell);
                cell.id = String.fromCharCode(j + 64) + i;
            }
            if (i === 0){
                tr.appendChild(header);
            }
            else {
                tr.appendChild(cell);
            }
        }

        tableBody.appendChild(tr);

    }
    div.appendChild(table);
}

function addColumn(){
    for(var i = 0; i < rows + 1; i++){
        var tr = document.getElementsByTagName("tr")[i];
        const cell = document.createElement("td");
        const header = document.createElement("th");
        cell.style.border = "1px solid black";
        if (i === 0){
            header.innerText = String.fromCharCode(cols + 64);
            header.style.backgroundColor = "lightgray";
            header.style.border = "1px solid black";
            header.style.textAlign = "center";
            header.style.width = "100px";
        }
        else{
            cell.setAttribute("contenteditable", "true");
            cell.setAttribute("spellcheck", "false");
            cellCreate(cell);
            cell.id = String.fromCharCode(cols + 64) + i;
        }
        if (i === 0){
            tr.appendChild(header);
        }
        else {
            tr.appendChild(cell);
        }
    }
}

function addRow(rowsToAdd) {

    for (var i = 0; i < rowsToAdd; i++) {

        const tbody = document.getElementsByTagName("tbody")[0];
        const tr = document.createElement("tr");
        for (var j = 0; j < cols + 1; j++) {
            var cell = document.createElement("td");
            cell.style.border = "1px solid black";
            if (j === 0) {
                cell.innerText = rows + 1;
                cell.style.backgroundColor = "lightgray";
                cell.style.textAlign = "center";
                cell.style.width = "10px";
                cell.className = "leftHeader";
            }
            else {
                cell.setAttribute("contenteditable", "true");
                cell.setAttribute("spellcheck", "false");
                cellCreate(cell);
                cell.id = String.fromCharCode(j + 64) + (rows + 1);
            }
            tr.appendChild(cell);
        }
        tbody.appendChild(tr);
        rows++;
    }
}

function getSelectedIndex(cellReference) {
    const regex = new RegExp("([A-Z])([0-9]+)");
    const indexes = regex.exec(cellReference);
    const columnIndex = (indexes[1].charCodeAt() - 65);
    console.log([indexes[2], columnIndex]);
    return [(indexes[2] - 1), columnIndex];
}
function getSelectedId(columns){
    const column = String.fromCharCode(columns[1] + 65);
    const row = columns[0] + 1;
    return (column + row);
}
//Creates and styles input for cell
function cellCreate(input){
    input.onclick = function () {
        selected = this.id;
        console.log("cell selected:", selected);

    };
    //Changes the value of a cell back to the original formula string for editing
    input.onfocus = function () {
        const index = getSelectedIndex(selected);
        const thisCell = gridArray[index[0]][index[1]]
        console.log(thisCell);
        if (thisCell !== input.innerText && thisCell !== undefined) {
            input.innerText = thisCell;
        }
    }

    input.addEventListener("keydown", function (event) {
        selected = this.id
        const currentCell = getSelectedIndex(selected);
        //Left, Right, Up, Down arrow movement, enter and tab
        switch (event.keyCode) {
            case 37:
                if (currentCell[1] !== 0) {
                    currentCell[1]--;
                    changeFocus(currentCell, this.innerText)
                }
                break;
            case 39:
                if (currentCell[1] < cols - 1){
                    currentCell[1]++;
                    changeFocus(currentCell, this.innerText)
                }
                break;
            case 38:
                if (currentCell[0] !== 0){
                    currentCell[0]--;
                    changeFocus(currentCell, this.innerText)
                }
                break;
            case 40:
                if (currentCell[0] < rows - 1){
                    currentCell[0]++;
                    changeFocus(currentCell, this.innerText)
                }
                break;
            case 13:
                if (currentCell[0] < rows - 1){
                    currentCell[0]++;
                    event.preventDefault();
                    changeFocus(currentCell, this.innerText)
                }
                break;
            case 9:
                formulaDetector(this.innerText);
                break;
        }

    });
    input.addEventListener("input", function (event) {
        const thisColRow = getSelectedIndex(this.id);
        gridArray[thisColRow[0]][thisColRow[1]] = event.target.innerText;
        console.clear()
        console.log(gridArray);
    });
}

function formulaDetector(str){
    console.log(str);
    // /^=(.+)/ - Detects strings starting with = and captures the following string
    const regexMatches = regexFormula.exec(str);
    if (regexMatches != null){
        return formulaEngine(regexMatches[1]).toString();
    }
    else{
        return null;
    }
}

function formulaEngine(str){
    var string = str
    const cellRefRegex =  /([A-Z][0-9]+)/g;
    const matches = string.match(cellRefRegex);
    if (matches != null){
        for (let i = 0; i < matches.length; i++) {
            const value = document.getElementById(matches[i]).innerText;
            string = string.replace(matches[i], value);
        }
    }
    return eval(string);
}
function sum(cellArray){

}

function changeFocus(nextCell, value){
    const prevCell = document.getElementById(selected);
    const formula = formulaDetector(value);
    if (formula != null){
        prevCell.innerText = formula;
    }
    selected = getSelectedId(nextCell);
    document.getElementById(selected).focus();
    console.log("cell selected:" + selected);
}

function importer(csv){
    const rows = csv.split("\n");
    for (var i = 0; i < rows.length; i++){
        var currentCells = rows[i].split(",");
        for (var j = 0; j < currentCells.length; j++){
            gridArray[i][j] = currentCells[j];
            column = String.fromCharCode(j + 65);
            colrow = column + (i + 1) ;
            cell = document.getElementById(colrow);
            cell.innerText = currentCells[j];

        }
    }
}

updateGrid(rows,cols);
displayGrid();
importer(csv);
console.log(gridArray);