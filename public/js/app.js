import { clear } from './dom.js';
import { WorkbenchStore } from './store.js';
import { renderShell } from './components/shell.js';
import { renderDecisionModal } from './components/decisionModal.js';
import { renderReviewQueue } from './screens/reviewQueue.js';
import { renderSupplierProfile } from './screens/supplierProfile.js';
import { renderTierView } from './screens/tierView.js';
import { renderDocumentReader } from './screens/documentReader.js';
import { renderMatchReview } from './screens/matchReview.js';
import { renderSourcesLoads } from './screens/sourcesLoads.js';
import { renderProgramChainSummary } from './screens/programChainSummary.js';
import { renderDecisionRecord } from './screens/decisionRecord.js';
import { renderAskQuestion } from './screens/askQuestion.js';
import { renderGroundTruthChecks } from './screens/groundTruthChecks.js';

const SCREEN_RENDERERS = {
  'review-queue': renderReviewQueue,
  'supplier-profile': renderSupplierProfile,
  'tier-view': renderTierView,
  'document-reader': renderDocumentReader,
  'match-review': renderMatchReview,
  'sources-loads': renderSourcesLoads,
  'program-chain-summary': renderProgramChainSummary,
  'decision-record': renderDecisionRecord,
  'ask-question': renderAskQuestion,
  'ground-truth': renderGroundTruthChecks,
};

const store = new WorkbenchStore();
const root = document.getElementById('app');

function renderApp() {
  if (!root) return;
  const renderer = SCREEN_RENDERERS[store.state.screen] || renderReviewQueue;
  const screenNode = renderer(store);
  const shellNode = renderShell(store, screenNode);
  const modalNode = renderDecisionModal(store);

  clear(root);
  root.appendChild(shellNode);
  if (modalNode) {
    root.appendChild(modalNode);
  }
}

store.subscribe(renderApp);
renderApp();

// Global keyboard shortcuts matching Stitch UX conventions (disabled when typing in inputs)
document.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) || '';
  const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

  if (e.key === 'Escape') {
    if (store.state.modal) {
      store.closeModal();
      return;
    }
    if (store.state.docScreenModalOpen) {
      store.state.docScreenModalOpen = false;
      store.notify();
    }
    return;
  }

  if (isTyping || store.state.modal) return;

  if (store.state.screen === 'review-queue') {
    const cases = store.state.cases;
    const idx = cases.findIndex((c) => c.id === store.state.selectedCaseId);
    if (e.key.toLowerCase() === 'j' && cases.length > 0) {
      store.state.selectedCaseId = cases[(idx + 1) % cases.length].id;
      store.notify();
    } else if (e.key.toLowerCase() === 'k' && cases.length > 0) {
      store.state.selectedCaseId = cases[(idx - 1 + cases.length) % cases.length].id;
      store.notify();
    }
  } else if (store.state.screen === 'document-reader' && store.state.docMode === 'queue') {
    const pkg = store.state.packages.find((p) => p.id === store.state.selectedPackageId) || store.state.packages[0];
    const exts = pkg.extractions;
    const idx = exts.findIndex((x) => x.id === store.state.selectedExtractionId);
    const active = exts[idx] || exts[0];
    if (e.key.toLowerCase() === 'j' && exts.length > 0) {
      store.state.selectedExtractionId = exts[(idx + 1) % exts.length].id;
      store.notify();
    } else if (e.key.toLowerCase() === 'k' && exts.length > 0) {
      store.state.selectedExtractionId = exts[(idx - 1 + exts.length) % exts.length].id;
      store.notify();
    } else if (e.key.toLowerCase() === 'a' && active) {
      store.confirmExtraction(pkg.id, active.id, active.proposedValue, 'confirm');
    }
  }
});
