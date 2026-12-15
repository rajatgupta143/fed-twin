# FedTwin SC, Defense Edition — Supply Chain Illumination Workbench

Interactive desktop workbench prototype for Defense supply chain illumination below the prime contractor, implementing all **7 pilot screens** and **3 production & trust screens** from PRD Section 9.6 on a zero-dependency, offline-capable Node.js server.

## Screens Included

### Pilot Screens
1. **Review queue** — Pattern 1–4 triage, statutory rule calendar tags (`Not legal advice`), and `Record decision` / `Challenge / Correct record` workflows.
2. **Supplier profile** — Ownership & chain trail (DR-10), licensed feed disagreement views, DR-4 resolved identities, and signs of control for counsel.
3. **Tier view** — Structured Tier Swimlanes + Table View toggle (DR-6) and an As-of-Date Trust Layer time-machine scrubber.
4. **Document reader** — 3-column scanned traceability workbench (DR-3) with Field/Lines/Page crops, multi-read comparison, and Section 14 hidden-text prompt screening.
5. **Match review** — Entity resolution side-by-side comparison, look-alike protection, and source claim anomaly quarantine.
6. **Sources & loads** — Rule calendar milestones, Sec. 1260H Federal Register list edition history (DR-1), IL5 source freshness, and DR-13 open tables schema.
7. **Program chain summary** — 5 Roles × 5 Tiers coverage matrix, 2027 readiness summary, and DR-14 "Mind the Sum" Security Reviewer export gate.

### Production & Trust Screens
8. **Decision record & replay** — Append-only `SHA-256` hash-chained ledger, simulated DB tamper check, audit time machine, and DR-16 Contracting Officer evidence file export.
9. **Ask a question** — Grounded Q&A with clickable source citations and explicit `"No evidence on file — not inferred"` boundaries.
10. **Ground-truth checks** — P0-9 Place, Threat, and Open-Web interface stubs (`0 External Calls`).

## Running Locally

All data in this prototype is synthetic (`Synthetic Demo`).

```bash
# Run syntax checks
npm run check

# Run server security and dataset guardrail tests
npm test

# Start the hardened local server (bound to 127.0.0.1:4175)
npm start
```

Then open `http://127.0.0.1:4175`.
