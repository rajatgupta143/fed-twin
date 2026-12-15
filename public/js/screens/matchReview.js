import { el } from '../dom.js';
import { statusDot, toneForStatus } from '../components/ui.js';

export function renderMatchReview(store) {
  const { state } = store;
  const active = state.matches.find((m) => m.id === state.selectedMatchId) || state.matches[0];
  const pendingCount = state.matches.filter((m) => m.status === 'Pending review').length;

  const header = el(
    'section',
    { className: 'page-header' },
    el(
      'div',
      null,
      el(
        'div',
        { className: 'page-header-meta' },
        el('span', { className: 'mono', textContent: 'DR-4 · ENTITY RESOLUTION & SOURCE CLAIM CHECKS' }),
        el('span', { textContent: '·' }),
        el('span', { textContent: `${pendingCount} pending review` }),
      ),
      el('h1', { className: 'page-title', textContent: 'Match review' }),
      el('p', {
        className: 'page-subtitle',
        textContent: 'Are these two records the same supplier? Resolves CAGE, UEI, aliases, and source anomalies without guessing.',
      }),
    ),
    el(
      'div',
      { className: 'header-actions' },
      el('button', {
        type: 'button',
        className: 'btn-secondary',
        onClick: () => store.navigate('review-queue'),
        textContent: 'Back to Review queue',
      }),
    ),
  );

  const leftList = el(
    'aside',
    { className: 'queue-panel', 'aria-label': 'Match candidates' },
    el(
      'div',
      { className: 'queue-header' },
      el('span', { className: 'metric-label', textContent: `Candidates (${state.matches.length})` }),
      el('span', { className: 'mono metric-sub', textContent: `${pendingCount} open` }),
    ),
    el(
      'div',
      { className: 'queue-body' },
      state.matches.map((m) =>
        el(
          'button',
          {
            type: 'button',
            className: `queue-item${m.id === active.id ? ' is-active' : ''}`,
            onClick: () => {
              state.selectedMatchId = m.id;
              store.notify();
            },
          },
          el(
            'div',
            { className: 'row-between' },
            el('span', { className: 'mono', textContent: `${m.id} · ${m.confidence}%` }),
            el('span', { className: `dot dot-${toneForStatus(m.status)}` }),
          ),
          el('strong', { textContent: m.title }),
          el('div', { className: 'metric-sub', textContent: `${m.kind} · ${m.status}` }),
        ),
      ),
    ),
  );

  const isAnomaly = active.recommendedAction === 'anomaly';

  const rightComparison = el(
    'section',
    { className: 'card' },
    el(
      'div',
      { className: 'card-header' },
      el(
        'div',
        { className: 'stack-xs' },
        el('div', { className: 'row-wrap' },
          el('span', { className: 'mono', textContent: active.id }),
          el('span', { className: 'pill pill-primary', textContent: active.kind }),
          statusDot(toneForStatus(active.status), active.status),
        ),
        el('h2', { className: 'section-title', textContent: active.title }),
      ),
      el('span', { className: 'mono pill pill-neutral', textContent: `Match signal: ${active.confidence}%` }),
    ),
    el(
      'div',
      { className: isAnomaly ? 'inset-box-error' : 'inset-box-warn' },
      el('strong', { textContent: 'Signal summary: ' }),
      el('span', { textContent: active.signalSummary }),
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
            el('th', { textContent: 'Attribute' }),
            el('th', { textContent: `Record A · ${active.recordA.source}` }),
            el('th', { textContent: `Record B · ${active.recordB.source}` }),
          ),
        ),
        el(
          'tbody',
          null,
          [
            ['Name / Claim', active.recordA.name, active.recordB.name],
            ['Identifier / Metric', active.recordA.code, active.recordB.code],
            ['Address / Scope', active.recordA.address, active.recordB.address],
            ['Context Note', active.recordA.extra, active.recordB.extra],
          ].map(([k, a, b]) =>
            el(
              'tr',
              null,
              el('td', { className: 'metric-label', textContent: k }),
              el('td', null, el('span', { textContent: a })),
              el('td', null, el('span', { textContent: b })),
            ),
          ),
        ),
      ),
    ),
    el(
      'div',
      { className: 'row-between' },
      el(
        'div',
        { className: 'row-wrap' },
        isAnomaly
          ? el('button', {
              type: 'button',
              className: 'btn-primary',
              id: 'btn-match-primary',
              onClick: () => store.resolveMatch(active.id, 'anomaly'),
              textContent: 'Mark source claim anomaly & quarantine',
            })
          : el('button', {
              type: 'button',
              className: 'btn-primary',
              id: 'btn-match-primary',
              onClick: () => store.resolveMatch(active.id, active.recommendedAction === 'distinct' ? 'distinct' : 'same'),
              textContent: active.recommendedAction === 'distinct' ? 'Confirm distinct suppliers' : 'Confirm same supplier',
            }),
        !isAnomaly
          ? el('button', {
              type: 'button',
              className: 'btn-secondary',
              onClick: () => store.resolveMatch(active.id, active.recommendedAction === 'distinct' ? 'same' : 'distinct'),
              textContent: active.recommendedAction === 'distinct' ? 'Confirm same supplier' : 'Confirm distinct suppliers',
            })
          : null,
        el('button', {
          type: 'button',
          className: 'btn-secondary',
          onClick: () => store.resolveMatch(active.id, 'hold'),
          textContent: 'Hold for more evidence',
        }),
      ),
      el('span', {
        className: 'metric-sub',
        textContent: active.resolvedBy ? `Resolved by ${active.resolvedBy}` : 'Awaiting human resolution',
      }),
    ),
  );

  return el(
    'div',
    { className: 'stack-md' },
    header,
    el('div', { className: 'grid-2-asym' }, rightComparison, leftList),
  );
}
