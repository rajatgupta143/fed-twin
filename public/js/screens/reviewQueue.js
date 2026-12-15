import { el } from '../dom.js';
import { icon } from '../icons.js';
import { PATTERN_LABELS } from '../data.js';
import {
  statusDot,
  toneForStatus,
  evidenceChip,
  ruleTag,
  handlingBadge,
  guardrailRibbon,
} from '../components/ui.js';

export function renderReviewQueue(store) {
  const { state } = store;
  const forReviewCount = state.cases.filter((c) => c.status === 'For review').length;
  const decidedCount = state.cases.length - forReviewCount;
  const pendingDocs = state.packages.reduce(
    (sum, p) => sum + p.extractions.filter((e) => e.status === 'For review').length,
    0,
  );
  const pendingMatches = state.matches.filter((m) => m.status === 'Pending review').length;

  const filtered = state.cases.filter((c) => {
    const pOk = state.queueFilterPattern === 'ALL' || c.pattern === state.queueFilterPattern;
    const sOk =
      state.queueFilterStatus === 'ALL' ||
      (state.queueFilterStatus === 'OPEN' ? c.status === 'For review' : c.status !== 'For review');
    const q = state.queueSearch.trim().toLowerCase();
    const qOk =
      !q ||
      c.id.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.subjectName.toLowerCase().includes(q) ||
      c.nsn.toLowerCase().includes(q) ||
      c.contractId.toLowerCase().includes(q);
    return pOk && sOk && qOk;
  });

  const nextOpenCase = state.cases.find((c) => c.status === 'For review') || state.cases[0];
  const activeCase = state.cases.find((c) => c.id === state.selectedCaseId) || filtered[0] || state.cases[0];

  const header = el(
    'section',
    { className: 'page-header' },
    el(
      'div',
      null,
      el(
        'div',
        { className: 'page-header-meta' },
        el('span', { className: 'mono', textContent: 'DLA PILOT · FSC 5962 / 5305 / 1550' }),
        el('span', { textContent: '·' }),
        el('span', { textContent: 'Patterns 1–4 · Lower Tiers & Third Parties' }),
      ),
      el('h1', { className: 'page-title', textContent: 'Review queue' }),
      el('p', {
        className: 'page-subtitle',
        textContent: 'What should I look at first? Cases are ranked by statutory calendar proximity and unresolved evidence.',
      }),
    ),
    el(
      'div',
      { className: 'header-actions' },
      el(
        'button',
        {
          type: 'button',
          className: 'btn-secondary',
          onClick: () => store.navigate('program-chain-summary'),
        },
        icon('grid', 15),
        el('span', { textContent: 'Program chain summary' }),
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'btn-primary',
          id: 'btn-open-next-case',
          onClick: () => store.openSupplier(nextOpenCase.subjectId),
        },
        el('span', { textContent: `Open next case (${nextOpenCase.id})` }),
        icon('arrowRight', 15),
      ),
    ),
  );

  const metricStrip = el(
    'section',
    { className: 'metric-strip metric-strip-5 tabular-nums', 'aria-label': 'Pilot queue summary' },
    el(
      'div',
      { className: 'metric-cell is-warn' },
      el('span', { className: 'metric-label', textContent: 'Cases for review' }),
      el('span', { className: 'metric-value is-warn', id: 'metric-for-review', textContent: String(forReviewCount) }),
      el('span', { className: 'metric-sub', textContent: `${decidedCount} decided or cleared` }),
    ),
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'Traceability fields waiting' }),
      el('span', { className: 'metric-value', textContent: String(pendingDocs) }),
      el('span', { className: 'metric-sub', textContent: 'Scanned CoC & QTSL pages' }),
    ),
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'Entity matches waiting' }),
      el('span', { className: 'metric-value', textContent: String(pendingMatches) }),
      el('span', { className: 'metric-sub', textContent: 'Includes 1 Finding 2 ID anomaly' }),
    ),
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'Next 2027 milestone' }),
      el('span', { className: 'metric-value is-blue', textContent: 'Jan 1, 2027' }),
      el('span', { className: 'metric-sub', textContent: 'Magnets & metals (Not legal advice)' }),
    ),
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'Drawings / boundary' }),
      el('span', { className: 'metric-value is-success', textContent: '0 / IL5' }),
      el('span', { className: 'metric-sub', textContent: '0 engineering drawings loaded' }),
    ),
  );

  const filterBar = el(
    'section',
    { className: 'filter-bar' },
    el(
      'div',
      { className: 'row-wrap' },
      el(
        'div',
        { className: 'segmented', role: 'group', 'aria-label': 'Filter by Defense pattern' },
        ['ALL', 'P1', 'P2', 'P3', 'P4'].map((pat) =>
          el('button', {
            type: 'button',
            className: `seg-btn${state.queueFilterPattern === pat ? ' is-active' : ''}`,
            onClick: () => {
              state.queueFilterPattern = pat;
              store.notify();
            },
            textContent: pat === 'ALL' ? `All patterns (${state.cases.length})` : pat,
          }),
        ),
      ),
      el(
        'div',
        { className: 'segmented', role: 'group', 'aria-label': 'Filter by status' },
        [
          ['ALL', 'All statuses'],
          ['OPEN', 'For review'],
          ['DECIDED', 'Decided'],
        ].map(([key, label]) =>
          el('button', {
            type: 'button',
            className: `seg-btn${state.queueFilterStatus === key ? ' is-active' : ''}`,
            onClick: () => {
              state.queueFilterStatus = key;
              store.notify();
            },
            textContent: label,
          }),
        ),
      ),
    ),
    el(
      'div',
      { className: 'row-wrap' },
      el('span', { className: 'metric-sub mono', textContent: 'Keys: J next · K prev' }),
      el('input', {
        type: 'search',
        id: 'queue-search-input',
        className: 'input input-sm',
        placeholder: 'Filter vendor, NSN, or contract...',
        value: state.queueSearch,
        onInput: (e) => {
          state.queueSearch = e.target.value;
          store.notify();
        },
      }),
    ),
  );

  const table = el(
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
          el('th', { textContent: 'Case & Pattern' }),
          el('th', { textContent: 'Named Vendor / Lower-Tier Actor' }),
          el('th', { textContent: 'Rule & Date (Not legal advice)' }),
          el('th', { textContent: 'Evidence' }),
          el('th', { textContent: 'Status' }),
          el('th', { className: 'text-right', textContent: 'Action' }),
        ),
      ),
      el(
        'tbody',
        null,
        filtered.length === 0
          ? el('tr', null, el('td', { colSpan: 6, className: 'metric-sub', textContent: 'No cases match the current filter.' }))
          : filtered.map((c) => {
              const isSelected = activeCase && activeCase.id === c.id;
              return el(
                'tr',
                {
                  className: `is-interactive${isSelected ? ' is-selected' : ''}`,
                  onClick: () => {
                    state.selectedCaseId = c.id;
                    store.notify();
                  },
                },
                el(
                  'td',
                  null,
                  el('div', { className: 'stack-xs' },
                    el('span', { className: 'mono', textContent: `${c.id} · ${c.pattern}` }),
                    el('strong', { textContent: c.title }),
                    el('span', { className: 'metric-sub', textContent: `${c.contractId} · NSN ${c.nsn} · ${c.awardValue}` }),
                  ),
                ),
                el(
                  'td',
                  null,
                  el('div', { className: 'stack-xs' },
                    el('button', {
                      type: 'button',
                      className: 'btn-link',
                      onClick: (e) => {
                        e.stopPropagation();
                        store.openSupplier(c.subjectId);
                      },
                      textContent: c.subjectName,
                    }),
                    el('span', { className: 'metric-sub', textContent: `Lower tier: ${c.makerName}` }),
                  ),
                ),
                el('td', null, ruleTag(c.ruleRef, c.ruleDate)),
                el(
                  'td',
                  null,
                  el(
                    'div',
                    { className: 'stack-xs' },
                    evidenceChip(c.evidenceCitation, (e) => {
                      e.stopPropagation();
                      store.openDocument(c.packageId, c.fieldId);
                    }),
                    handlingBadge(c.handlingLabel),
                  ),
                ),
                el('td', null, statusDot(toneForStatus(c.status), c.status)),
                el(
                  'td',
                  { className: 'text-right' },
                  el(
                    'div',
                    { className: 'row-wrap' },
                    el('button', {
                      type: 'button',
                      className: 'btn-secondary',
                      onClick: (e) => {
                        e.stopPropagation();
                        store.openDecisionModal(c.id, 'decision');
                      },
                      textContent: c.status === 'For review' ? 'Record decision' : 'Update decision',
                    }),
                    el('button', {
                      type: 'button',
                      className: 'btn-link',
                      onClick: (e) => {
                        e.stopPropagation();
                        store.openTierChain(c.chainId);
                      },
                      textContent: 'Tier view →',
                    }),
                  ),
                ),
              );
            }),
      ),
    ),
  );

  const detailDrawer = activeCase
    ? el(
        'section',
        { className: 'card card-compact', 'aria-label': 'Selected case inspection' },
        el(
          'div',
          { className: 'card-header' },
          el(
            'div',
            { className: 'stack-xs' },
            el('span', { className: 'mono tone-neutral', textContent: `${activeCase.id} · ${PATTERN_LABELS[activeCase.pattern]}` }),
            el('h2', { className: 'section-title', textContent: activeCase.title }),
          ),
          el(
            'div',
            { className: 'row-wrap' },
            el('button', {
              type: 'button',
              className: 'btn-secondary',
              onClick: () => store.openDecisionModal(activeCase.id, 'challenge'),
              textContent: 'Challenge / Correct record',
            }),
            el('button', {
              type: 'button',
              className: 'btn-secondary',
              onClick: () => store.openSupplier(activeCase.subjectId),
              textContent: 'Inspect supplier',
            }),
            el('button', {
              type: 'button',
              className: 'btn-secondary',
              onClick: () => store.openTierChain(activeCase.chainId),
              textContent: 'Open tier view',
            }),
          ),
        ),
        el(
          'div',
          { className: 'grid-2-equal' },
          el(
            'div',
            { className: 'inset-box stack-xs' },
            el('span', { className: 'metric-label', textContent: 'Why this flag was raised' }),
            el('p', { textContent: activeCase.whyFlagged }),
          ),
          el(
            'div',
            { className: 'inset-box stack-xs' },
            el('span', { className: 'metric-label', textContent: 'Rule scope & statutory carve-outs (Not legal advice)' }),
            el('p', { textContent: activeCase.carveOutNote }),
            activeCase.decisionOutcome
              ? el('p', {
                  className: 'tone-success',
                  textContent: `Recorded: ${activeCase.decisionOutcome} by ${activeCase.decisionBy} (${activeCase.decisionAt}) — ${activeCase.decisionRationale}`,
                })
              : null,
          ),
        ),
      )
    : null;

  return el('div', { className: 'stack-md' }, header, metricStrip, guardrailRibbon(), filterBar, table, detailDrawer);
}
