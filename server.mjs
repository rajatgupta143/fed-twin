import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_PUBLIC_DIR = path.resolve(__dirname, 'public');

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
});

const SECURITY_HEADERS = Object.freeze({
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
});

// TODO(security): Add DoD CAC/PIV OIDC authentication and HttpOnly __Host- session cookies before deploying to an IL5 server environment.
// TODO(security): Move synthetic client state behind an authenticated Backend-for-Frontend (BFF) with CSRF tokens and server-side RBAC checks.
// TODO(security): Add server-side magic-byte validation, size caps, and sandboxed malware/CDR scanning when real PDF traceability uploads are enabled.

function sendText(res, statusCode, body, extraHeaders = {}) {
  const payload = Buffer.from(body, 'utf8');
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': String(payload.length),
    ...extraHeaders,
  });
  res.end(payload);
}

function parsePort(rawPort) {
  if (!rawPort) return 4175;
  const num = Number(rawPort);
  if (!Number.isInteger(num) || num < 1024 || num > 65535) {
    throw new Error(`Invalid PORT "${rawPort}": must be an integer between 1024 and 65535`);
  }
  return num;
}

export function createAppServer(publicDir = DEFAULT_PUBLIC_DIR) {
  const resolvedRoot = path.resolve(publicDir);
  const rootPrefix = resolvedRoot + path.sep;
  const rateBuckets = new Map();
  const RATE_WINDOW_MS = 60_000;
  const RATE_LIMIT = 600;

  return http.createServer(async (req, res) => {
    const clientIp = req.socket.remoteAddress || '127.0.0.1';
    const now = Date.now();
    const bucket = rateBuckets.get(clientIp);
    if (!bucket || now - bucket.windowStart > RATE_WINDOW_MS) {
      rateBuckets.set(clientIp, { windowStart: now, count: 1 });
    } else {
      bucket.count += 1;
      if (bucket.count > RATE_LIMIT) {
        sendText(res, 429, 'Too Many Requests');
        return;
      }
    }

    const method = (req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      sendText(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
      return;
    }

    const rawUrl = req.url || '/';
    const rawPathname = rawUrl.split('?')[0].split('#')[0];

    let decodedPath;
    try {
      decodedPath = decodeURIComponent(rawPathname);
    } catch {
      sendText(res, 400, 'Bad Request');
      return;
    }

    if (decodedPath.includes('\0') || decodedPath.includes('\\')) {
      sendText(res, 400, 'Bad Request');
      return;
    }

    const segments = decodedPath.split('/').filter(Boolean);
    if (segments.some((s) => s === '..' || s === '.')) {
      sendText(res, 403, 'Forbidden');
      return;
    }

    const relPath = segments.length === 0 ? 'index.html' : segments.join('/');
    let targetPath = path.resolve(resolvedRoot, relPath);

    if (targetPath !== resolvedRoot && !targetPath.startsWith(rootPrefix)) {
      sendText(res, 403, 'Forbidden');
      return;
    }

    try {
      const stat = await fs.stat(targetPath);
      if (stat.isDirectory()) {
        targetPath = path.resolve(targetPath, 'index.html');
        if (!targetPath.startsWith(rootPrefix)) {
          sendText(res, 403, 'Forbidden');
          return;
        }
      }
    } catch {
      if (!path.extname(targetPath)) {
        targetPath = path.resolve(resolvedRoot, 'index.html');
      } else {
        sendText(res, 404, 'Not Found');
        return;
      }
    }

    const ext = path.extname(targetPath).toLowerCase();
    const contentType = MIME_TYPES[ext];
    if (!contentType) {
      sendText(res, 403, 'Forbidden');
      return;
    }

    try {
      const content = await fs.readFile(targetPath);
      res.writeHead(200, {
        ...SECURITY_HEADERS,
        'Content-Type': contentType,
        'Content-Length': String(content.length),
      });
      if (method === 'HEAD') {
        res.end();
      } else {
        res.end(content);
      }
    } catch {
      sendText(res, 404, 'Not Found');
    }
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  const port = parsePort(process.env.PORT);
  const server = createAppServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`FedTwin SC Defense listening at http://127.0.0.1:${port}`);
  });
}
