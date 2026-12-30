# FileSure — CIN & LLPIN Checker

A client-side legal-tech utility for [FileSure](https://www.filesure.in) that validates Indian **Corporate Identity Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)** against structural formatting rules, detects duplicates, and decodes CIN segments interactively.

---

## Features

- **Instant Format Validation**: Validates 21-character CINs and 8-character LLPINs (`AAA-1234`) in the browser with zero backend calls.
- **Independent Segment Diagnostics**: Pinpoints exact errors (length, listing indicator, industry code, state/UT code, incorporation year, company type, registration number, internal spaces).
- **Interactive CIN Breakdown**: Click any valid CIN row to inspect its 6 structural segments (`L | 17110 | MH | 1973 | PLC | 019786`) with keyboard-accessible segment selection.
- **Duplicate Detection**: Normalizes case and surrounding whitespace before detecting repeated occurrences.
- **Filtering, Search & Sorting**: Filter by All / Valid / Invalid, search across identifiers/errors/states, and sort by original order, valid first, invalid first, or duplicates first.
- **Export & Clipboard**: Copy individual identifiers, copy all normalized identifiers, or download a properly escaped CSV (`filesure-validation-results.csv`) with formula-injection protection and preserved leading zeros.
- **Light & Dark Themes**: Persisted in `localStorage` with `prefers-color-scheme` support.
- **Accessible & Responsive**: Built with semantic HTML5, ARIA attributes, `prefers-reduced-motion` support, and a mobile-friendly layout down to 360px.

---

## Technology Stack

- **HTML5** (semantic markup)
- **CSS3** (custom properties, glassmorphism, responsive grid/table)
- **Vanilla JavaScript (ES Modules)** — zero frameworks, zero build tools, zero external runtime dependencies
- **Node.js built-in test runner** (`node:test`) for unit testing `js/validator.js`

---

## Folder Structure

```text
filesure-cin-llpin-checker/
├── index.html
├── css/
│   ├── styles.css
│   ├── themes.css
│   └── responsive.css
├── js/
│   ├── validator.js
│   ├── app.js
│   ├── ui.js
│   ├── export.js
│   └── data.js
├── tests/
│   ├── validator.test.mjs
│   └── README.md
├── assets/
│   ├── favicon.svg
│   └── logo.svg
├── ai-chats/
│   └── .gitkeep
├── package.json
└── README.md
```

---

## Running Locally

Because the application uses native ES Modules (`<script type="module">`), serve the project root over HTTP using any static server:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js (npx)
npx serve .
```

Then open `http://localhost:8080` in your browser.

---

## Running Automated Tests

Requires Node.js (v18+):

```bash
npm test
```

---

## Format Specifications

### CIN (Corporate Identity Number) — 21 Characters

Pattern: `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$`

| Positions | Segment | Description |
| :--- | :--- | :--- |
| `1` | Listing Indicator | `L` (Listed) or `U` (Unlisted) |
| `2–6` | Industry Code | 5-digit NIC industry classification code |
| `7–8` | State / UT Code | 2-letter Registrar of Companies (ROC) state/UT code |
| `9–12` | Incorporation Year | 4-digit year (must not exceed current calendar year) |
| `13–15` | Company Type | 3-letter entity classification code |
| `16–21` | Registration Number | 6-digit ROC registration number (leading zeros preserved) |

### LLPIN (Limited Liability Partnership Identification Number) — 8 Characters

Pattern: `^[A-Z]{3}-[0-9]{4}$`

- 3 uppercase letters, 1 hyphen (`-`), 4 digits (e.g., `ABC-1234`).
- LLPINs do not encode state, incorporation year, listing status, or company type; these fields are displayed as `N/A`.

### Supported Company-Type Codes

- `PLC`: Public Limited Company
- `PTC`: Private Limited Company
- `OPC`: One Person Company
- `GOI`: Union Government Company
- `SGC`: State Government Company
- `NPL`: Section 25 / not-for-profit company
- `FTC`: Foreign-linked private company
- `FLC`: Foreign-linked public company *(Note: FLC terminology differs across MCA reference materials; this label is configurable in `js/data.js`.)*
- `ULL`: Unlimited Liability Public Company
- `ULT`: Unlimited Liability Private Company
- `GAP`: Guarantee and Association Public Company
- `GAT`: Guarantee and Association Private Company

### State Code Mapping

Configured in `js/data.js` (`STATE_CODES`), covering all Indian states and union territories along with recognized legacy codes (such as `OR` for Odisha, `UA`/`UR` for Uttarakhand, `CG` for Chhattisgarh, and `TS` for Telangana).

---

## Validation Limitations

**This application performs structural format validation only.**

A `"Valid format"` result **does not** establish:
- Whether a company or LLP legally exists.
- Whether an identifier was officially issued by the MCA.
- Whether a company is currently active, struck off, or dissolved.
- Whether a company is currently listed on a stock exchange.
- Whether live MCA records match the identifier.

---

## Privacy

> Your identifiers are processed locally in your browser. This tool does not verify company existence or retrieve live MCA records.

No entered identifiers are transmitted, stored remotely, or logged to the console.

---

## GitHub Pages Deployment

1. Push this repository to GitHub with `index.html` at the repository root.
2. Go to **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose your main branch (e.g., `main`) and `/ (root)` folder, then click **Save**.
5. Your site will be published at `https://<username>.github.io/<repo-name>/`.
