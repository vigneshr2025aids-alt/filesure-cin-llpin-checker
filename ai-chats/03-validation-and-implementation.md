# 03 — Validation Logic & Implementation

> **Document Type:** Project documentation and AI-assisted session summary (not a verbatim conversation export).

## Input Normalization & Batch Rules (`js/validator.js`)

- Empty or whitespace-only inputs return an explicit `empty` status with a helpful prompt.
- Batches exceeding `MAX_BATCH_LINES` (`1,000` physical lines) are rejected with `batch_limit_exceeded` rather than silently truncated.
- Physical line numbers are preserved even when blank lines are skipped.
- Surrounding whitespace is trimmed and alphabetic characters are uppercased; internal spaces are preserved and flagged as `"Internal spaces are not allowed."`.

## CIN Validation (21 Characters)

Pattern: `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$`

Each segment is validated independently:
1. **Listing Indicator (Pos 1):** `L` (Listed) or `U` (Unlisted).
2. **Industry Code (Pos 2–6):** 5 numeric digits.
3. **State/UT Code (Pos 7–8):** Checked against `STATE_CODES` in `js/data.js`, including legacy codes (`OR`, `UA`, `UR`, `CG`, `TS`).
4. **Incorporation Year (Pos 9–12):** 4 numeric digits, not exceeding the current calendar year.
5. **Company Type (Pos 13–15):** Checked against the 12-code allowlist (`PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, `FLC`, `ULL`, `ULT`, `GAP`, `GAT`).
6. **Registration Number (Pos 16–21):** 6 numeric digits, preserving leading zeros.

## LLPIN Validation (8 Characters)

Pattern: `^[A-Z]{3}-[0-9]{4}$`

- Identifiers containing `-` are routed to LLPIN validation and never processed as CINs.
- Entity type is reported as `LLP`, with `State`, `Incorporation Year`, `Company Type`, and `Listing Status` set to `N/A`.

## Duplicates, Breakdown & CSV Export

- **Duplicates:** Detected after normalization; the first occurrence is marked `Original`, subsequent occurrences are marked `Duplicate`, and `summary.duplicates` counts repeated occurrences.
- **Interactive Breakdown:** Selecting a valid CIN row renders its 6 segments in `#breakdown-panel` with position and meaning details.
- **CSV Export (`js/export.js`):** Escapes quotes/commas/newlines, prefixes spreadsheet formula characters (`=`, `+`, `-`, `@`, `\t`, `\r`) with `'`, and includes a UTF-8 BOM.
