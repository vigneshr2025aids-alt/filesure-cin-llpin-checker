import { EXAMPLE_IDENTIFIERS } from './data.js';
import { copyTextToClipboard, downloadCsv } from './export.js';
import { renderBreakdown, renderResults, renderSummary, showToast } from './ui.js';
import { validateBatch } from './validator.js';

const THEME_STORAGE_KEY = 'filesure-theme';

const state = {
  allResults: [],
  filter: 'all',
  search: '',
  sort: 'original',
  selectedCin: null,
  activeSegment: 'listing'
};

// Elements
const textarea = document.getElementById('identifier-input');
const lineCountEl = document.getElementById('line-count');
const charCountEl = document.getElementById('char-count');
const feedbackEl = document.getElementById('input-feedback');
const summarySection = document.getElementById('summary-section');
const resultsSection = document.getElementById('results-section');
const themeToggleBtn = document.getElementById('theme-toggle');

function initTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  applyTheme(theme);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const isDark = theme === 'dark';
  themeToggleBtn.setAttribute('aria-pressed', String(isDark));
  themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_STORAGE_KEY, next);
  applyTheme(next);
}

function updateCounters() {
  const val = textarea.value;
  const lines = val === '' ? 0 : val.split(/\r?\n/).length;
  lineCountEl.textContent = lines.toLocaleString();
  charCountEl.textContent = val.length.toLocaleString();
}

function showInputFeedback(message) {
  feedbackEl.textContent = message;
  feedbackEl.classList.remove('hidden');
}

function hideInputFeedback() {
  feedbackEl.textContent = '';
  feedbackEl.classList.add('hidden');
}

function getFilteredAndSortedResults() {
  let list = [...state.allResults];

  if (state.filter === 'valid') {
    list = list.filter((item) => item.isValid);
  } else if (state.filter === 'invalid') {
    list = list.filter((item) => !item.isValid);
  }

  const query = state.search.trim().toLowerCase();
  if (query) {
    list = list.filter(
      (item) =>
        item.normalized.toLowerCase().includes(query) ||
        item.state.toLowerCase().includes(query) ||
        item.companyType.toLowerCase().includes(query) ||
        item.errors.some((e) => e.toLowerCase().includes(query))
    );
  }

  if (state.sort === 'valid-first') {
    list.sort((a, b) => Number(b.isValid) - Number(a.isValid) || a.lineNumber - b.lineNumber);
  } else if (state.sort === 'invalid-first') {
    list.sort((a, b) => Number(a.isValid) - Number(b.isValid) || a.lineNumber - b.lineNumber);
  } else if (state.sort === 'duplicates-first') {
    list.sort((a, b) => Number(b.isDuplicate) - Number(a.isDuplicate) || a.lineNumber - b.lineNumber);
  } else {
    list.sort((a, b) => a.lineNumber - b.lineNumber);
  }

  return list;
}

function refreshResultsView() {
  const filtered = getFilteredAndSortedResults();
  renderResults(filtered, state.selectedCin?.lineNumber ?? null, {
    onSelectCin: (item) => {
      state.selectedCin = item;
      state.activeSegment = 'listing';
      refreshResultsView();
    },
    onCopyRow: async (text) => {
      try {
        await copyTextToClipboard(text);
        showToast(`Copied ${text}`);
      } catch {
        showToast('Could not copy to clipboard. Please copy manually.');
      }
    }
  });

  renderBreakdown(state.selectedCin, state.activeSegment, (segmentKey) => {
    state.activeSegment = segmentKey;
    renderBreakdown(state.selectedCin, state.activeSegment, (nextKey) => {
      state.activeSegment = nextKey;
      refreshResultsView();
    });
  });
}

function runValidation() {
  hideInputFeedback();
  const outcome = validateBatch(textarea.value);

  if (outcome.status !== 'ok') {
    showInputFeedback(outcome.error);
    summarySection.classList.add('hidden');
    resultsSection.classList.add('hidden');
    state.allResults = [];
    state.selectedCin = null;
    return;
  }

  state.allResults = outcome.results;
  state.selectedCin = outcome.results.find((r) => r.isValid && r.entityType === 'Company') || null;
  state.activeSegment = 'listing';

  renderSummary(outcome.summary);
  summarySection.classList.remove('hidden');
  resultsSection.classList.remove('hidden');
  refreshResultsView();
}

function clearAll() {
  textarea.value = '';
  updateCounters();
  hideInputFeedback();
  state.allResults = [];
  state.selectedCin = null;
  summarySection.classList.add('hidden');
  resultsSection.classList.add('hidden');
  textarea.focus();
}

// Event Listeners
initTheme();
updateCounters();

themeToggleBtn.addEventListener('click', toggleTheme);
textarea.addEventListener('input', () => {
  updateCounters();
  if (!feedbackEl.classList.contains('hidden')) {
    hideInputFeedback();
  }
});

document.getElementById('check-btn').addEventListener('click', runValidation);

document.getElementById('example-btn').addEventListener('click', () => {
  textarea.value = EXAMPLE_IDENTIFIERS;
  updateCounters();
  runValidation();
});

document.getElementById('clear-btn').addEventListener('click', clearAll);

document.querySelectorAll('.filter-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach((t) => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    state.filter = tab.dataset.filter;
    refreshResultsView();
  });
});

document.getElementById('search-input').addEventListener('input', (e) => {
  state.search = e.target.value;
  refreshResultsView();
});

document.getElementById('sort-select').addEventListener('change', (e) => {
  state.sort = e.target.value;
  refreshResultsView();
});

document.getElementById('copy-all-btn').addEventListener('click', async () => {
  if (state.allResults.length === 0) return;
  const text = state.allResults.map((r) => r.normalized).join('\n');
  try {
    await copyTextToClipboard(text);
    showToast(`Copied ${state.allResults.length} normalized identifiers`);
  } catch {
    showToast('Copy failed. Please try again.');
  }
});

document.getElementById('download-csv-btn').addEventListener('click', () => {
  try {
    const ok = downloadCsv(state.allResults);
    if (ok) {
      showToast('Downloaded filesure-validation-results.csv');
    } else {
      showToast('No results available to download.');
    }
  } catch {
    showToast('Download failed. Please try again.');
  }
});
