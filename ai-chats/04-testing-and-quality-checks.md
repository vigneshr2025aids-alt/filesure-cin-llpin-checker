# 04 — Testing & Quality Checks

> **Document Type:** Project documentation and AI-assisted session summary (not a verbatim conversation export).

## Automated Unit Testing

Unit tests are implemented in `tests/validator.test.mjs` using Node.js's built-in `node:test` runner and `node:assert/strict` (Node.js `v24.14.0`).

### Command Executed

```bash
node --test tests/validator.test.mjs
```

### Observed Results

- **Total Tests:** 26
- **Passed:** 26
- **Failed:** 0
- **Skipped:** 0

### Covered Scenarios

1. Valid CIN and all individual CIN segment failures (length, listing character, industry code, state code, non-numeric year, future year, unsupported company type, registration number).
2. Valid and invalid LLPIN, plus `N/A` field enforcement.
3. Empty and whitespace-only inputs.
4. Lowercase normalization, surrounding whitespace trimming, and internal space rejection.
5. Duplicate CIN, duplicate LLPIN, and duplicate detection after normalization.
6. Mixed CIN/LLPIN batches, preserved leading zeros, and multiple errors on a single identifier.
7. 1,000-line batch acceptance, >1,000-line batch rejection, and physical line numbering across blank lines.

## Manual Browser Testing Status

- Automated browser inspection via Chrome DevTools could not be executed in the development environment because Chrome remote debugging (`DevToolsActivePort`) was unavailable.
- Live visual layout (`360px`, `390px`, tablet, desktop), theme toggle, and browser console checks should be verified manually in a local browser before final submission.
