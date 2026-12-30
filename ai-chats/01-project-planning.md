# 01 — Project Planning & Architecture

> **Document Type:** Project documentation and AI-assisted session summary (not a verbatim conversation export).

## Project Objective

Build a production-quality, client-side **CIN & LLPIN Checker** for **FileSure** (`https://www.filesure.in`), tailored for Chartered Accountants (CAs), Company Secretaries, lawyers, business owners, and finance/compliance professionals.

The tool validates the structural format of Indian **Corporate Identity Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)**, detects duplicates, highlights exact segment-level errors, and provides an interactive CIN breakdown.

## Technology Stack & Constraints

- **Frontend:** Semantic HTML5, CSS3 (Custom Properties), Vanilla JavaScript (ES Modules)
- **Zero Dependencies:** No React, Vue, Angular, Tailwind, Bootstrap, build tools, or backend services
- **Privacy-First:** 100% client-side execution; no identifiers are transmitted or logged

## Folder Structure

```text
filesure-cin-llpin-checker/
├── index.html
├── css/
│   ├── themes.css
│   ├── styles.css
│   └── responsive.css
├── js/
│   ├── data.js
│   ├── validator.js
│   ├── export.js
│   ├── ui.js
│   └── app.js
├── tests/
│   ├── validator.test.mjs
│   └── README.md
├── assets/
│   ├── favicon.svg
│   └── logo.svg
├── ai-chats/
│   └── ...
├── package.json
└── README.md
```

## Architectural Separation

- `js/validator.js` and `js/data.js` contain pure, DOM-independent validation logic and reference mappings, enabling standalone testing in Node.js.
- `js/ui.js` and `js/app.js` handle DOM rendering, event wiring, filtering, sorting, and theme persistence.
- `js/export.js` encapsulates RFC 4180 CSV generation, formula-injection protection, and clipboard operations.
