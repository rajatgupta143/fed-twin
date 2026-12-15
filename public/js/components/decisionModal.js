import { el } from '../dom.js';
import { icon } from '../icons.js';

const DECISION_OUTCOMES = [
  'Confirmed — New source',
  'Confirmed — Waiver requested',
  'Confirmed — Phase-out plan',
  'Cleared — Not applicable',
  'Hold — Request clarification',
];

export function renderDecisionModal(store) {
  const { modal } = store.state;
  if (!modal) return null;

  const isChallenge = modal.type === 'challenge';
  const targetCase = modal.caseId ? store.state.cases.find((c) => c.id === modal.caseId) : null;
  const targetSupplier = modal.supplierId ? store.state.suppliers[modal.supplierId] : null;
  const actor = store.getActiveRole();

  let selectedOutcome = targetCase?.decisionOutcome || DECISION_OUTCOMES[0];
  const rationaleInput = el('textarea', {
    id: 'modal-rationale',
    className: 'textarea',
    rows: '4',
    placeholder: isChallenge
      ? 'Enter factual basis for challenging or correcting this flag (e.g., distinct CAGE, updated OCM letter, or wrong registry link)...'
      : 'Document the evidence reviewed and decision rationale for Contracting Officer / GAO replay...',
    value: targetCase?.decisionRationale || '',
  });
  const errorBox = el('p', { className: 'tone-error', hidden: true, textContent: 'Please enter a brief rationale before recording.' });

  const outcomeSelect = !isChallenge
    ? el(
        'select',
        {
          id: 'modal-outcome',
          className: 'select',
          onChange: (e) => {
            selectedOutcome = e.target.value;
          },
        },
        DECISION_OUTCOMES.map((o) => el('option', { value: o, selected: o === selectedOutcome, textContent: o })),
      )
    : null;

  function handleSubmit() {
    const val = rationaleInput.value.trim();
    if (!val) {
      errorBox.hidden = false;
      rationaleInput.focus();
      return;
    }
    if (isChallenge) {
      store.challengeRecord(modal.caseId, modal.supplierId, val);
    } else {
      store.recordDecision(modal.caseId, selectedOutcome, val);
    }
  }

  return el(
    'div',
    {
      className: 'modal-overlay',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'modal-title',
      onClick: (e) => {
        if (e.target === e.currentTarget) store.closeModal();
      },
    },
    el(
      'div',
      { className: 'modal-dialog' },
      el(
        'div',
        { className: 'row-between' },
        el(
          'div',
          { className: 'stack-xs' },
          el('span', { className: 'mono tone-neutral', textContent: isChallenge ? 'Fair to Small Suppliers · Sec. 14' : 'DR-9 & DR-15 · Human Decision' }),
          el('h2', {
            id: 'modal-title',
            className: 'section-title',
            textContent: isChallenge ? 'Challenge / Correct Record' : 'Record Decision',
          }),
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'btn-secondary',
            'aria-label': 'Close dialog',
            onClick: () => store.closeModal(),
          },
          icon('x', 15),
        ),
      ),
      el(
        'div',
        { className: 'inset-box stack-xs' },
        el('strong', {
          textContent: targetCase
            ? `${targetCase.id} · ${targetCase.subjectName}`
            : targetSupplier
              ? targetSupplier.name
              : 'Record',
        }),
        el('span', {
          className: 'metric-sub',
          textContent: targetCase
            ? `${targetCase.title} · ${targetCase.ruleRef} (${targetCase.ruleDate} · Not legal advice)`
            : 'Correction stays inside the office boundary with full audit provenance.',
        }),
      ),
      !isChallenge
        ? el(
            'div',
            { className: 'stack-xs' },
            el('label', { className: 'metric-label', for: 'modal-outcome', textContent: 'Decision outcome (DR-15)' }),
            outcomeSelect,
          )
        : null,
      el(
        'div',
        { className: 'stack-xs' },
        el('label', {
          className: 'metric-label',
          for: 'modal-rationale',
          textContent: isChallenge ? 'Correction / challenge rationale (required)' : 'Decision rationale & cited evidence (required)',
        }),
        rationaleInput,
        errorBox,
      ),
      el(
        'div',
        { className: 'row-between' },
        el('span', { className: 'metric-sub', textContent: `Recorded as ${actor.name} (${actor.title}) · SHA-256 logged` }),
        el(
          'div',
          { className: 'row-wrap' },
          el('button', { type: 'button', className: 'btn-secondary', onClick: () => store.closeModal(), textContent: 'Cancel' }),
          el('button', {
            type: 'button',
            className: 'btn-primary',
            id: 'modal-submit-btn',
            onClick: handleSubmit,
            textContent: isChallenge ? 'Log challenge & correction' : 'Record decision',
          }),
        ),
      ),
    ),
  );
}
