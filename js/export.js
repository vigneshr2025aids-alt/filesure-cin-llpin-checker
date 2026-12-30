/**
 * CSV export and clipboard utilities.
 * Includes CSV formula injection protection and proper RFC 4180 escaping.
 */

const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

/**
 * Sanitizes and escapes a single CSV cell value.
 * @param {string|number|boolean|null|undefined} value
 * @returns {string}
 */
export function escapeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);

  // Prevent CSV formula injection in spreadsheet applications
  if (FORMULA_PREFIX_REGEX.test(str)) {
    str = `'${str}`;
  }

  // Escape double quotes and wrap in quotes if needed
  if (/[",\r\n]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

/**
 * Converts validation results into a CSV string.
 * @param {Array<object>} results
 * @returns {string}
 */
export function buildCsvContent(results) {
  const headers = [
    'Line Number',
    'Original Input',
    'Normalized Identifier',
    'Status',
    'Errors',
    'Entity Type',
    'Listing Status',
    'State',
    'Incorporation Year',
    'Company Type',
    'Duplicate'
  ];

  const rows = [headers.map(escapeCsvCell).join(',')];

  for (const item of results) {
    const row = [
      item.lineNumber,
      item.originalInput,
      item.normalized,
      item.statusLabel,
      item.errors.join('; '),
      item.entityType,
      item.listingStatus,
      item.state,
      item.incorporationYear,
      item.companyType,
      item.isDuplicate ? 'Duplicate' : 'Original'
    ];
    rows.push(row.map(escapeCsvCell).join(','));
  }

  // Add UTF-8 BOM for Excel compatibility
  return `\uFEFF${rows.join('\r\n')}`;
}

/**
 * Triggers a browser download of the validation results as CSV.
 * @param {Array<object>} results
 * @param {string} [filename]
 * @returns {boolean}
 */
export function downloadCsv(results, filename = 'filesure-validation-results.csv') {
  if (!Array.isArray(results) || results.length === 0) {
    return false;
  }

  const csvContent = buildCsvContent(results);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

/**
 * Copies text to clipboard using the Clipboard API.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyTextToClipboard(text) {
  if (!text) return false;

  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  // Fallback for non-secure contexts
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error('Copy command failed');
  }
  return true;
}
