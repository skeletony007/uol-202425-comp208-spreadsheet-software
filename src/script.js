// START HELPER FUNCTIONS

function csvToArray(csv, delimiter = ",") {
  return csv.split("\n").map((line) => line.split(delimiter));
}

function arrayToTable(tableName = "", array) {
  const columns = [];
  const columnCount = array.reduce((max, tableElement) => Math.max(max, tableElement.length), 0);

  for (let i = 0; i < columnCount; i++) {
    const column = new Column(
      array.map((row) => {
        const value = i < row.length ? row[i] : "";
        return new Cell(
          Cell.getAvailableTypes()
            .filter((dataType) => dataType.test(value))
            .sort((a, b) => b.getRank() - a.getRank())[0]
            .parse(value),
        );
      }),
    );

    columns.push(column.setBestFitType(column.getCompatibleTypes().sort((a, b) => b.getRank() - a.getRank())[0]));
  }

  return new Table(tableName, columns);
}

// STOP HELPER FUNCTIONS

const csvData = `,2,,,
2,1,,,
,1,,,
,1,this is in E1,,this is in E1
,1,,,
,1,this is C4 in sheet 2,,`;

const table = arrayToTable("sheet 1", csvToArray(csvData));
const formulaEngine = new FormulaEngine([table]);

function renderTable(table) {
  const spreadsheetElement = document.getElementById("spreadsheet");
  spreadsheetElement.innerHTML = "";

  const tableElement = table.createElement();

  spreadsheetElement.appendChild(tableElement);
}

renderTable(table);
