# 05 — Deployment & Submission

> **Document Type:** Project documentation and AI-assisted session summary (not a verbatim conversation export).

## Static Deployment Compatibility

The application is built with relative asset paths (`assets/logo.svg`, `css/styles.css`, `js/app.js`) and `index.html` at the repository root, requiring no build step or server-side configuration.

### GitHub Pages

1. Push the repository to GitHub with `index.html` at the root.
2. Open **Settings → Pages**.
3. Select **Deploy from a branch**, choose `main` and `/ (root)`, and save.

### Vercel

1. Import the GitHub repository into Vercel.
2. Leave **Framework Preset** as `Other` and **Build Command** empty (static files served from root).
3. Deploy.

## Known Limitations

- **Format Validation Only:** A `"Valid format"` result confirms structural compliance with CIN/LLPIN patterns; it does not verify legal existence, active status, or live MCA/stock-exchange records.
- **`FLC` Terminology:** Reference materials vary on the exact expansion of `FLC`; it is configured as `Foreign-linked public company` in `js/data.js` with an explicit note.

## Future Improvements

- Optional bulk file upload (`.txt` / `.csv`) for larger compliance workflows.
- Keyboard shortcut (`Ctrl+Enter` / `Cmd+Enter`) to trigger validation from the textarea.
- Printable / PDF compliance summary report.
