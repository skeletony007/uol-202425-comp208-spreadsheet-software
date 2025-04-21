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
  document.getElementById("label-range-input").replaceWith(spreadsheet.getLabelRangeInputElement());
  document.getElementById("value-range-input").replaceWith(spreadsheet.getValueRangeInputElement());

  document.getElementById("generate-chart").replaceWith(spreadsheet.getGenerateChartButtonElement());

  // document.getElementById("generate-chart").addEventListener("click", async () => {
  //   const labelRange = document.getElementById("label-range-input").value.trim();
  //   const dataRange = document.getElementById("data-range-input").value.trim();

  //   if (!labelRange || !dataRange) {
  //     alert("Please enter both label and data ranges.");
  //     return;
  //   }

  //   try {
  //     const response = await fetch("http://localhost:5000/generate-chart", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ labels: ["Jan", "Feb", "Mar"], values: [1, 2, 3] }),
  //     });
  
  //     if (!response.ok) throw new Error("Server error");
  
  //     const blob = await response.blob();
  //     const url = URL.createObjectURL(blob);
  
  //     // Show the chart image
  //     document.getElementById("chart-container").innerHTML = `<img src="${url}" alt="Generated Chart">`;
  
  //     document.getElementById("chart-modal").style.display = "none";
  //   } catch (err) {
  //     alert("Failed to generate chart. Check console for errors.");
  //     console.error(err);
  //   }
  // });
});
