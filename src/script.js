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

const csvData = `5,cell-B1,cell-C1,cell-D1,cell-E1,cell-F1,cell-G1,cell-H1,cell-I1,cell-J1,cell-K1,cell-L1,cell-M1,cell-N1,cell-O1,cell-P1,cell-Q1,cell-R1,cell-S1,cell-T1,cell-U1,cell-V1,cell-W1,cell-X1,cell-Y1,cell-Z1,cell-AA1
4,cell-B2,cell-C2,cell-D2,cell-E2,cell-F2,cell-G2,cell-H2,cell-I2,cell-J2,cell-K2,cell-L2,cell-M2,cell-N2,cell-O2,cell-P2,cell-Q2,cell-R2,cell-S2,cell-T2,cell-U2,cell-V2,cell-W2,cell-X2,cell-Y2,cell-Z2,cell-AA2
3,cell-B3,cell-C3,cell-D3,cell-E3,cell-F3,cell-G3,cell-H3,cell-I3,cell-J3,cell-K3,cell-L3,cell-M3,cell-N3,cell-O3,cell-P3,cell-Q3,cell-R3,cell-S3,cell-T3,cell-U3,cell-V3,cell-W3,cell-X3,cell-Y3,cell-Z3,cell-AA3
2,cell-B4,cell-C4,cell-D4,cell-E4,cell-F4,cell-G4,cell-H4,cell-I4,cell-J4,cell-K4,cell-L4,cell-M4,cell-N4,cell-O4,cell-P4,cell-Q4,cell-R4,cell-S4,cell-T4,cell-U4,cell-V4,cell-W4,cell-X4,cell-Y4,cell-Z4,cell-AA4
1,cell-B5,cell-C5,cell-D5,cell-E5,cell-F5,cell-G5,cell-H5,cell-I5,cell-J5,cell-K5,cell-L5,cell-M5,cell-N5,cell-O5,cell-P5,cell-Q5,cell-R5,cell-S5,cell-T5,cell-U5,cell-V5,cell-W5,cell-X5,cell-Y5,cell-Z5,cell-AA5
0,cell-B6,cell-C6,cell-D6,cell-E6,cell-F6,cell-G6,cell-H6,cell-I6,cell-J6,cell-K6,cell-L6,cell-M6,cell-N6,cell-O6,cell-P6,cell-Q6,cell-R6,cell-S6,cell-T6,cell-U6,cell-V6,cell-W6,cell-X6,cell-Y6,cell-Z6,cell-AA6
,,,,,,,,,,,,,,,,,,,,,,,,,,`;

const table = arrayToTable("sheet 1", csvToArray(csvData));
const formulaEngine = new FormulaEngine([table]);

function renderTable(table) {
  const spreadsheetElement = document.getElementById("spreadsheet");
  spreadsheetElement.innerHTML = "";

  const tableElement = table.createElement();

  spreadsheetElement.appendChild(tableElement);
}

renderTable(table);
