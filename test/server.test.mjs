import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createAppServer } from '../server.mjs';
import {
  INITIAL_CASES,
  SUPPLIERS,
  TIER_CHAINS,
  TRACEABILITY_PACKAGES,
  INITIAL_MATCHES,
} from '../public/js/data.js';

function rawHttpRequest(port, method, reqPath) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: reqPath,
        method,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

test('hardened server security headers, strict method allow-list, and traversal blocks', async (t) => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  t.after(() => new Promise((resolve) => server.close(resolve)));

  // 1. Root serves index.html with strict CSP & security headers
  const rootRes = await rawHttpRequest(port, 'GET', '/');
  assert.equal(rootRes.status, 200);
  assert.match(rootRes.headers['content-type'], /^text\/html/);
  const csp = rootRes.headers['content-security-policy'];
  assert.ok(csp, 'CSP header must be present');
  assert.ok(!csp.includes('unsafe-inline'), 'CSP must not allow unsafe-inline');
  assert.ok(!csp.includes('unsafe-eval'), 'CSP must not allow unsafe-eval');
  assert.equal(rootRes.headers['x-frame-options'], 'DENY');
  assert.equal(rootRes.headers['x-content-type-options'], 'nosniff');
  assert.equal(rootRes.headers['permissions-policy'], 'camera=(), microphone=(), geolocation=()');
  assert.equal(rootRes.headers['cache-control'], 'no-store');
  assert.equal(rootRes.headers['access-control-allow-origin'], undefined);

  // 2. Method allow-list rejects POST, PUT, DELETE, TRACE
  for (const method of ['POST', 'PUT', 'DELETE', 'TRACE']) {
    const res = await rawHttpRequest(port, method, '/');
    assert.equal(res.status, 405, `${method} must be rejected with 405`);
    assert.equal(res.headers.allow, 'GET, HEAD');
  }

  // 3. Traversal probes return 403/400 and never leak source files
  for (const probe of ['/../package.json', '/%2e%2e/server.mjs', '/js/../../package.json', '/%00index.html']) {
    const res = await rawHttpRequest(port, 'GET', probe);
    assert.ok(res.status === 403 || res.status === 400, `Probe ${probe} returned ${res.status}`);
    assert.ok(!res.body.includes('createAppServer'));
    assert.ok(!res.body.includes('"name"'));
  }

  // 4. SPA fallback serves index.html for extensionless route
  const spaRes = await rawHttpRequest(port, 'GET', '/tier-view');
  assert.equal(spaRes.status, 200);
  assert.match(spaRes.headers['content-type'], /^text\/html/);
});

test('synthetic Defense dataset cross-references resolve and follow careful-words guardrail', async () => {
  const pkgIds = new Set(TRACEABILITY_PACKAGES.map((p) => p.id));
  for (const c of INITIAL_CASES) {
    assert.ok(SUPPLIERS[c.subjectId], `Missing supplier ${c.subjectId} for ${c.id}`);
    assert.ok(TIER_CHAINS[c.chainId], `Missing tier chain ${c.chainId} for ${c.id}`);
    assert.ok(pkgIds.has(c.packageId), `Missing package ${c.packageId} for ${c.id}`);
  }
  assert.equal(INITIAL_MATCHES.length, 5);

  const publicFiles = [
    'public/index.html',
    'public/js/data.js',
    'public/js/store.js',
    'public/js/components/shell.js',
    'public/js/components/decisionModal.js',
    'public/js/screens/reviewQueue.js',
    'public/js/screens/supplierProfile.js',
    'public/js/screens/tierView.js',
    'public/js/screens/documentReader.js',
    'public/js/screens/matchReview.js',
    'public/js/screens/sourcesLoads.js',
    'public/js/screens/programChainSummary.js',
    'public/js/screens/decisionRecord.js',
    'public/js/screens/askQuestion.js',
    'public/js/screens/groundTruthChecks.js',
  ];

  const bannedWords = /\b(violation|violations|banned supplier|blacklist|blacklisted)\b/i;
  for (const rel of publicFiles) {
    const text = await fs.readFile(path.resolve(rel), 'utf8');
    assert.equal(bannedWords.test(text), false, `Careful-words guardrail failed in ${rel}`);
  }
});
