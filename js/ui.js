/**
 * DOM rendering utilities for FileSure CIN & LLPIN Checker.
 * All user-provided strings are rendered via textContent to prevent XSS.
 */

const SEGMENT_EXPLANATIONS = {
  listing: (seg) =>
    `Encoded listing indicator "${seg.value}" (${seg.label}). Note: This reflects the status encoded in the identifier, not a live stock-exchange verification.`,
  industry: (seg) =>
    `5-digit NIC industry classification code (${seg.value}). Format check verifies five numeric digits only.`,
  state: (seg) =>
    `ROC state/UT code "${seg.value}" (${seg.label}). Note: This reflects the state of initial registration, not necessarily the company's present registered office.`,
  year: (seg) =>
    `Four-digit year of incorporation (${seg.value}).`,
  companyType: (seg) =>
    `${seg.value} — ${seg.label}.${seg.note ? ` Note: ${seg.note}` : ''}`,
  registration: (seg) =>
    `6-digit Registrar of Companies (ROC) registration number (${seg.value}), preserving leading zeros.`
};

export function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2800);
}

export function renderSummary(summary) {
  document.getElementById('stat-total').textContent = String(summary.total);
  document.getElementById('stat-valid').textContent = String(summary.valid);
  document.getElementById('stat-invalid').textContent = String(summary.invalid);
  document.getElementById('stat-duplicates').textContent = String(summary.duplicates);

  document.getElementById('count-all').textContent = String(summary.total);
  document.getElementById('count-valid').textContent = String(summary.valid);
  document.getElementById('count-invalid').textContent = String(summary.invalid);
}

export function renderBreakdown(item, activeSegmentKey = 'listing', onSelectSegment) {
  const container = document.getElementById('breakdown-content');
  container.replaceChildren();

  if (!item || !item.isValid || item.entityType !== 'Company' || !item.segments) {
    const p = document.createElement('p');
    p.className = 'breakdown-placeholder';
    p.textContent = 'Select any Valid format Company (CIN) row to inspect its 6 structural segments.';
    container.appendChild(p);
    return;
  }

  const keys = ['listing', 'industry', 'state', 'year', 'companyType', 'registration'];
  const currentKey = keys.includes(activeSegmentKey) ? activeSegmentKey : 'listing';

  const bar = document.createElement('div');
  bar.className = 'cin-segments-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', `CIN segments for ${item.normalized}`);

  keys.forEach((key) => {
    const seg = item.segments[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cin-segment-btn${key === currentKey ? ' active' : ''}`;
    btn.textContent = seg.value;
    btn.setAttribute('aria-pressed', String(key === currentKey));
    btn.setAttribute('aria-label', `Segment ${key}: ${seg.value}`);
    btn.addEventListener('click', () => onSelectSegment(key));
    bar.appendChild(btn);
  });

  const activeSeg = item.segments[currentKey];
  const detailCard = document.createElement('div');
  detailCard.className = 'segment-detail-card';

  const posEl = document.createElement('div');
  posEl.className = 'segment-detail-pos';
  posEl.textContent = `Positions ${activeSeg.positions}`;

  const titleEl = document.createElement('h4');
  titleEl.className = 'segment-detail-title';
  titleEl.textContent = `${activeSeg.value} — ${activeSeg.label}`;

  const descEl = document.createElement('p');
  descEl.className = 'segment-detail-desc';
  descEl.textContent = SEGMENT_EXPLANATIONS[currentKey](activeSeg);

  detailCard.append(posEl, titleEl, descEl);
  container.append(bar, detailCard);
}

export function renderResults(filteredResults, selectedLineNumber, { onSelectCin, onCopyRow }) {
  const tbody = document.getElementById('results-tbody');
  const table = document.getElementById('results-table');
  const emptyState = document.getElementById('no-results-state');

  tbody.replaceChildren();

  if (filteredResults.length === 0) {
    table.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }

  table.classList.remove('hidden');
  emptyState.classList.add('hidden');

  for (const item of filteredResults) {
    const tr = document.createElement('tr');
    const isSelectableCin = item.isValid && item.entityType === 'Company';

    if (isSelectableCin) {
      tr.className = 'selectable-row';
      tr.tabIndex = 0;
      if (item.lineNumber === selectedLineNumber) {
        tr.classList.add('selected-row');
      }
      tr.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        onSelectCin(item);
      });
      tr.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectCin(item);
        }
      });
    }

    // Line number
    const tdLine = document.createElement('td');
    tdLine.className = 'tabular-nums';
    tdLine.textContent = String(item.lineNumber);

    // Identifier
    const tdId = document.createElement('td');
    tdId.className = 'id-cell';
    tdId.textContent = item.normalized;

    // Status + Duplicate badge
    const tdStatus = document.createElement('td');
    const statusBadge = document.createElement('span');
    statusBadge.className = `badge ${item.isValid ? 'badge-valid' : 'badge-invalid'}`;
    statusBadge.textContent = item.statusLabel;
    tdStatus.appendChild(statusBadge);

    if (item.isDuplicate) {
      const br = document.createElement('br');
      const dupBadge = document.createElement('span');
      dupBadge.className = 'badge badge-duplicate';
      dupBadge.textContent = 'Duplicate';
      tdStatus.append(br, dupBadge);
    }

    // Entity
    const tdEntity = document.createElement('td');
    tdEntity.textContent = item.entityType;

    // Details / Errors
    const tdDetails = document.createElement('td');
    if (item.isValid) {
      const meta = document.createElement('div');
      meta.className = 'decoded-meta';
      if (item.entityType === 'Company') {
        const line1 = document.createElement('span');
        line1.textContent = `${item.listingStatus} • ${item.state}`;
        const line2 = document.createElement('span');
        line2.textContent = `${item.incorporationYear} • ${item.companyType}`;
        meta.append(line1, line2);
      } else {
        const line1 = document.createElement('span');
        line1.textContent = 'State: N/A • Year: N/A • Type: N/A';
        meta.appendChild(line1);
      }
      tdDetails.appendChild(meta);
    } else {
      const ul = document.createElement('ul');
      ul.className = 'error-list';
      for (const err of item.errors) {
        const li = document.createElement('li');
        li.textContent = err;
        ul.appendChild(li);
      }
      tdDetails.appendChild(ul);
    }

    // Action
    const tdAction = document.createElement('td');
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-secondary copy-row-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.setAttribute('aria-label', `Copy ${item.normalized}`);
    copyBtn.addEventListener('click', () => onCopyRow(item.normalized));
    tdAction.appendChild(copyBtn);

    tr.append(tdLine, tdId, tdStatus, tdEntity, tdDetails, tdAction);
    tbody.appendChild(tr);
  }
}
