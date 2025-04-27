import { Workbook } from "./classes/index.js";

// Coordinate the spreadsheets using a Workbook
const workbook = new Workbook();

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("toolbar").replaceWith(workbook.getToolbarHTMLDivElement());
  document.getElementById("workbook-container").replaceWith(workbook.getSpreadsheetContainerHTMLDivElement());
  document.getElementById("tabs").replaceWith(workbook.getTabsHTMLDivElement());
});
