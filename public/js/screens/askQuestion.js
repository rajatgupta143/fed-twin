import { el } from '../dom.js';
import { icon } from '../icons.js';
import { INITIAL_QA_ENTRIES } from '../data.js';

export function renderAskQuestion(store) {
  const { state } = store;
  const queryInput = el('input', {
    type: 'text',
    id: 'qa-query-input',
    className: 'input',
    placeholder: 'Ask a supply chain question grounded in DLA pilot evidence (e.g., "Where does traceability break on Lot 2026-44A?")...',
    value: state.qaInput,
    onInput: (e) => {
      state.qaInput = e.target.value;
    },
    onKeydown: (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        store.askQuestion(queryInput.value);
      }
    },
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
        el('span', { className: 'mono', textContent: 'P0-7 · PRODUCTION WORKBENCH' }),
        el('span', { textContent: '·' }),
        el('span', { textContent: 'Plain-language answers with clickable source citations · Never guesses missing links' }),
      ),
      el('h1', { className: 'page-title', textContent: 'Ask a question' }),
      el('p', {
        className: 'page-subtitle',
        textContent: 'Every statement links directly to the underlying order line, ownership feed, tier node, or scanned certificate page.',
      }),
    ),
    el(
      'div',
      { className: 'header-actions' },
      el('span', { className: 'pill pill-neutral', textContent: 'Not legal advice' }),
    ),
  );

  const askBox = el(
    'section',
    { className: 'card card-compact' },
    el(
      'div',
      { className: 'row-between' },
      el('div', { className: 'stack-xs' },
        el('h2', { className: 'subsection-title', textContent: 'Ask across the office boundary' }),
        el('span', { className: 'metric-sub', textContent: 'Select a starter question or type your own query.' }),
      ),
    ),
    el(
      'div',
      { className: 'row-wrap' },
      queryInput,
      el(
        'button',
        {
          type: 'button',
          className: 'btn-primary',
          id: 'btn-ask-submit',
          onClick: () => store.askQuestion(queryInput.value),
        },
        icon('search', 15),
        el('span', { textContent: 'Ask with citations' }),
      ),
    ),
    el(
      'div',
      { className: 'row-wrap' },
      INITIAL_QA_ENTRIES.map((q) =>
        el('button', {
          type: 'button',
          className: 'btn-secondary qa-starter-btn',
          onClick: () => store.askQuestion(q.question),
          textContent: q.question,
        }),
      ),
    ),
  );

  const resultsList = el(
    'section',
    { className: 'stack-md', 'aria-label': 'Cited answers' },
    state.qaHistory.map((item) =>
      el(
        'article',
        { className: 'card card-compact' },
        el('h3', { className: 'subsection-title', textContent: item.question }),
        el('p', { textContent: item.answer }),
        item.citations.length > 0
          ? el(
              'div',
              { className: 'row-wrap' },
              item.citations.map((cit) =>
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'evidence-chip',
                    onClick: () => {
                      if (cit.targetScreen === 'document-reader') {
                        store.openDocument(cit.packageId, cit.fieldId);
                      } else if (cit.targetScreen === 'supplier-profile') {
                        store.openSupplier(cit.supplierId);
                      } else if (cit.targetScreen === 'tier-view') {
                        store.openTierChain(cit.chainId);
                      } else {
                        store.navigate(cit.targetScreen);
                      }
                    },
                  },
                  icon('fileText', 13),
                  el('span', { textContent: cit.label }),
                ),
              ),
            )
          : el('span', { className: 'pill pill-warning', textContent: 'No evidence on file — not inferred' }),
      ),
    ),
  );

  return el('div', { className: 'stack-md' }, header, askBox, resultsList);
}
