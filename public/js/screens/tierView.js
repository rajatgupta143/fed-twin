import { el } from '../dom.js';
import { icon } from '../icons.js';
import { TIER_CHAINS, TIMELINE_DATES } from '../data.js';
import { statusDot, toneForStatus, evidenceChip } from '../components/ui.js';

function statusForDate(node, dateKey) {
  return node.statusByDate[dateKey] || node.statusByDate.default || 'Reported';
}

function provenanceClass(provenance) {
  if (provenance === 'Missing evidence') return ' is-missing';
  if (provenance === 'Inferred (Licensed)') return ' is-inferred';
  return '';
}

function provenanceTone(provenance) {
  if (provenance === 'Missing evidence') return 'error';
  if (provenance === 'Inferred (Licensed)') return 'info';
  if (provenance === 'Discovered (Lead)') return 'warning';
  return 'success';
}

export function renderTierView(store) {
  const { state } = store;
  const chainKeys = Object.keys(TIER_CHAINS);
  const chain = TIER_CHAINS[state.selectedChainId] || TIER_CHAINS[chainKeys[0]];
  const allNodes = chain.tiers.flatMap((t) => t.nodes.map((n) => ({ ...n, tierName: t.tierName })));
  const selectedNode = allNodes.find((n) => n.id === state.selectedTierNodeId) || allNodes[allNodes.length - 1];
  const activeTimeline = TIMELINE_DATES.find((d) => d.key === state.asOfDate) || TIMELINE_DATES[4];

  const header = el(
    'section',
    { className: 'page-header' },
    el(
      'div',
      null,
      el(
        'div',
        { className: 'page-header-meta' },
        el('span', { className: 'mono', textContent: 'DR-6 · TIER SWIMLANES & TABLE VIEW' }),
        el('span', { textContent: '·' }),
        el('span', { textContent: chain.contract }),
      ),
      el('h1', { className: 'page-title', textContent: chain.title }),
      el('p', { className: 'page-subtitle', textContent: chain.ruleNote }),
    ),
    el(
      'div',
      { className: 'header-actions' },
      el(
        'div',
        { className: 'segmented', role: 'group', 'aria-label': 'Tier view layout mode' },
        el('button', {
          type: 'button',
          className: `seg-btn${state.tierViewMode === 'diagram' ? ' is-active' : ''}`,
          onClick: () => {
            state.tierViewMode = 'diagram';
            store.notify();
          },
          textContent: 'Tier swimlanes',
        }),
        el('button', {
          type: 'button',
          className: `seg-btn${state.tierViewMode === 'table' ? ' is-active' : ''}`,
          onClick: () => {
            state.tierViewMode = 'table';
            store.notify();
          },
          textContent: 'Table view',
        }),
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'btn-primary',
          onClick: () => {
            const linkedCase = state.cases.find((c) => c.chainId === chain.id) || state.cases[0];
            store.openDecisionModal(linkedCase.id, 'decision');
          },
        },
        el('span', { textContent: 'Record decision' }),
        icon('arrowRight', 15),
      ),
    ),
  );

  const chainSelector = el(
    'div',
    { className: 'filter-bar' },
    el(
      'div',
      { className: 'segmented', role: 'tablist', 'aria-label': 'Select part or contract chain' },
      chainKeys.map((key) =>
        el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': String(key === chain.id),
          className: `seg-btn${key === chain.id ? ' is-active' : ''}`,
          onClick: () => {
            state.selectedChainId = key;
            const last = TIER_CHAINS[key].tiers[TIER_CHAINS[key].tiers.length - 1]?.nodes[0];
            state.selectedTierNodeId = last ? last.id : null;
            store.notify();
          },
          textContent: TIER_CHAINS[key].title.split('·')[0].trim(),
        }),
      ),
    ),
    el(
      'div',
      { className: 'row-wrap' },
      statusDot('success', 'Reported'),
      statusDot('warning', 'Discovered (Lead)'),
      statusDot('info', 'Inferred (Licensed)'),
      statusDot('error', 'Missing (Never guessed)'),
    ),
  );

  const scrubberCard = el(
    'section',
    { className: 'card card-compact' },
    el(
      'div',
      { className: 'row-between' },
      el('div', { className: 'stack-xs' },
        el('h2', { className: 'subsection-title', textContent: `As-of-date Trust Layer time machine: ${activeTimeline.label}` }),
        el('span', { className: 'metric-sub', textContent: 'Scrub to see how the 1260H list and rule calendar stood on any date (including Jun 10 addition & Nov 10 court removal).' }),
      ),
      el('span', { className: 'pill pill-primary', textContent: activeTimeline.note }),
    ),
    el(
      'div',
      { className: 'timeline-rail tabular-nums' },
      TIMELINE_DATES.map((stop) =>
        el(
          'button',
          {
            type: 'button',
            className: `timeline-stop${stop.key === state.asOfDate ? ' is-active' : stop.key <= '2026-12-14' ? ' is-past' : ''}`,
            dataset: { asOfDate: stop.key },
            onClick: () => {
              state.asOfDate = stop.key;
              store.notify();
            },
          },
          el('strong', { className: 'mono', textContent: stop.label }),
          el('span', { className: 'metric-sub', textContent: stop.note }),
        ),
      ),
    ),
  );

  const mainVisual =
    state.tierViewMode === 'diagram'
      ? el(
          'section',
          { className: 'tier-swimlanes', 'aria-label': 'Supply chain tier swimlanes' },
          chain.tiers.map((tier) =>
            el(
              'div',
              { className: 'tier-column' },
              el(
                'div',
                { className: 'tier-col-header' },
                el('span', { className: 'metric-label', textContent: tier.tierName }),
                el('span', { className: 'metric-sub', textContent: `${tier.nodes.length} node(s)` }),
              ),
              ...tier.nodes.map((node) => {
                const dateStatus = statusForDate(node, state.asOfDate);
                const isSelected = selectedNode && selectedNode.id === node.id;
                return el(
                  'button',
                  {
                    type: 'button',
                    className: `tier-node-card${provenanceClass(node.provenance)}${isSelected ? ' is-selected' : ''}`,
                    onClick: () => {
                      state.selectedTierNodeId = node.id;
                      store.notify();
                    },
                  },
                  el('strong', { textContent: node.name }),
                  el('span', { className: 'metric-sub', textContent: node.role }),
                  statusDot(provenanceTone(node.provenance), node.provenance),
                  el('span', { className: `metric-sub tone-${toneForStatus(dateStatus)}`, textContent: dateStatus }),
                );
              }),
            ),
          ),
        )
      : el(
          'section',
          { className: 'table-wrap', 'aria-label': 'Tier table view' },
          el(
            'table',
            { className: 'data-table tabular-nums' },
            el(
              'thead',
              null,
              el(
                'tr',
                null,
                el('th', { textContent: 'Tier' }),
                el('th', { textContent: 'Entity / Gap' }),
                el('th', { textContent: 'Role' }),
                el('th', { textContent: 'Provenance' }),
                el('th', { textContent: `Status as of ${activeTimeline.label}` }),
                el('th', { textContent: 'Source' }),
              ),
            ),
            el(
              'tbody',
              null,
              allNodes.map((node) => {
                const dateStatus = statusForDate(node, state.asOfDate);
                return el(
                  'tr',
                  {
                    className: `is-interactive${selectedNode?.id === node.id ? ' is-selected' : ''}`,
                    onClick: () => {
                      state.selectedTierNodeId = node.id;
                      store.notify();
                    },
                  },
                  el('td', { className: 'mono', textContent: node.tierName }),
                  el('td', null, el('strong', { textContent: node.name }), el('div', { className: 'metric-sub', textContent: node.location })),
                  el('td', { textContent: node.role }),
                  el('td', null, statusDot(provenanceTone(node.provenance), node.provenance)),
                  el('td', { className: `tone-${toneForStatus(dateStatus)}`, textContent: dateStatus }),
                  el('td', { className: 'mono metric-sub', textContent: node.citation }),
                );
              }),
            ),
          ),
        );

  const inspectorCard = selectedNode
    ? el(
        'section',
        { className: 'card card-compact' },
        el(
          'div',
          { className: 'card-header' },
          el(
            'div',
            { className: 'stack-xs' },
            el('span', { className: 'mono tone-neutral', textContent: `${selectedNode.tierName} · Selected Node` }),
            el('h2', { className: 'section-title', textContent: selectedNode.name }),
          ),
          el(
            'div',
            { className: 'row-wrap' },
            selectedNode.supplierId
              ? el('button', {
                  type: 'button',
                  className: 'btn-secondary',
                  onClick: () => store.openSupplier(selectedNode.supplierId),
                  textContent: 'Open supplier profile',
                })
              : null,
            evidenceChip(selectedNode.citation, () => {
              const linkedCase = state.cases.find((c) => c.chainId === chain.id) || state.cases[0];
              store.openDocument(linkedCase.packageId, linkedCase.fieldId);
            }),
          ),
        ),
        el(
          'div',
          { className: 'grid-3-equal tabular-nums' },
          el(
            'div',
            { className: 'inset-box stack-xs' },
            el('span', { className: 'metric-label', textContent: 'Evidence classification' }),
            statusDot(provenanceTone(selectedNode.provenance), selectedNode.provenance),
            el('span', { className: 'metric-sub', textContent: selectedNode.location }),
          ),
          el(
            'div',
            { className: 'inset-box stack-xs' },
            el('span', { className: 'metric-label', textContent: `Status on ${activeTimeline.label}` }),
            el('strong', { textContent: statusForDate(selectedNode, state.asOfDate) }),
          ),
          el(
            'div',
            { className: 'inset-box stack-xs' },
            el('span', { className: 'metric-label', textContent: 'Blast radius (P0-5)' }),
            el('strong', { textContent: selectedNode.blastRadius }),
          ),
        ),
      )
    : null;

  return el('div', { className: 'stack-md' }, header, chainSelector, scrubberCard, mainVisual, inspectorCard);
}
