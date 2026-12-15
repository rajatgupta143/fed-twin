import { el } from '../dom.js';
import { icon } from '../icons.js';
import { statusDot, toneForStatus, evidenceChip, handlingBadge } from '../components/ui.js';

export function renderSupplierProfile(store) {
  const { state } = store;
  const supplierIds = Object.keys(state.suppliers);
  const supplier = state.suppliers[state.selectedSupplierId] || state.suppliers[supplierIds[0]];
  const linkedCase = state.cases.find((c) => c.subjectId === supplier.id) || state.cases[0];

  const header = el(
    'section',
    { className: 'page-header' },
    el(
      'div',
      null,
      el(
        'div',
        { className: 'page-header-meta' },
        el('span', { className: 'mono', textContent: `CAGE ${supplier.cage} · UEI ${supplier.uei}` }),
        el('span', { textContent: '·' }),
        handlingBadge(supplier.handlingLabel),
        el('span', { textContent: '·' }),
        statusDot(toneForStatus(supplier.status), supplier.status),
      ),
      el('h1', { className: 'page-title', textContent: supplier.name }),
      el('p', { className: 'page-subtitle', textContent: `${supplier.primaryRole} · ${supplier.address}` }),
    ),
    el(
      'div',
      { className: 'header-actions' },
      el('button', {
        type: 'button',
        className: 'btn-secondary',
        onClick: () => store.openDecisionModal(null, 'challenge', supplier.id),
        textContent: 'Challenge / Correct record',
      }),
      el(
        'button',
        {
          type: 'button',
          className: 'btn-primary',
          onClick: () => store.openDecisionModal(linkedCase.id, 'decision'),
        },
        el('span', { textContent: 'Record decision' }),
        icon('arrowRight', 15),
      ),
    ),
  );

  const switcher = el(
    'div',
    { className: 'filter-bar' },
    el(
      'div',
      { className: 'segmented', role: 'tablist', 'aria-label': 'Switch supplier profile' },
      supplierIds.map((id) => {
        const s = state.suppliers[id];
        return el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': String(id === supplier.id),
          className: `seg-btn${id === supplier.id ? ' is-active' : ''}`,
          onClick: () => {
            state.selectedSupplierId = id;
            store.notify();
          },
          textContent: s.name.split(' ').slice(0, 2).join(' '),
        });
      }),
    ),
    el('button', {
      type: 'button',
      className: 'btn-link',
      onClick: () => store.openTierChain(linkedCase.chainId),
      textContent: 'Open tier view for this supplier →',
    }),
  );

  const metricStrip = el(
    'section',
    { className: 'metric-strip metric-strip-4 tabular-nums' },
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'Standing' }),
      el('span', { className: `metric-value is-${toneForStatus(supplier.status) === 'success' ? 'success' : 'warn'}`, textContent: supplier.status }),
      el('span', { className: 'metric-sub', textContent: 'Flags stay inside DLA boundary' }),
    ),
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'Identities resolved (DR-4)' }),
      el('span', { className: 'metric-value', textContent: String(supplier.identities.length) }),
      el('span', { className: 'metric-sub', textContent: `LEI: ${supplier.lei}` }),
    ),
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'Blast radius' }),
      el('span', { className: 'metric-value is-blue', textContent: `${supplier.blastRadiusCount} awards` }),
      el('span', { className: 'metric-sub', textContent: 'Across pilot FSCs & primes' }),
    ),
    el(
      'div',
      { className: 'metric-cell' },
      el('span', { className: 'metric-label', textContent: 'Place check (P0-9)' }),
      el('span', { className: 'metric-value', textContent: 'Interface only' }),
      el('span', { className: 'metric-sub', textContent: 'Awaiting IL5 boundary clearance' }),
    ),
  );

  const ownershipTrailCard = el(
    'article',
    { className: 'card' },
    el(
      'div',
      { className: 'card-header' },
      el('h2', { className: 'section-title', textContent: 'Ownership & chain trail (DR-10)' }),
      el('span', { className: 'metric-sub', textContent: 'Every step opens its registry or filing citation' }),
    ),
    el(
      'ol',
      { className: 'evidence-trail tabular-nums' },
      supplier.ownershipTrail.map((step) =>
        el(
          'li',
          { className: 'trail-step' },
          el('span', { className: `trail-num${step.alert ? ' is-alert' : ''}`, textContent: String(step.step) }),
          el(
            'div',
            { className: 'stack-xs' },
            el(
              'div',
              { className: 'row-between' },
              el('strong', { textContent: step.entity }),
              el('span', { className: 'pill pill-neutral', textContent: step.jurisdiction }),
            ),
            el('p', { textContent: step.relationship }),
            evidenceChip(step.citation, () => store.openDocument(linkedCase.packageId, linkedCase.fieldId)),
          ),
        ),
      ),
    ),
    supplier.feedDisagreement
      ? el(
          'div',
          { className: 'inset-box-warn stack-sm' },
          el(
            'div',
            { className: 'row-between' },
            el('strong', { textContent: `Licensed feed disagreement · ${supplier.feedDisagreement.topic}` }),
            el('span', { className: 'pill pill-warning', textContent: 'Shown, not hidden' }),
          ),
          el(
            'div',
            { className: 'grid-2-equal' },
            el(
              'div',
              { className: 'inset-box stack-xs' },
              el('span', { className: 'metric-label', textContent: supplier.feedDisagreement.feedA.source }),
              el('p', { textContent: supplier.feedDisagreement.feedA.claim }),
              el('span', { className: 'mono metric-sub', textContent: `Updated ${supplier.feedDisagreement.feedA.date}` }),
            ),
            el(
              'div',
              { className: 'inset-box stack-xs' },
              el('span', { className: 'metric-label', textContent: supplier.feedDisagreement.feedB.source }),
              el('p', { textContent: supplier.feedDisagreement.feedB.claim }),
              el('span', { className: 'mono metric-sub', textContent: `Updated ${supplier.feedDisagreement.feedB.date}` }),
            ),
          ),
          el('p', { className: 'metric-sub', textContent: `${supplier.feedDisagreement.note} (Not legal advice)` }),
        )
      : null,
  );

  const partsCard = el(
    'article',
    { className: 'card' },
    el(
      'div',
      { className: 'card-header' },
      el('h2', { className: 'section-title', textContent: 'Parts & orders supplied' }),
      el('span', { className: 'metric-sub', textContent: 'DLA awards & reported prime subcontracts' }),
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
            el('th', { textContent: 'NSN & Description' }),
            el('th', { textContent: 'Contract / Order' }),
            el('th', { textContent: 'Role' }),
            el('th', { className: 'text-right', textContent: 'Amount' }),
            el('th', { textContent: 'Date' }),
          ),
        ),
        el(
          'tbody',
          null,
          supplier.partsSupplied.map((p) =>
            el(
              'tr',
              null,
              el('td', null, el('div', { className: 'stack-xs' }, el('span', { className: 'mono', textContent: p.nsn }), el('strong', { textContent: p.desc }))),
              el('td', { className: 'mono', textContent: p.contract }),
              el('td', null, el('span', { className: 'pill pill-primary', textContent: p.role })),
              el('td', { className: 'text-right mono', textContent: p.amount }),
              el('td', { className: 'mono', textContent: p.date }),
            ),
          ),
        ),
      ),
    ),
  );

  const rightCol = el(
    'aside',
    { className: 'stack-md' },
    el(
      'article',
      { className: 'card card-compact' },
      el(
        'div',
        { className: 'card-header' },
        el('h2', { className: 'subsection-title', textContent: 'Signs of control & evidence for counsel' }),
        el('span', { className: 'not-legal-note', textContent: 'Not legal advice' }),
      ),
      el(
        'div',
        { className: 'stack-sm' },
        supplier.controlEvidence.map((item) =>
          el(
            'div',
            { className: 'inset-box stack-xs' },
            el('strong', { textContent: item.kind }),
            el('p', { textContent: item.detail }),
            el('span', { className: 'mono metric-sub', textContent: item.source }),
          ),
        ),
      ),
    ),
    el(
      'article',
      { className: 'card card-compact' },
      el(
        'div',
        { className: 'card-header' },
        el('h2', { className: 'subsection-title', textContent: 'Every identity used (DR-4)' }),
        el('button', {
          type: 'button',
          className: 'btn-link',
          onClick: () => store.navigate('match-review'),
          textContent: 'Match review →',
        }),
      ),
      el(
        'div',
        { className: 'stack-sm' },
        supplier.identities.map((id) =>
          el(
            'div',
            { className: 'row-between inset-box' },
            el('div', { className: 'stack-xs' }, el('span', { className: 'metric-label', textContent: id.codeType }), el('span', { className: 'mono', textContent: id.value })),
            el('div', { className: 'stack-xs text-right' }, el('span', { className: 'metric-sub', textContent: id.source }), el('span', { className: 'mono metric-sub', textContent: id.period })),
          ),
        ),
      ),
    ),
    el(
      'article',
      { className: 'card card-compact' },
      el('h2', { className: 'subsection-title', textContent: 'Ground-truth interface (P0-9)' }),
      el('p', { className: 'metric-sub', textContent: supplier.placeSignalStatus }),
      el('button', {
        type: 'button',
        className: 'btn-secondary',
        onClick: () => store.navigate('ground-truth'),
        textContent: 'View P0-9 interface status',
      }),
    ),
  );

  return el(
    'div',
    { className: 'stack-md' },
    header,
    switcher,
    metricStrip,
    el('div', { className: 'grid-2-asym' }, el('div', { className: 'stack-md' }, ownershipTrailCard, partsCard), rightCol),
  );
}
