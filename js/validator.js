import { COMPANY_TYPES, MAX_BATCH_LINES, STATE_CODES } from './data.js';

const LLPIN_REGEX = /^[A-Z]{3}-[0-9]{4}$/;
const FIVE_DIGITS_REGEX = /^[0-9]{5}$/;
const FOUR_DIGITS_REGEX = /^[0-9]{4}$/;
const SIX_DIGITS_REGEX = /^[0-9]{6}$/;

/**
 * Normalizes a raw identifier by trimming surrounding whitespace
 * and converting alphabetic characters to uppercase.
 * Internal spaces are intentionally preserved so they can be flagged.
 * @param {string} raw
 * @returns {string}
 */
export function normalizeIdentifier(raw) {
  return String(raw ?? '').trim().toUpperCase();
}

/**
 * Validates a single normalized LLPIN.
 * @param {string} originalInput
 * @param {string} normalized
 * @param {number} lineNumber
 * @returns {object}
 */
function validateLLPIN(originalInput, normalized, lineNumber) {
  const errors = [];

  if (/\s/.test(normalized)) {
    errors.push('Internal spaces are not allowed.');
  }

  if (!LLPIN_REGEX.test(normalized)) {
    errors.push('LLPIN must follow AAA-1234 format.');
  }

  const isValid = errors.length === 0;

  return {
    lineNumber,
    originalInput,
    normalized,
    isValid,
    statusLabel: isValid ? 'Valid format' : 'Invalid format',
    errors,
    entityType: 'LLP',
    listingStatus: 'N/A',
    state: 'N/A',
    incorporationYear: 'N/A',
    companyType: 'N/A',
    isDuplicate: false,
    segments: null
  };
}

/**
 * Validates a single normalized CIN.
 * @param {string} originalInput
 * @param {string} normalized
 * @param {number} lineNumber
 * @param {number} currentYear
 * @returns {object}
 */
function validateCIN(originalInput, normalized, lineNumber, currentYear) {
  const errors = [];
  const hasInternalSpaces = /\s/.test(normalized);

  if (hasInternalSpaces) {
    errors.push('Internal spaces are not allowed.');
  }

  if (normalized.length !== 21) {
    errors.push(`Expected 21 characters but received ${normalized.length}.`);
  }

  let listingChar = '';
  let industryCode = '';
  let stateCode = '';
  let yearStr = '';
  let companyTypeCode = '';
  let registrationNumber = '';

  let listingStatus = '—';
  let stateLabel = '—';
  let incorporationYear = '—';
  let companyTypeLabel = '—';
  let companyTypeNote = null;

  if (!hasInternalSpaces && normalized.length === 21) {
    listingChar = normalized.slice(0, 1);
    industryCode = normalized.slice(1, 6);
    stateCode = normalized.slice(6, 8);
    yearStr = normalized.slice(8, 12);
    companyTypeCode = normalized.slice(12, 15);
    registrationNumber = normalized.slice(15, 21);

    // 1. Listing indicator
    if (listingChar === 'L') {
      listingStatus = 'Listed';
    } else if (listingChar === 'U') {
      listingStatus = 'Unlisted';
    } else {
      errors.push('Invalid listing indicator. Expected L or U.');
    }

    // 2. Industry code
    if (!FIVE_DIGITS_REGEX.test(industryCode)) {
      errors.push('Industry code must contain five digits.');
    }

    // 3. State code
    if (Object.prototype.hasOwnProperty.call(STATE_CODES, stateCode)) {
      stateLabel = `${stateCode} (${STATE_CODES[stateCode]})`;
    } else {
      errors.push(`Unknown state code: ${stateCode}.`);
    }

    // 4. Incorporation year
    if (!FOUR_DIGITS_REGEX.test(yearStr)) {
      errors.push('Incorporation year must contain four digits.');
    } else {
      const yearNum = Number(yearStr);
      if (yearNum > currentYear) {
        errors.push('Incorporation year cannot be in the future.');
      } else {
        incorporationYear = yearStr;
      }
    }

    // 5. Company type code
    if (Object.prototype.hasOwnProperty.call(COMPANY_TYPES, companyTypeCode)) {
      const typeInfo = COMPANY_TYPES[companyTypeCode];
      companyTypeLabel = `${companyTypeCode} (${typeInfo.label})`;
      companyTypeNote = typeInfo.note;
    } else {
      errors.push(`Unsupported company type: ${companyTypeCode}.`);
    }

    // 6. Registration number
    if (!SIX_DIGITS_REGEX.test(registrationNumber)) {
      errors.push('Registration number must contain six digits.');
    }
  }

  const isValid = errors.length === 0;

  return {
    lineNumber,
    originalInput,
    normalized,
    isValid,
    statusLabel: isValid ? 'Valid format' : 'Invalid format',
    errors,
    entityType: 'Company',
    listingStatus: isValid ? listingStatus : '—',
    state: isValid ? stateLabel : '—',
    incorporationYear: isValid ? incorporationYear : '—',
    companyType: isValid ? companyTypeLabel : '—',
    companyTypeNote,
    isDuplicate: false,
    segments: isValid
      ? {
          listing: {
            value: listingChar,
            label: listingStatus,
            positions: '1'
          },
          industry: {
            value: industryCode,
            label: '5-digit NIC industry code',
            positions: '2–6'
          },
          state: {
            value: stateCode,
            label: STATE_CODES[stateCode],
            positions: '7–8'
          },
          year: {
            value: yearStr,
            label: `Year of incorporation (${yearStr})`,
            positions: '9–12'
          },
          companyType: {
            value: companyTypeCode,
            label: COMPANY_TYPES[companyTypeCode].label,
            note: COMPANY_TYPES[companyTypeCode].note,
            positions: '13–15'
          },
          registration: {
            value: registrationNumber,
            label: 'ROC registration number',
            positions: '16–21'
          }
        }
      : null
  };
}

/**
 * Validates a single identifier line.
 * @param {string} rawLine
 * @param {number} lineNumber
 * @param {{ currentYear?: number }} [options]
 * @returns {object}
 */
export function validateIdentifier(rawLine, lineNumber, options = {}) {
  const currentYear = options.currentYear ?? new Date().getFullYear();
  const originalInput = String(rawLine ?? '');
  const normalized = normalizeIdentifier(originalInput);

  // Route LLPINs (containing a hyphen) separately from CINs
  if (normalized.includes('-')) {
    return validateLLPIN(originalInput, normalized, lineNumber);
  }

  return validateCIN(originalInput, normalized, lineNumber, currentYear);
}

/**
 * Validates a multiline batch of CIN/LLPIN identifiers.
 * @param {string} rawInput
 * @param {{ currentYear?: number, maxLines?: number }} [options]
 * @returns {object}
 */
export function validateBatch(rawInput, options = {}) {
  const maxLines = options.maxLines ?? MAX_BATCH_LINES;
  const text = String(rawInput ?? '');

  if (!text.trim()) {
    return {
      status: 'empty',
      error: 'Please enter at least one CIN or LLPIN to validate.',
      results: [],
      summary: {
        total: 0,
        valid: 0,
        invalid: 0,
        duplicates: 0
      }
    };
  }

  const physicalLines = text.split(/\r?\n/);

  if (physicalLines.length > maxLines) {
    return {
      status: 'batch_limit_exceeded',
      error: `Input exceeds the maximum limit of ${maxLines.toLocaleString()} physical lines (received ${physicalLines.length.toLocaleString()} lines). Please split your batch and try again.`,
      results: [],
      summary: {
        total: 0,
        valid: 0,
        invalid: 0,
        duplicates: 0
      }
    };
  }

  const seen = new Set();
  const results = [];
  let validCount = 0;
  let invalidCount = 0;
  let duplicateCount = 0;

  for (let i = 0; i < physicalLines.length; i += 1) {
    const rawLine = physicalLines[i];
    if (!rawLine.trim()) {
      continue;
    }

    const lineNumber = i + 1;
    const result = validateIdentifier(rawLine, lineNumber, options);

    if (seen.has(result.normalized)) {
      result.isDuplicate = true;
      duplicateCount += 1;
    } else {
      seen.add(result.normalized);
    }

    if (result.isValid) {
      validCount += 1;
    } else {
      invalidCount += 1;
    }

    results.push(result);
  }

  return {
    status: 'ok',
    error: null,
    results,
    summary: {
      total: results.length,
      valid: validCount,
      invalid: invalidCount,
      duplicates: duplicateCount
    }
  };
}
