import { el } from '../dom.js';
import { icon } from '../icons.js';
import { ROLES } from '../data.js';

export function renderShell(store, contentNode) {
  const { state } = store;
  const activeRole = store.getActiveRole();
  const pendingCases = state.cases.filter((c) => c.status === 'For review').length;
  const pendingMatches = state.matches.filter((m) => m.status === 'Pending review').length;

  const topbar = el(
    'header',
    { className: 'topbar' },
    el(
      'div',
      { className: 'topbar-left' },
      el(
        'div',
        { className: 'brand-lockup' },
        el('div', { className: 'brand-emblem' }, icon('shield', 18)),
        el(
          'div',
          { className: 'brand-text' },
          el('span', { className: 'brand-kicker', textContent: 'Defense Logistics Agency · Pilot' }),
          el('span', { className: 'brand-title', textContent: 'Supply Chain Illumination Workbench' }),
        ),
      ),
      el('div', { className: 'topbar-divider' }),
      el(
        'button',
        {
          type: 'button',
          className: 'context-pill',
          onClick: () => store.navigate('sources-loads'),
          title: 'View connected IL5 sources and FSC pilot scope',
        },
        el('span', { textContent: 'DLA Buying Command · FSC 5962 / 5305 / 1550' }),
        icon('chevronDown', 14),
      ),
      el(
        'span',
        {
          className: 'boundary-pill',
          title: 'Controlled unclassified information stays inside office IL5 project; 0 engineering drawings loaded',
        },
        icon('lock', 13),
        el('span', { textContent: 'CUI // IL5 Boundary' }),
      ),
    ),
    el(
      'div',
      { className: 'topbar-right' },
      el('span', { className: 'synthetic-pill', textContent: 'Synthetic Demo' }),
      el(
        'span',
        { className: 'residency-indicator' },
        el('span', { className: 'cyan-dot' }),
        el('span', { textContent: 'Gemini · IL5 Boundary' }),
      ),
      el(
        'div',
        { className: 'role-switcher' },
        el('div', { className: 'avatar-circle', textContent: activeRole.initials }),
        el(
          'label',
          { className: 'sr-only', for: 'role-select', textContent: 'Active reviewer role' },
        ),
        el(
          'select',
          {
            id: 'role-select',
            className: 'role-select',
            onChange: (e) => store.switchRole(e.target.value),
          },
          ROLES.map((r) =>
            el('option', {
              value: r.id,
              selected: r.id === state.roleId,
              textContent: `${r.name} · ${r.title.split(' · ')[0]}`,
            }),
          ),
        ),
      ),
    ),
  );

  function navBtn(id, label, iconName, badge = null) {
    const isActive = state.screen === id;
    return el(
      'button',
      {
        type: 'button',
        className: `nav-item${isActive ? ' is-active' : ''}`,
        'aria-current': isActive ? 'page' : null,
        onClick: () => store.navigate(id),
        dataset: { navScreen: id },
      },
      el(
        'span',
        { className: 'nav-item-left' },
        icon(iconName, 16),
        el('span', { textContent: label }),
      ),
      badge,
    );
  }

  const sidebar = el(
    'aside',
    { className: 'sidebar', 'aria-label': 'Workbench navigation' },
    el(
      'nav',
      { className: 'sidebar-nav' },
      el('div', { className: 'nav-section-label', textContent: 'Triage & Coverage' }),
      navBtn(
        'review-queue',
        'Review queue',
        'clipboardCheck',
        pendingCases > 0 ? el('span', { className: 'nav-badge-warn tabular-nums', textContent: String(pendingCases) }) : null,
      ),
      navBtn(
        'program-chain-summary',
        'Program chain summary',
        'grid',
        el('span', { className: 'nav-badge-new', textContent: 'New' }),
      ),
      el('div', { className: 'nav-section-label', textContent: 'Investigation' }),
      navBtn('supplier-profile', 'Supplier profile', 'building'),
      navBtn('tier-view', 'Tier view', 'layers'),
      navBtn('document-reader', 'Document reader', 'fileText'),
      navBtn(
        'match-review',
        'Match review',
        'gitMerge',
        pendingMatches > 0 ? el('span', { className: 'nav-badge-warn tabular-nums', textContent: String(pendingMatches) }) : null,
      ),
      el('div', { className: 'nav-section-label', textContent: 'Data & Calendar' }),
      navBtn('sources-loads', 'Sources & loads', 'database'),
    ),
    el(
      'div',
      { className: 'sidebar-footer' },
      el(
        'div',
        { className: 'sidebar-footer-head' },
        el('span', { textContent: 'Production & Trust' }),
        icon('sliders', 14),
      ),
      navBtn('decision-record', 'Decision record', 'shield'),
      navBtn('ask-question', 'Ask a question', 'messageSquare'),
      navBtn(
        'ground-truth',
        'Ground-truth checks',
        'globe',
        el('span', { className: 'nav-badge-mono', textContent: 'Interface' }),
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'reset-link',
          onClick: () => store.resetDemo(),
        },
        icon('refresh', 13),
        el('span', { textContent: 'Reset demo data' }),
      ),
    ),
  );

  const toastNode = state.toast
    ? el(
        'div',
        {
          className: state.toast.tone === 'warning' ? 'banner-warning' : 'banner-success',
          role: 'status',
        },
        el('span', { textContent: state.toast.message }),
        el(
          'button',
          {
            type: 'button',
            className: 'btn-link',
            onClick: () => store.clearToast(),
            textContent: 'Dismiss',
          },
        ),
      )
    : null;

  const main = el(
    'main',
    { className: 'main-canvas' },
    el(
      'div',
      { className: 'page-container' },
      toastNode,
      contentNode,
    ),
  );

  return el(
    'div',
    { className: 'app-shell' },
    topbar,
    el('div', { className: 'workspace-body' }, sidebar, main),
  );
}
