import { el } from '../dom.js';
import { icon } from '../icons.js';

export function statusDot(tone, label) {
  const safeTone = ['success', 'warning', 'error', 'info', 'neutral'].includes(tone) ? tone : 'neutral';
  return el(
    'span',
    { className: `status-dot-label tone-${safeTone}` },
    el('span', { className: `dot dot-${safeTone}` }),
    el('span', { textContent: label }),
  );
}

export function toneForStatus(statusText) {
  const s = String(statusText || '').toLowerCase();
  if (s.includes('for review') || s.includes('pending') || s.includes('rescan') || s.includes('hold')) return 'warning';
  if (s.includes('confirmed') || s.includes('cleared') || s.includes('verified') || s.includes('same')) return 'success';
  if (s.includes('missing') || s.includes('anomaly') || s.includes('challenge') || s.includes('fail')) return 'error';
  if (s.includes('inferred') || s.includes('lead') || s.includes('distinct')) return 'info';
  return 'neutral';
}

export function evidenceChip(label, onClick) {
  return el(
    'button',
    { type: 'button', className: 'evidence-chip', onClick, title: 'Open source evidence' },
    icon('fileText', 13),
    el('span', { textContent: label }),
  );
}

export function ruleTag(ruleRef, ruleDate) {
  return el(
    'div',
    { className: 'row-wrap' },
    el(
      'span',
      { className: 'rule-chip tabular-nums' },
      el('span', { textContent: `${ruleRef} · ${ruleDate}` }),
    ),
    el('span', { className: 'not-legal-note', textContent: 'Not legal advice' }),
  );
}

export function handlingBadge(label) {
  return el('span', { className: 'pill pill-neutral mono', textContent: label || 'CUI // SP-PROCURE' });
}

export function guardrailRibbon(actionNode = null) {
  return el(
    'div',
    { className: 'guardrail-ribbon' },
    el(
      'div',
      { className: 'guardrail-items' },
      el('span', { className: 'status-dot-label tone-info' }, el('span', { className: 'dot dot-info' }), 'Evidence first (every link opens its page)'),
      el('span', { className: 'status-dot-label tone-success' }, el('span', { className: 'dot dot-success' }), 'Facts kept apart from leads & inferences'),
      el('span', { className: 'status-dot-label tone-error' }, el('span', { className: 'dot dot-error' }), 'A person decides (never auto-bars)'),
    ),
    actionNode,
  );
}
