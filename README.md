# Spreadsheet software prototype

Prototype HTML form with:

- bespoke data types (TypeSystem and Data classes)
- rows (Cell class)
- columns (Column class)
- multi-table system (Table class)
- formulas (FormulaEngine class)
- csv parser

see [index.html](./index.html).

# The code

- [FormulaEngine](#FormulaEngine)
  - [Table](#Table) array
    - [Column](#Column) array
      - [Cell](#Cell) array
        - [BespokeType](#BespokeType) unit

see [script.js](./src/script.js).

# Assumptions

- Formulas are not stored in the CSV, only formula results\*

\* Idea: Formulas could be exported seperately from CSV.

# FormulaEngine

Handles relationships between tables and resolves formulas.

# Table

Attributes:

- name
- columns (in order)\*

\* we could have a "swap" method for re-ordering.

# Column

Attributes:

- type
- cells (in order)\*

\* we could have a "swap" method for re-ordering.

# Cell

Attributes:

- data (just a [BespokeType](#BespokeType) implementation)

Cell is about the structure of Data in Table, and has a `createElement()`
method, which is why Cell is seperate from BespokeType.

# BespokeType

Implementations of BespokeType describe custom types.
