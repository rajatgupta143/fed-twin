import { el, downloadJsonFile } from '../dom.js';
import { icon } from '../icons.js';
import { PROGRAM_CHAIN_MATRIX } from '../data.js';
import { statusDot } from '../components/ui.js';

function pctClass(pct) {
  const valid = [0, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 100];
  let best = 0;
  for (const v of valid) {
    if (Math.abs(pct - v) < Math.abs(pct - best)) best = v;
  }
  return `w-pct-${best}`;
}

export function renderProgramChainSummary(store) {
  const { state } = store;
  const { roles, tiers, cells } = PROGRAM_CHAIN_MATRIX;
  const activeKey = state.selectedMatrixCell || 'works_beneath|Tier 4 (Refiner)';
  const activeCell = cells[activeKey] || Object.values(cells)[0];
  const [activeRoleKey, activeTierName] = activeKey.split('|');
  const activeRoleObj = roles.find((r) => r.key === activeRoleKey) || roles[0];

  const reviewerInput = el('input', {
    type: 'text',
    id: 'dr14-reviewer-input',
    className: 'input input-sm',
    placeholder: 'Named Security Reviewer (e.g., S. Caldwell)',
    value: state.dr14ReviewerName || 'S. Caldwell (DLA Security Officer)',
  });

  const handlingSelect = el(
    'select',
    { id: 'dr14-handling-select', className: 'select input-sm' },
    [
      'CUI // SP-PROCURE — Aggregate Program View',
      'CUI // NOFORN — Restricted Program Supply Map',
      'SECRET // REL TO USA — Escalate to Cut-Off Network',
    ].map((opt) => el('option', { value: opt, selected: opt === state.dr14HandlingLevel, textContent: opt })),
  );

  const header = el(
    'section',
    { className: 'page-header' },
    el(
      'div',
      null,
      el(
        'div',
        { className: 'page-header-meta' },
        el('span', { className: 'mono', textContent: 'NEW DEFENSE PILOT SCREEN · DR-14 MIND THE SUM' }),
        el('span', { textContent: '·' }),
        el('span', { textContent: 'F-X Propulsion Sustainment + Pilot FSCs' }),
      ),
      el('h1', { className: 'page-title', textContent: 'Program chain summary' }),
      el('p', {
        className: 'page-subtitle',
        textContent: 'How much of this chain do we know, by third-party role and tier? Combined export is locked until a named Security Reviewer confirms handling level (DR-14).',
      }),
    ),
    el(
      'div',
      { className: 'header-actions' },
      el(
        'button',
        {
          type: 'button',
          className: 'btn-primary',
          id: 'btn-dr14-export',
          disabled: !state.dr14Approved,
          onClick: () => {
            downloadJsonFile('fedtwin_program_chain_summary_dr14.json', {
              exportedAt: '2026-12-14',
              handlingLevel: state.dr14HandlingLevel,
              approvedBySecurityReviewer: state.dr14ReviewerName,
              approvedAt: state.dr14Timestamp,
              matrix: PROGRAM_CHAIN_MATRIX,
            });
            store.setToast('Exported aggregate Program Chain Summary with DR-14 handling metadata.');
          },
        },
        icon(state.dr14Approved ? 'download' : 'lock', 15),
        el('span', { textContent: state.dr14Approved ? 'Export combined view (Unlocked)' : 'Export locked (DR-14)' }),
      ),
    ),
  );

  const metricStrip = el(
    'section',
    { className: 'metric-strip metric-strip-4 tabular-nums' },
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'Tier 1 verified coverage' }),
      el('span', { className: 'metric-value is-success', textContent: '86%' }),
      el('span', { className: 'metric-sub', textContent: '102 of 119 Tier-1 links cited' }),
    ),
    el(
      'div',
      { className: 'metric-cell is-warn' },
      el('span', { className: 'metric-label', textContent: 'Tier 4–5 mine/alloy coverage' }),
      el('span', { className: 'metric-value is-warn', textContent: '9%' }),
      el('span', { className: 'metric-sub', textContent: '37 gaps marked Missing (not guessed)' }),
    ),
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'Inferred commercial links' }),
      el('span', { className: 'metric-value is-blue', textContent: '34' }),
      el('span', { className: 'metric-sub', textContent: 'Shown beside verified evidence' }),
    ),
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'DR-14 Aggregate Gate' }),
      el('span', {
        className: `metric-value ${state.dr14Approved ? 'is-success' : 'is-error'}`,
        id: 'dr14-status-value',
        textContent: state.dr14Approved ? 'Confirmed' : 'Locked',
      }),
      el('span', { className: 'metric-sub', textContent: state.dr14Approved ? `By ${state.dr14ReviewerName}` : 'Security reviewer confirmation required' }),
    ),
  );

  const matrixCard = el(
    'section',
    { className: 'card' },
    el(
      'div',
      { className: 'card-header' },
      el('div', { className: 'stack-xs' },
        el('h2', { className: 'section-title', textContent: 'Knowledge coverage matrix · 5 Roles × 5 Tiers' }),
        el('span', { className: 'metric-sub', textContent: 'Click any cell to inspect Verified vs Lead vs Inferred vs Missing counts.' }),
      ),
      el('span', { className: 'pill pill-primary', textContent: `${activeRoleObj.label.split('(')[0].trim()} · ${activeTierName}` }),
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
            el('th', { textContent: 'Secondary Actor Role' }),
            ...tiers.map((t) => el('th', { textContent: t })),
          ),
        ),
        el(
          'tbody',
          null,
          roles.map((r) =>
            el(
              'tr',
              null,
              el('td', null, el('strong', { textContent: r.label })),
              ...tiers.map((t) => {
                const key = `${r.key}|${t}`;
                const cell = cells[key];
                const isSelected = key === activeKey;
                return el(
                  'td',
                  null,
                  el(
                    'button',
                    {
                      type: 'button',
                      className: `matrix-cell-btn${isSelected ? ' is-selected' : ''}`,
                      onClick: () => {
                        state.selectedMatrixCell = key;
                        store.notify();
                      },
                    },
                    el(
                      'div',
                      { className: 'row-between' },
                      el('strong', { className: 'mono', textContent: `${cell.pct}%` }),
                      el('span', { className: 'metric-sub', textContent: `${cell.missing} gap` }),
                    ),
                    el(
                      'div',
                      { className: 'coverage-bar-track' },
                      el('div', { className: `${cell.pct >= 50 ? 'coverage-bar-fill' : 'coverage-bar-warn'} ${pctClass(cell.pct)}` }),
                    ),
                  ),
                );
              }),
            ),
          ),
        ),
      ),
    ),
    el(
      'div',
      { className: 'inset-box row-between tabular-nums' },
      el(
        'div',
        { className: 'stack-xs' },
        el('strong', { textContent: `${activeRoleObj.label} · ${activeTierName}` }),
        el('span', { className: 'metric-sub', textContent: activeCell.note }),
      ),
      el(
        'div',
        { className: 'row-wrap' },
        statusDot('success', `${activeCell.verified} Verified`),
        statusDot('warning', `${activeCell.lead} Leads`),
        statusDot('info', `${activeCell.inferred} Inferred`),
        statusDot('error', `${activeCell.missing} Missing`),
      ),
    ),
  );

  const dr14GateCard = el(
    'section',
    { className: state.dr14Approved ? 'banner-success' : 'banner-warning', 'aria-label': 'DR-14 Security Reviewer Gate' },
    el(
      'div',
      { className: 'stack-sm' },
      el(
        'div',
        { className: 'stack-xs' },
        el('strong', {
          textContent: state.dr14Approved
            ? `DR-14 Handling Level Confirmed: ${state.dr14HandlingLevel} (by ${state.dr14ReviewerName} at ${state.dr14Timestamp})`
            : 'DR-14 "Mind the Sum" Security Gate: Export blocked until a named Security Reviewer confirms aggregate handling level.',
        }),
        el('span', {
          className: 'metric-sub',
          textContent: 'One supplier record may be benign, while a full multi-tier program map can carry higher sensitivity (Section 14).',
        }),
      ),
      !state.dr14Approved
        ? el(
            'div',
            { className: 'row-wrap' },
            reviewerInput,
            handlingSelect,
            el('button', {
              type: 'button',
              className: 'btn-secondary',
              id: 'btn-dr14-approve',
              onClick: () => {
                const name = reviewerInput.value.trim();
                if (!name) {
                  reviewerInput.focus();
                  return;
                }
                store.approveDr14Gate(name, handlingSelect.value);
              },
              textContent: 'Confirm handling level (Security Reviewer)',
            }),
          )
        : null,
    ),
  );

  const readinessCard = el(
    'section',
    { className: 'card card-compact' },
    el(
      'div',
      { className: 'card-header' },
      el('h2', { className: 'subsection-title', textContent: '2027 Rule readiness by milestone (Not legal advice)' }),
      el('button', {
        type: 'button',
        className: 'btn-link',
        onClick: () => store.openTierChain('chain-magnet', '2027-01-01'),
        textContent: 'Inspect magnet gaps in Tier view →',
      }),
    ),
    el(
      'div',
      { className: 'grid-4-equal tabular-nums' },
      [
        ['Jan 1, 2027 · Magnets/Metals', '11 chains need Tier 4–5 origin', 'warning'],
        ['Jun 30, 2027 · Indirect 1260H', '2 reseller lines flagged', 'warning'],
        ['Oct 1, 2027 · Batteries', '1 Tier-2 cell maker identified', 'info'],
        ['Dec 23, 2027 · Chips', '1 phase-out plan recorded', 'success'],
      ].map(([title, sub, tone]) =>
        el(
          'div',
          { className: 'inset-box stack-xs' },
          el('strong', { textContent: title }),
          statusDot(tone, sub),
        ),
      ),
    ),
  );

  return el('div', { className: 'stack-md' }, header, metricStrip, dr14GateCard, matrixCard, readinessCard);
}
