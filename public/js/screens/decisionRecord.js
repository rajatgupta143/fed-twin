import { el, downloadJsonFile } from '../dom.js';
import { icon } from '../icons.js';
import { handlingBadge } from '../components/ui.js';

export function renderDecisionRecord(store) {
  const { state } = store;
  const entries = [...state.auditLog].reverse();
  const head = state.auditLog[state.auditLog.length - 1];

  const filtered = entries.filter((item) => {
    const catOk = state.auditFilter === 'all' || item.category === state.auditFilter;
    const q = state.auditSearch.trim().toLowerCase();
    const qOk =
      !q ||
      item.summary.toLowerCase().includes(q) ||
      item.actor.toLowerCase().includes(q) ||
      item.action.toLowerCase().includes(q);
    return catOk && qOk;
  });

  const replayKnown = state.cases.filter((c) => {
    if (state.replayDate < '2026-06-10' && c.id === 'CASE-2026-0155') return false;
    return true;
  });

  const header = el(
    'section',
    { className: 'page-header' },
    el(
      'div',
      null,
      el(
        'div',
        { className: 'page-header-meta' },
        el('span', { className: 'mono', textContent: 'P0-8 · DR-15 & DR-16 TRUST LAYER' }),
        el('span', { textContent: '·' }),
        el('span', { textContent: 'Append-only SHA-256 hash chain · Zero bid PII in external logs' }),
      ),
      el('h1', { className: 'page-title', textContent: 'Decision record & audit replay' }),
      el('p', {
        className: 'page-subtitle',
        textContent: 'Keeps every decision, challenge, and list edition change so a Contracting Officer or GAO auditor can replay what was known on any date.',
      }),
    ),
    el(
      'div',
      { className: 'header-actions' },
      el(
        'button',
        {
          type: 'button',
          className: 'btn-danger-outline',
          id: 'btn-tamper-test',
          onClick: () => store.toggleTamperTest(),
        },
        icon('shieldAlert', 15),
        el('span', { textContent: state.tamperSimulated ? 'Restore verified chain' : 'Simulate DB tamper test' }),
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'btn-primary',
          id: 'btn-export-co-file',
          disabled: state.tamperSimulated,
          onClick: () => {
            downloadJsonFile('fedtwin_co_evidence_file_dr16.json', {
              schema: 'FedTwin-SC-Defense-DR16-Evidence-v1',
              exportedAt: '2026-12-14',
              exportedBy: store.getActiveRole().name,
              chainHeadSha256: head ? head.hash : null,
              entryCount: state.auditLog.length,
              decisions: state.cases.map((c) => ({
                caseId: c.id,
                subjectName: c.subjectName,
                contractId: c.contractId,
                ruleRef: c.ruleRef,
                ruleDate: c.ruleDate,
                status: c.status,
                rationale: c.decisionRationale,
                decidedBy: c.decisionBy,
                decidedAt: c.decisionAt,
              })),
              auditChain: state.auditLog,
            });
            store.setToast('Exported signed Contracting Officer evidence file (DR-16).');
          },
        },
        icon('download', 15),
        el('span', { textContent: 'Export CO evidence file (DR-16)' }),
      ),
    ),
  );

  const chainBanner = el(
    'section',
    {
      id: 'chain-integrity-banner',
      className: state.tamperSimulated ? 'banner-error' : 'banner-success',
    },
    el(
      'div',
      { className: 'row-wrap' },
      icon(state.tamperSimulated ? 'alertTriangle' : 'checkCircle', 18),
      el(
        'span',
        null,
        el('strong', {
          textContent: state.tamperSimulated
            ? 'TAMPER DETECTED AT ENTRY #3: Recomputed SHA-256 digest does not match stored chain head. Evidence export locked.'
            : `Log chain verified intact (${state.auditLog.length} entries). `,
        }),
        state.tamperSimulated
          ? null
          : el('span', { className: 'mono', textContent: `Head SHA-256: ${head ? head.hash.slice(0, 24) : ''}...` }),
      ),
    ),
    el('span', { className: 'mono', textContent: 'Append-only · IL5' }),
  );

  const leftLog = el(
    'section',
    { className: 'card' },
    el(
      'div',
      { className: 'card-header' },
      el('h2', { className: 'section-title', textContent: 'Hash-chained audit ledger' }),
      el(
        'div',
        { className: 'row-wrap' },
        el(
          'div',
          { className: 'segmented' },
          [
            ['all', 'All'],
            ['decisions', 'Decisions'],
            ['documents', 'Documents'],
            ['security', 'Security'],
          ].map(([k, lbl]) =>
            el('button', {
              type: 'button',
              className: `seg-btn${state.auditFilter === k ? ' is-active' : ''}`,
              onClick: () => {
                state.auditFilter = k;
                store.notify();
              },
              textContent: lbl,
            }),
          ),
        ),
        el('input', {
          type: 'search',
          className: 'input input-sm',
          placeholder: 'Filter ledger...',
          value: state.auditSearch,
          onInput: (e) => {
            state.auditSearch = e.target.value;
            store.notify();
          },
        }),
      ),
    ),
    el(
      'div',
      { className: 'table-wrap' },
      el(
        'table',
        { className: 'data-table tabular-nums' },
        el(
          'thead',
          null,
          el(
            'tr',
            null,
            el('th', { textContent: '#' }),
            el('th', { textContent: 'Time' }),
            el('th', { textContent: 'Actor' }),
            el('th', { textContent: 'Action & Summary' }),
            el('th', { textContent: 'Handling' }),
            el('th', { className: 'text-right', textContent: 'SHA-256' }),
          ),
        ),
        el(
          'tbody',
          null,
          filtered.map((item) =>
            el(
              'tr',
              null,
              el('td', { className: 'mono', textContent: String(item.seq) }),
              el('td', { className: 'mono metric-sub', textContent: item.timestamp }),
              el('td', null, el('strong', { textContent: item.actor })),
              el('td', null, el('div', { className: 'stack-xs' }, el('span', { className: 'mono', textContent: item.action }), el('span', { textContent: item.summary }))),
              el('td', null, handlingBadge(item.handlingLabel)),
              el('td', { className: 'text-right mono metric-sub', textContent: `${item.hash.slice(0, 12)}...` }),
            ),
          ),
        ),
      ),
    ),
  );

  const rightReplay = el(
    'aside',
    { className: 'stack-md' },
    el(
      'article',
      { className: 'card card-compact' },
      el(
        'div',
        { className: 'card-header' },
        el('h2', { className: 'subsection-title', textContent: 'Audit time machine (P0-8)' }),
        el('span', { className: 'mono metric-sub', textContent: state.replayDate }),
      ),
      el('p', {
        className: 'metric-sub',
        textContent: 'Replay what the office knew on a given date for GAO or Contracting Officer review.',
      }),
      el(
        'div',
        { className: 'segmented' },
        [
          ['2026-02-14', 'Feb 14, 2026'],
          ['2026-07-15', 'Jul 15, 2026'],
          ['2026-12-14', 'Dec 14, 2026'],
        ].map(([dt, lbl]) =>
          el('button', {
            type: 'button',
            className: `seg-btn${state.replayDate === dt ? ' is-active' : ''}`,
            onClick: () => {
              state.replayDate = dt;
              store.notify();
            },
            textContent: lbl,
          }),
        ),
      ),
      el(
        'div',
        { className: 'inset-box stack-xs tabular-nums' },
        el('strong', { textContent: `Active list edition on ${state.replayDate}:` }),
        el('span', {
          className: 'metric-sub',
          textContent:
            state.replayDate === '2026-02-14'
              ? 'Jan 7, 2025 edition (Meridian parent listed; US sub not yet named on notice).'
              : state.replayDate === '2026-07-15'
                ? 'Jun 10, 2026 edition (188 names; Hefei Optics & Meridian both listed).'
                : 'Nov 10, 2026 edition (79 entries; Hefei Optics removed by court order).',
        }),
        el('span', { className: 'mono metric-sub', textContent: `${replayKnown.length} cases visible on this date` }),
      ),
    ),
    el(
      'article',
      { className: 'card card-compact' },
      el('h2', { className: 'subsection-title', textContent: 'DR-15 Outcome Summary' }),
      el(
        'div',
        { className: 'stack-xs tabular-nums' },
        [
          ['For review', state.cases.filter((c) => c.status === 'For review').length],
          ['Confirmed (New source / Waiver / Phase-out)', state.cases.filter((c) => c.status.startsWith('Confirmed')).length],
          ['Cleared / Corrected', state.cases.filter((c) => c.status.startsWith('Cleared') || c.status.startsWith('Corrected')).length],
        ].map(([lbl, cnt]) =>
          el('div', { className: 'inset-box row-between' }, el('span', { textContent: lbl }), el('strong', { className: 'mono', textContent: String(cnt) })),
        ),
      ),
    ),
  );

  return el('div', { className: 'stack-md' }, header, chainBanner, el('div', { className: 'grid-2-asym' }, leftLog, rightReplay));
}
