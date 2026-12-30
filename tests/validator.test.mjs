import test from 'node:test';
import assert from 'node:assert/strict';
import { validateBatch, validateIdentifier } from '../js/validator.js';

const TEST_YEAR = 2026;

test('1. Valid CIN', () => {
  const res = validateIdentifier('L17110MH1973PLC019786', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, true);
  assert.equal(res.statusLabel, 'Valid format');
  assert.equal(res.entityType, 'Company');
  assert.equal(res.listingStatus, 'Listed');
  assert.equal(res.state, 'MH (Maharashtra)');
  assert.equal(res.incorporationYear, '1973');
  assert.equal(res.companyType, 'PLC (Public Limited Company)');
  assert.deepEqual(res.errors, []);
});

test('2. Invalid CIN length', () => {
  const res = validateIdentifier('L17110MH1973PLC019', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.includes('Expected 21 characters but received 18.'));
});

test('3. Invalid listing character', () => {
  const res = validateIdentifier('X17110MH1973PLC019786', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.includes('Invalid listing indicator. Expected L or U.'));
});

test('4. Invalid industry code', () => {
  const res = validateIdentifier('L17A10MH1973PLC019786', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.includes('Industry code must contain five digits.'));
});

test('5. Invalid state code', () => {
  const res = validateIdentifier('L17110XX1973PLC019786', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.includes('Unknown state code: XX.'));
});

test('6. Invalid incorporation year (non-numeric)', () => {
  const res = validateIdentifier('L17110MH19A3PLC019786', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.includes('Incorporation year must contain four digits.'));
});

test('7. Future incorporation year', () => {
  const res = validateIdentifier('L17110MH2099PLC019786', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.includes('Incorporation year cannot be in the future.'));
});

test('8. Unsupported company type', () => {
  const res = validateIdentifier('L17110MH1973XYZ019786', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.includes('Unsupported company type: XYZ.'));
});

test('9. Invalid registration number', () => {
  const res = validateIdentifier('L17110MH1973PLC01978A', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.includes('Registration number must contain six digits.'));
});

test('10. Valid LLPIN', () => {
  const res = validateIdentifier('AAB-1234', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, true);
  assert.equal(res.statusLabel, 'Valid format');
  assert.equal(res.entityType, 'LLP');
  assert.deepEqual(res.errors, []);
});

test('11. Invalid LLPIN', () => {
  const res = validateIdentifier('AB-12345', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.equal(res.entityType, 'LLP');
  assert.ok(res.errors.includes('LLPIN must follow AAA-1234 format.'));
});

test('12. Empty input', () => {
  const res = validateBatch('');
  assert.equal(res.status, 'empty');
  assert.equal(res.results.length, 0);
});

test('13. Whitespace-only input', () => {
  const res = validateBatch('   \n\t  \n ');
  assert.equal(res.status, 'empty');
  assert.equal(res.results.length, 0);
});

test('14. Lowercase input', () => {
  const res = validateIdentifier('l17110mh1973plc019786', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, true);
  assert.equal(res.normalized, 'L17110MH1973PLC019786');
});

test('15. Surrounding whitespace', () => {
  const res = validateIdentifier('   AAB-1234   ', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, true);
  assert.equal(res.normalized, 'AAB-1234');
});

test('16. Internal spaces', () => {
  const res = validateIdentifier('L17110 MH1973PLC019786', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.includes('Internal spaces are not allowed.'));
});

test('17. Duplicate CIN', () => {
  const res = validateBatch('L17110MH1973PLC019786\nL17110MH1973PLC019786', { currentYear: TEST_YEAR });
  assert.equal(res.summary.total, 2);
  assert.equal(res.summary.valid, 2);
  assert.equal(res.summary.duplicates, 1);
  assert.equal(res.results[0].isDuplicate, false);
  assert.equal(res.results[1].isDuplicate, true);
});

test('18. Duplicate LLPIN', () => {
  const res = validateBatch('AAB-1234\nAAB-1234', { currentYear: TEST_YEAR });
  assert.equal(res.summary.total, 2);
  assert.equal(res.summary.duplicates, 1);
  assert.equal(res.results[1].isDuplicate, true);
});

test('19. Duplicate detection after normalization', () => {
  const res = validateBatch('l17110mh1973plc019786\n  L17110MH1973PLC019786  ', { currentYear: TEST_YEAR });
  assert.equal(res.summary.duplicates, 1);
  assert.equal(res.results[1].isDuplicate, true);
});

test('20. Mixed CIN and LLPIN input', () => {
  const res = validateBatch('L17110MH1973PLC019786\nAAB-1234', { currentYear: TEST_YEAR });
  assert.equal(res.summary.total, 2);
  assert.equal(res.summary.valid, 2);
  assert.equal(res.results[0].entityType, 'Company');
  assert.equal(res.results[1].entityType, 'LLP');
});

test('21. Leading zeros preserved in registration number', () => {
  const res = validateIdentifier('L17110MH1973PLC000786', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, true);
  assert.equal(res.segments.registration.value, '000786');
});

test('22. LLPIN fields that must remain N/A', () => {
  const res = validateIdentifier('AAB-1234', 1, { currentYear: TEST_YEAR });
  assert.equal(res.state, 'N/A');
  assert.equal(res.incorporationYear, 'N/A');
  assert.equal(res.companyType, 'N/A');
  assert.equal(res.listingStatus, 'N/A');
});

test('23. Multiple errors on one identifier', () => {
  const res = validateIdentifier('X17A10XX2099XYZ01978A', 1, { currentYear: TEST_YEAR });
  assert.equal(res.isValid, false);
  assert.equal(res.errors.length, 6);
});

test('24. 1,000-line input', () => {
  const lines = Array.from({ length: 1000 }, () => 'L17110MH1973PLC019786').join('\n');
  const res = validateBatch(lines, { currentYear: TEST_YEAR });
  assert.equal(res.status, 'ok');
  assert.equal(res.summary.total, 1000);
  assert.equal(res.summary.duplicates, 999);
});

test('25. More than 1,000 lines rejected', () => {
  const lines = Array.from({ length: 1001 }, () => 'L17110MH1973PLC019786').join('\n');
  const res = validateBatch(lines, { currentYear: TEST_YEAR });
  assert.equal(res.status, 'batch_limit_exceeded');
  assert.equal(res.results.length, 0);
});

test('26. Blank lines and physical line numbering', () => {
  const res = validateBatch('L17110MH1973PLC019786\n\n   \nAAB-1234', { currentYear: TEST_YEAR });
  assert.equal(res.results.length, 2);
  assert.equal(res.results[0].lineNumber, 1);
  assert.equal(res.results[1].lineNumber, 4);
});
