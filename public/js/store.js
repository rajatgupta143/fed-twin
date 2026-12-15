import {
  ROLES,
  INITIAL_CASES,
  SUPPLIERS,
  TIER_CHAINS,
  TRACEABILITY_PACKAGES,
  INITIAL_MATCHES,
  INITIAL_AUDIT_SEED,
  INITIAL_QA_ENTRIES,
} from './data.js';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

async function computeSha256Hex(text) {
  if (globalThis.crypto && globalThis.crypto.subtle && globalThis.TextEncoder) {
    const data = new TextEncoder().encode(text);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 40);
  }
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ('00000000' + (hash >>> 0).toString(16)).slice(-8).repeat(5);
}

function nowTimestamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `2026-12-14 ${pad(now.getHours())}:${pad(now.getMinutes())} EST`;
}

export class WorkbenchStore {
  constructor() {
    this.listeners = new Set();
    this.state = this.createInitialState();
  }

  createInitialState() {
    return {
      screen: 'review-queue',
      roleId: ROLES[0].id,
      cases: clone(INITIAL_CASES),
      selectedCaseId: INITIAL_CASES[0].id,
      queueFilterPattern: 'ALL',
      queueFilterStatus: 'ALL',
      queueSearch: '',
      suppliers: clone(SUPPLIERS),
      selectedSupplierId: 'SUP-MERIDIAN',
      selectedChainId: 'chain-magnet',
      asOfDate: '2026-12-14',
      tierViewMode: 'diagram', // 'diagram' | 'table'
      selectedTierNodeId: 'n-mag-4',
      packages: clone(TRACEABILITY_PACKAGES),
      selectedPackageId: 'PKG-7740-TRACE.pdf',
      selectedExtractionId: 'ext-pkg-2',
      docMode: 'queue', // 'queue' | 'results'
      docCropMode: 'field', // 'field' | 'lines' | 'page'
      docZoom: '100', // '100' | '125' | '150'
      docScreenModalOpen: false,
      docScreenIngested: false,
      matches: clone(INITIAL_MATCHES),
      selectedMatchId: 'M-01',
      selectedListEditionId: 'ED-2026-06',
      selectedRuleDate: '2027-01-01',
      selectedMatrixCell: 'works_beneath|Tier 4 (Refiner)',
      dr14Approved: false,
      dr14ReviewerName: '',
      dr14HandlingLevel: 'CUI // SP-PROCURE — Aggregate Program View',
      dr14Timestamp: null,
      auditLog: clone(INITIAL_AUDIT_SEED),
      auditFilter: 'all',
      auditSearch: '',
      tamperSimulated: false,
      replayDate: '2026-12-14',
      qaHistory: clone(INITIAL_QA_ENTRIES),
      qaInput: '',
      modal: null, // { type: 'decision' | 'challenge', caseId?: string, supplierId?: string }
      toast: null,
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) fn(this.state);
  }

  getActiveRole() {
    return ROLES.find((r) => r.id === this.state.roleId) || ROLES[0];
  }

  setToast(message, tone = 'success') {
    this.state.toast = { message, tone };
    this.notify();
  }

  clearToast() {
    this.state.toast = null;
    this.notify();
  }

  navigate(screen) {
    this.state.screen = screen;
    this.state.toast = null;
    this.notify();
  }

  switchRole(roleId) {
    if (!ROLES.some((r) => r.id === roleId)) return;
    this.state.roleId = roleId;
    this.notify();
  }

  openSupplier(supplierId) {
    if (this.state.suppliers[supplierId]) {
      this.state.selectedSupplierId = supplierId;
    }
    this.state.screen = 'supplier-profile';
    this.notify();
  }

  openTierChain(chainId, asOfDate = null) {
    if (TIER_CHAINS[chainId]) {
      this.state.selectedChainId = chainId;
      const firstTier = TIER_CHAINS[chainId].tiers;
      const lastNode = firstTier[firstTier.length - 1]?.nodes[0];
      this.state.selectedTierNodeId = lastNode ? lastNode.id : null;
    }
    if (asOfDate) {
      this.state.asOfDate = asOfDate;
    }
    this.state.screen = 'tier-view';
    this.notify();
  }

  openDocument(packageId, fieldId = null) {
    const pkg = this.state.packages.find((p) => p.id === packageId) || this.state.packages[0];
    this.state.selectedPackageId = pkg.id;
    if (fieldId && pkg.extractions.some((e) => e.id === fieldId)) {
      this.state.selectedExtractionId = fieldId;
    } else if (pkg.extractions.length > 0) {
      this.state.selectedExtractionId = pkg.extractions[0].id;
    }
    this.state.screen = 'document-reader';
    this.notify();
  }

  openDecisionModal(caseId, type = 'decision', supplierId = null) {
    this.state.modal = { type, caseId, supplierId };
    this.notify();
  }

  closeModal() {
    this.state.modal = null;
    this.notify();
  }

  async appendAuditEntry(action, category, summary, handlingLabel = 'CUI // SP-PROCURE') {
    const prev = this.state.auditLog[this.state.auditLog.length - 1];
    const seq = prev ? prev.seq + 1 : 1;
    const prevHash = prev ? prev.hash : '0000000000000000';
    const timestamp = nowTimestamp();
    const actor = this.getActiveRole().name;
    const hash = await computeSha256Hex(`${seq}|${timestamp}|${actor}|${action}|${summary}|${prevHash}`);
    this.state.auditLog.push({
      seq,
      timestamp,
      actor,
      action,
      category,
      summary,
      handlingLabel,
      prevHash,
      hash,
    });
    this.notify();
  }

  async recordDecision(caseId, outcome, rationale) {
    const target = this.state.cases.find((c) => c.id === caseId);
    if (!target) return;
    const actor = this.getActiveRole().name;
    const ts = nowTimestamp();
    target.status = outcome;
    target.decisionOutcome = outcome;
    target.decisionRationale = rationale;
    target.decisionBy = actor;
    target.decisionAt = ts;
    this.state.modal = null;
    this.setToast(`Decision recorded for ${target.id}: ${outcome}`);
    await this.appendAuditEntry(
      'decision.recorded',
      'decisions',
      `${target.id} (${target.subjectName}) set to "${outcome}" — ${rationale}`,
      target.handlingLabel,
    );
  }

  async challengeRecord(caseId, supplierId, rationale) {
    const actor = this.getActiveRole().name;
    const ts = nowTimestamp();
    let label = '';
    if (caseId) {
      const target = this.state.cases.find((c) => c.id === caseId);
      if (target) {
        target.status = 'Corrected — Challenge logged';
        target.decisionOutcome = 'Corrected — Challenge logged';
        target.decisionRationale = rationale;
        target.decisionBy = actor;
        target.decisionAt = ts;
        label = `${target.id} (${target.subjectName})`;
      }
    } else if (supplierId && this.state.suppliers[supplierId]) {
      const sup = this.state.suppliers[supplierId];
      sup.status = 'Challenge logged · Under correction';
      label = `${sup.name}`;
    }
    this.state.modal = null;
    this.setToast(`Record challenge & correction logged for ${label}`);
    await this.appendAuditEntry(
      'record.challenged',
      'decisions',
      `Fair-to-suppliers challenge recorded for ${label}: ${rationale}`,
      'CUI // SP-PROCURE',
    );
  }

  async confirmExtraction(packageId, extractionId, confirmedValue, actionType, note = '') {
    const pkg = this.state.packages.find((p) => p.id === packageId);
    if (!pkg) return;
    const ext = pkg.extractions.find((e) => e.id === extractionId);
    if (!ext) return;
    const actor = this.getActiveRole().name;
    if (actionType === 'rescan') {
      ext.status = 'Rescan requested';
      ext.confirmedValue = null;
      ext.confirmedBy = `${actor} (Rescan requested)`;
      this.setToast(`Rescan requested for ${ext.fieldLabel} (${pkg.id} p. ${ext.page})`, 'warning');
      await this.appendAuditEntry(
        'document.rescan_requested',
        'documents',
        `Requested rescan of ${pkg.id} p. ${ext.page} (${ext.fieldLabel}): ${note || 'Scan legibility insufficient'}`,
        pkg.handlingLabel,
      );
      return;
    }
    ext.status = actionType === 'correct' ? 'Corrected' : 'Confirmed';
    ext.confirmedValue = confirmedValue;
    ext.confirmedBy = `${actor} (${nowTimestamp()})`;
    this.setToast(`${ext.status}: ${ext.fieldLabel} = ${confirmedValue}`);
    await this.appendAuditEntry(
      actionType === 'correct' ? 'extraction.corrected' : 'extraction.confirmed',
      'documents',
      `${pkg.id} p. ${ext.page} ${ext.fieldLabel} set to "${confirmedValue}"${note ? ` (${note})` : ''}`,
      pkg.handlingLabel,
    );
  }

  async resolveMatch(matchId, resolutionKey) {
    const match = this.state.matches.find((m) => m.id === matchId);
    if (!match) return;
    const actor = this.getActiveRole().name;
    const map = {
      same: 'Confirmed same supplier',
      distinct: 'Confirmed distinct suppliers',
      hold: 'On hold — more evidence needed',
      anomaly: 'Quarantined source claim anomaly',
    };
    match.resolution = resolutionKey;
    match.status = map[resolutionKey] || 'Resolved';
    match.resolvedBy = `${actor} (${nowTimestamp()})`;
    this.setToast(`${match.id}: ${match.status}`);
    await this.appendAuditEntry(
      'entity_match.resolved',
      'decisions',
      `${match.id} (${match.title}) marked "${match.status}"`,
      'CUI // SP-PROCURE',
    );
  }

  async approveDr14Gate(reviewerName, handlingLevel) {
    this.state.dr14Approved = true;
    this.state.dr14ReviewerName = reviewerName;
    this.state.dr14HandlingLevel = handlingLevel;
    this.state.dr14Timestamp = nowTimestamp();
    this.setToast(`DR-14 combined view confirmed by ${reviewerName}. Export unlocked.`);
    await this.appendAuditEntry(
      'dr14.handling_confirmed',
      'security',
      `Security Reviewer ${reviewerName} confirmed aggregate Program Chain handling level "${handlingLevel}" (DR-14)`,
      handlingLevel.startsWith('CUI') ? 'CUI // SP-PROCURE' : 'CUI // SP-PROCURE',
    );
  }

  async toggleTamperTest() {
    this.state.tamperSimulated = !this.state.tamperSimulated;
    this.notify();
  }

  async ingestSamplePackage() {
    this.state.docScreenIngested = true;
    this.state.docScreenModalOpen = false;
    this.setToast('Package screened: hidden 1pt white text stripped before Gemini Document Intelligence read.');
    await this.appendAuditEntry(
      'document.prompt_screened',
      'security',
      'Stripped hidden 1pt white instruction text on sample traceability page 2 before Gemini extraction (Sec. 14)',
      'CUI // SP-PROCURE',
    );
  }

  askQuestion(rawQuery) {
    const q = rawQuery.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    let match = null;
    if (lower.includes('reseller') || lower.includes('1260h') || lower.includes('drone') || lower.includes('chesapeake')) {
      match = INITIAL_QA_ENTRIES[0];
    } else if (lower.includes('meridian') || lower.includes('sayari') || lower.includes('d&b') || lower.includes('owner')) {
      match = INITIAL_QA_ENTRIES[1];
    } else if (lower.includes('harborline') || lower.includes('2026-44a') || lower.includes('microcontroller') || lower.includes('broker') || lower.includes('2541')) {
      match = INITIAL_QA_ENTRIES[2];
    } else if (lower.includes('magnet') || lower.includes('fuel pump') || lower.includes('missing') || lower.includes('2027')) {
      match = INITIAL_QA_ENTRIES[3];
    } else if (lower.includes('nov') || lower.includes('court') || lower.includes('silverline') || lower.includes('hefei')) {
      match = INITIAL_QA_ENTRIES[4];
    }

    const entry = match
      ? {
          id: `qa-${Date.now()}`,
          question: q,
          answer: match.answer,
          citations: match.citations,
        }
      : {
          id: `qa-${Date.now()}`,
          question: q,
          answer: 'No evidence on file in this pilot boundary — not inferred. Try asking about Chesapeake reseller orders, Meridian ownership feeds, Harborline Lot 2026-44A, F-X Fuel Pump magnet gaps, or the Nov 10, 2026 court removal.',
          citations: [],
        };

    this.state.qaHistory = [entry, ...this.state.qaHistory];
    this.state.qaInput = '';
    this.notify();
  }

  resetDemo() {
    this.state = this.createInitialState();
    this.setToast('Synthetic Defense pilot data reset to baseline.');
  }
}
