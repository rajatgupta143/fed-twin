import { el } from '../dom.js';
import { icon } from '../icons.js';
import { GROUND_TRUTH_CHECKS } from '../data.js';

export function renderGroundTruthChecks(store) {
  const header = el(
    'section',
    { className: 'page-header' },
    el(
      'div',
      null,
      el(
        'div',
        { className: 'page-header-meta' },
        el('span', { className: 'mono', textContent: 'P0-9 · PRODUCTION INTERFACE (STUB)' }),
        el('span', { textContent: '·' }),
        el('span', { textContent: '0 external calls from inside IL5 boundary' }),
      ),
      el('h1', { className: 'page-title', textContent: 'Ground-truth checks' }),
      el('p', {
        className: 'page-subtitle',
        textContent: 'Tests a vendor record against Place, Threat, and Open-Web signals. Ships strictly as an interface and log until cleared for an IL5 Defense boundary.',
      }),
    ),
    el(
      'div',
      { className: 'header-actions' },
      el('button', {
        type: 'button',
        className: 'btn-secondary',
        onClick: () => store.navigate('sources-loads'),
        textContent: 'View IL5 sources & loads',
      }),
    ),
  );

  const banner = el(
    'section',
    { className: 'banner-warning' },
    el(
      'div',
      { className: 'row-wrap' },
      icon('lock', 18),
      el(
        'div',
        { className: 'stack-xs' },
        el('strong', { textContent: 'Interface Only — Awaiting IL5 Boundary & Terms Clearance (FR-GT-01 / 02 / 04)' }),
        el('span', {
          className: 'metric-sub',
          textContent: '98.2% of DLA awards go to vendors with a US address, where place verification could help, but no external Google signal is cleared inside Defense boundaries yet.',
        }),
      ),
    ),
    el('span', { className: 'pill pill-warning mono', textContent: '0 External Calls' }),
  );

  const cards = el(
    'section',
    { className: 'stack-md' },
    GROUND_TRUTH_CHECKS.map((chk) =>
      el(
        'article',
        { className: 'card card-compact' },
        el(
          'div',
          { className: 'card-header' },
          el('div', { className: 'stack-xs' },
            el('span', { className: 'mono metric-sub', textContent: chk.id }),
            el('h2', { className: 'section-title', textContent: chk.name }),
          ),
          el('span', { className: 'pill pill-neutral', textContent: chk.status }),
        ),
        el('div', { className: 'grid-2-equal' },
          el('div', { className: 'inset-box stack-xs' },
            el('span', { className: 'metric-label', textContent: 'Potential Defense Coverage' }),
            el('p', { textContent: chk.coverage }),
          ),
          el('div', { className: 'inset-box stack-xs' },
            el('span', { className: 'metric-label', textContent: 'Boundary & Terms Constraint' }),
            el('p', { textContent: chk.termsConstraint }),
          ),
        ),
        chk.samplePreview.length > 0
          ? el(
              'div',
              { className: 'table-wrap' },
              el(
                'table',
                { className: 'data-table tabular-nums' },
                el(
                  'thead',
                  null,
                  el('tr', null, el('th', { textContent: 'Sample Vendor (Synthetic)' }), el('th', { textContent: 'US Address' }), el('th', { textContent: 'Stage 0 Harness Preview' })),
                ),
                el(
                  'tbody',
                  null,
                  chk.samplePreview.map((row) =>
                    el('tr', null, el('td', null, el('strong', { textContent: row.vendor })), el('td', { textContent: row.address }), el('td', { className: 'mono metric-sub', textContent: row.result })),
                  ),
                ),
              ),
            )
          : null,
      ),
    ),
  );

  return el('div', { className: 'stack-md' }, header, banner, cards);
}
