import { el } from '../dom.js';
import {
  RULE_CALENDAR,
  LIST_EDITIONS,
  CONNECTED_SOURCES,
  OPEN_TABLES_SCHEMA,
} from '../data.js';
import { handlingBadge, statusDot } from '../components/ui.js';

export function renderSourcesLoads(store) {
  const { state } = store;
  const activeEdition = LIST_EDITIONS.find((e) => e.id === state.selectedListEditionId) || LIST_EDITIONS[1];
  const activeRule = RULE_CALENDAR.find((r) => r.date === state.selectedRuleDate) || RULE_CALENDAR[3];

  const header = el(
    'section',
    { className: 'page-header' },
    el(
      'div',
      null,
      el(
        'div',
        { className: 'page-header-meta' },
        el('span', { className: 'mono', textContent: 'DR-1 & DR-13 · DATA FEEDS, LIST HISTORY & RULE CALENDAR' }),
        el('span', { textContent: '·' }),
        el('span', { textContent: 'Today: Dec 14, 2026' }),
      ),
      el('h1', { className: 'page-title', textContent: 'Sources & loads' }),
      el('p', {
        className: 'page-subtitle',
        textContent: 'What data is in, and how fresh? Includes 1260H Federal Register editions, rule calendar dates, and open tables for Advana/SCREE.',
      }),
    ),
    el(
      'div',
      { className: 'header-actions' },
      el('button', {
        type: 'button',
        className: 'btn-primary',
        onClick: () => store.navigate('program-chain-summary'),
        textContent: 'View Program chain summary →',
      }),
    ),
  );

  const ruleCalendarCard = el(
    'section',
    { className: 'card card-compact' },
    el(
      'div',
      { className: 'card-header' },
      el('div', { className: 'stack-xs' },
        el('h2', { className: 'section-title', textContent: 'Defense rule calendar (PRD Figure 1)' }),
        el('span', { className: 'metric-sub', textContent: 'Dates passed sit left of Dec 14, 2026; 2027 dates reaching past the prime sit right. Not legal advice.' }),
      ),
      el('span', { className: 'pill pill-warning', textContent: 'Not legal advice' }),
    ),
    el(
      'div',
      { className: 'timeline-rail tabular-nums' },
      RULE_CALENDAR.map((item) =>
        el(
          'button',
          {
            type: 'button',
            className: `timeline-stop${item.date === state.selectedRuleDate ? ' is-active' : item.date <= '2026-12-14' ? ' is-past' : ''}`,
            onClick: () => {
              state.selectedRuleDate = item.date;
              store.notify();
            },
          },
          el('strong', { className: 'mono', textContent: item.date }),
          el('span', { className: 'metric-label', textContent: item.title }),
          el('span', { className: 'metric-sub', textContent: item.status }),
        ),
      ),
    ),
    el(
      'div',
      { className: 'inset-box row-between' },
      el('div', { className: 'stack-xs' },
        el('strong', { textContent: `${activeRule.date} · ${activeRule.title}` }),
        el('span', { textContent: activeRule.reach }),
      ),
      statusDot(activeRule.tone, `${activeRule.status} (Not legal advice)`),
    ),
  );

  const editionsCard = el(
    'article',
    { className: 'card' },
    el(
      'div',
      { className: 'card-header' },
      el('h2', { className: 'section-title', textContent: 'Sec. 1260H List editions (DR-1)' }),
      el('span', { className: 'metric-sub', textContent: 'Every order is evaluated against the list as it stood on the order date' }),
    ),
    el(
      'div',
      { className: 'segmented' },
      LIST_EDITIONS.map((ed) =>
        el('button', {
          type: 'button',
          className: `seg-btn${ed.id === activeEdition.id ? ' is-active' : ''}`,
          onClick: () => {
            state.selectedListEditionId = ed.id;
            store.notify();
          },
          textContent: `${ed.date} (${ed.entries} entries)`,
        }),
      ),
    ),
    el(
      'div',
      { className: 'inset-box stack-sm tabular-nums' },
      el(
        'div',
        { className: 'row-between' },
        el('strong', { textContent: activeEdition.title }),
        el('span', { className: 'mono pill pill-primary', textContent: `${activeEdition.entries} entries + ${activeEdition.namedSubs} subs = ${activeEdition.totalNames}` }),
      ),
      el('p', { textContent: activeEdition.summary }),
      el(
        'ul',
        { className: 'stack-xs' },
        activeEdition.changes.map((ch) => el('li', { className: 'metric-sub', textContent: ch })),
      ),
    ),
  );

  const openTablesCard = el(
    'article',
    { className: 'card' },
    el(
      'div',
      { className: 'card-header' },
      el('h2', { className: 'section-title', textContent: 'Open tables for Advana / SCREE (DR-13)' }),
      el('span', { className: 'pill pill-success', textContent: 'Office owns the result' }),
    ),
    el('p', {
      className: 'metric-sub',
      textContent: 'Results stay as open tables inside the buying command\'s IL5 project so Advana, SCREE, and licensed tools can read them in place without copying.',
    }),
    el(
      'div',
      { className: 'stack-sm tabular-nums' },
      OPEN_TABLES_SCHEMA.map((t) =>
        el(
          'div',
          { className: 'inset-box row-between' },
          el('div', { className: 'stack-xs' },
            el('strong', { className: 'mono', textContent: t.table }),
            el('span', { className: 'metric-sub', textContent: t.description }),
          ),
          el('div', { className: 'stack-xs text-right' },
            el('span', { className: 'mono', textContent: `${t.rows} rows` }),
            el('span', { className: 'metric-sub', textContent: t.consumers }),
          ),
        ),
      ),
    ),
  );

  const sourcesTable = el(
    'section',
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
          el('th', { textContent: 'Connected Source' }),
          el('th', { textContent: 'Owner / Boundary' }),
          el('th', { textContent: 'Freshness' }),
          el('th', { textContent: 'Coverage' }),
          el('th', { textContent: 'Handling (DR-8)' }),
          el('th', { textContent: 'Notes' }),
        ),
      ),
      el(
        'tbody',
        null,
        CONNECTED_SOURCES.map((s) =>
          el(
            'tr',
            null,
            el('td', null, el('strong', { textContent: s.source })),
            el('td', { textContent: s.owner }),
            el('td', { className: 'mono', textContent: s.freshness }),
            el('td', { textContent: s.coverage }),
            el('td', null, handlingBadge(s.handling)),
            el('td', { className: 'metric-sub', textContent: s.note }),
          ),
        ),
      ),
    ),
  );

  return el(
    'div',
    { className: 'stack-md' },
    header,
    ruleCalendarCard,
    el('div', { className: 'grid-2-equal' }, editionsCard, openTablesCard),
    sourcesTable,
  );
}
