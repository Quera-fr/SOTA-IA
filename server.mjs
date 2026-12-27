import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.xml']);

const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

/**
 * Liste blanche stricte des fournisseurs autorisés pour /api/test-model (protection SSRF).
 * Les clés par défaut peuvent être définies sur Heroku via `heroku config:set <ENV_VAR>=...`
 */
const PROVIDER_CONFIGS = {
  openrouter: {
    url: 'https://openrouter.ai/api/v1/chat/completions',
    envVar: 'OPENROUTER_API_KEY',
    kind: 'openai',
    extraHeaders: {
      'HTTP-Referer': 'https://sota-ia.quera.fr/',
      'X-Title': 'Index IA',
    },
  },
  huggingface: {
    url: 'https://router.huggingface.co/v1/chat/completions',
    envVar: 'HF_TOKEN',
    kind: 'openai',
  },
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    envVar: 'OPENAI_API_KEY',
    kind: 'openai',
  },
  anthropic: {
    url: 'https://api.anthropic.com/v1/messages',
    envVar: 'ANTHROPIC_API_KEY',
    kind: 'anthropic',
  },
  google: {
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    envVar: 'GEMINI_API_KEY',
    kind: 'openai',
  },
  mistral: {
    url: 'https://api.mistral.ai/v1/chat/completions',
    envVar: 'MISTRAL_API_KEY',
    kind: 'openai',
  },
  deepseek: {
    url: 'https://api.deepseek.com/chat/completions',
    envVar: 'DEEPSEEK_API_KEY',
    kind: 'openai',
  },
  xai: {
    url: 'https://api.x.ai/v1/chat/completions',
    envVar: 'XAI_API_KEY',
    kind: 'openai',
  },
  perplexity: {
    url: 'https://api.perplexity.ai/chat/completions',
    envVar: 'PERPLEXITY_API_KEY',
    kind: 'openai',
  },
  cohere: {
    url: 'https://api.cohere.com/compatibility/v1/chat/completions',
    envVar: 'COHERE_API_KEY',
    kind: 'openai',
  },
  qwen: {
    url: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    envVar: 'DASHSCOPE_API_KEY',
    kind: 'openai',
  },
  moonshot: {
    url: 'https://api.moonshot.ai/v1/chat/completions',
    envVar: 'MOONSHOT_API_KEY',
    kind: 'openai',
  },
  zhipu: {
    url: 'https://api.z.ai/api/paas/v4/chat/completions',
    envVar: 'ZAI_API_KEY',
    kind: 'openai',
  },
  nvidia: {
    url: 'https://integrate.api.nvidia.com/v1/chat/completions',
    envVar: 'NVIDIA_API_KEY',
    kind: 'openai',
  },
};

// Rate limit en mémoire uniquement quand une clé par défaut serveur (Heroku) est utilisée
const SERVER_KEY_RATE_WINDOW_MS = 10 * 60 * 1000;
const SERVER_KEY_RATE_MAX = 20;
const serverKeyHits = new Map();

function checkServerKeyRateLimit(clientIp) {
  const now = Date.now();
  const cutoff = now - SERVER_KEY_RATE_WINDOW_MS;
  const recent = (serverKeyHits.get(clientIp) || []).filter((ts) => ts > cutoff);
  if (recent.length >= SERVER_KEY_RATE_MAX) {
    serverKeyHits.set(clientIp, recent);
    return false;
  }
  recent.push(now);
  serverKeyHits.set(clientIp, recent);

  // Nettoyage périodique si la carte grossit
  if (serverKeyHits.size > 1000) {
    for (const [ip, list] of serverKeyHits.entries()) {
      const kept = list.filter((ts) => ts > cutoff);
      if (kept.length === 0) serverKeyHits.delete(ip);
      else serverKeyHits.set(ip, kept);
    }
  }
  return true;
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 32 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf-8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function handleGetProviders(res) {
  const providers = {};
  for (const [id, cfg] of Object.entries(PROVIDER_CONFIGS)) {
    providers[id] = Boolean(process.env[cfg.envVar] && process.env[cfg.envVar].trim());
  }
  sendJson(res, 200, { providers });
}

async function handleTestModel(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const code = err?.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
    sendJson(res, code, {
      ok: false,
      error: code === 413 ? 'Requête trop volumineuse (max 32 Ko).' : 'Corps JSON invalide.',
    });
    return;
  }

  const providerId = typeof body.provider === 'string' ? body.provider.trim() : '';
  const modelId = typeof body.modelId === 'string' ? body.modelId.trim() : '';
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  const userApiKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';

  const cfg = PROVIDER_CONFIGS[providerId];
  if (!cfg) {
    sendJson(res, 400, { ok: false, error: 'Fournisseur non pris en charge.' });
    return;
  }
  if (!modelId || modelId.length > 200) {
    sendJson(res, 400, { ok: false, error: 'Identifiant de modèle invalide.' });
    return;
  }
  if (!prompt || prompt.length > 8000) {
    sendJson(res, 400, { ok: false, error: 'Veuillez saisir un prompt (1 à 8 000 caractères).' });
    return;
  }

  const serverKey = (process.env[cfg.envVar] || '').trim();
  const usingServerKey = !userApiKey && Boolean(serverKey);
  const effectiveKey = userApiKey || serverKey;

  if (!effectiveKey) {
    sendJson(res, 401, {
      ok: false,
      missingKey: true,
      error: `Aucune clé fournie et aucune variable ${cfg.envVar} configurée sur le serveur.`,
    });
    return;
  }

  if (usingServerKey && !checkServerKeyRateLimit(getClientIp(req))) {
    sendJson(res, 429, {
      ok: false,
      error:
        'Limite temporaire atteinte pour la clé serveur (20 tests / 10 min). Renseignez votre propre clé API (BYOK) pour continuer sans limite.',
    });
    return;
  }

  const requestedMaxTokens = Number(body.maxTokens) || 512;
  const maxTokens = usingServerKey
    ? Math.min(Math.max(64, requestedMaxTokens), 512)
    : Math.min(Math.max(64, requestedMaxTokens), 2048);

  const headers = {
    'Content-Type': 'application/json',
    ...(cfg.extraHeaders || {}),
  };

  let payload;
  if (cfg.kind === 'anthropic') {
    headers['x-api-key'] = effectiveKey;
    headers['anthropic-version'] = '2023-06-01';
    payload = {
      model: modelId,
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }],
    };
  } else {
    headers.Authorization = `Bearer ${effectiveKey}`;
    payload = {
      model: modelId,
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }],
    };
  }

  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);

  try {
    const upstream = await fetch(cfg.url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const latencyMs = Date.now() - startedAt;
    const rawText = await upstream.text();
    let data = null;
    try {
      data = JSON.parse(rawText);
    } catch {
      // non-JSON response
    }

    if (!upstream.ok) {
      const apiMsg =
        data?.error?.message ||
        (typeof data?.error === 'string' ? data.error : null) ||
        data?.message ||
        rawText.slice(0, 300) ||
        `Erreur HTTP ${upstream.status}`;
      sendJson(res, upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502, {
        ok: false,
        status: upstream.status,
        error: apiMsg,
        latencyMs,
        authMode: usingServerKey ? 'server' : 'byok',
      });
      return;
    }

    let content = '';
    let reasoning = '';
    if (cfg.kind === 'anthropic') {
      const blocks = Array.isArray(data?.content) ? data.content : [];
      content = blocks
        .filter((b) => b.type === 'text' && typeof b.text === 'string')
        .map((b) => b.text)
        .join('\n\n');
    } else {
      const msg = data?.choices?.[0]?.message;
      if (typeof msg?.content === 'string') {
        content = msg.content;
      } else if (Array.isArray(msg?.content)) {
        content = msg.content
          .map((p) => (typeof p?.text === 'string' ? p.text : ''))
          .filter(Boolean)
          .join('\n');
      }
      if (typeof msg?.reasoning_content === 'string') {
        reasoning = msg.reasoning_content;
      }
    }

    const usage = data?.usage
      ? {
          inputTokens: data.usage.prompt_tokens ?? data.usage.input_tokens ?? null,
          outputTokens: data.usage.completion_tokens ?? data.usage.output_tokens ?? null,
        }
      : null;

    sendJson(res, 200, {
      ok: true,
      content: content || '(Réponse vide)',
      reasoning: reasoning || undefined,
      model: data?.model || modelId,
      usage,
      latencyMs,
      authMode: usingServerKey ? 'server' : 'byok',
    });
  } catch (err) {
    clearTimeout(timeout);
    const latencyMs = Date.now() - startedAt;
    const isAbort = err?.name === 'AbortError';
    sendJson(res, isAbort ? 504 : 502, {
      ok: false,
      error: isAbort
        ? 'Délai dépassé (35 s) : le modèle ou le fournisseur n’a pas répondu à temps.'
        : `Erreur réseau vers le fournisseur : ${err?.message || 'inconnue'}`,
      latencyMs,
      authMode: usingServerKey ? 'server' : 'byok',
    });
  }
}

function sendFile(req, res, filePath, isIndexFallback = false) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const shouldGzip = COMPRESSIBLE.has(ext) && acceptEncoding.includes('gzip');

  const isHashedAsset = filePath.includes(`${path.sep}assets${path.sep}`);
  const cacheControl =
    isHashedAsset && !isIndexFallback
      ? 'public, max-age=31536000, immutable'
      : 'no-cache, must-revalidate';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const headers = {
      ...SECURITY_HEADERS,
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
    };

    if (shouldGzip) {
      zlib.gzip(data, (zipErr, compressed) => {
        if (zipErr) {
          res.writeHead(200, headers);
          res.end(req.method === 'HEAD' ? undefined : data);
          return;
        }
        res.writeHead(200, {
          ...headers,
          'Content-Encoding': 'gzip',
          Vary: 'Accept-Encoding',
        });
        res.end(req.method === 'HEAD' ? undefined : compressed);
      });
      return;
    }

    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

const server = http.createServer((req, res) => {
  // Redirection HTTP -> HTTPS en production (Heroku routeur)
  const forwardedProto = req.headers['x-forwarded-proto'];
  const host = req.headers.host;
  if (forwardedProto === 'http' && host) {
    res.writeHead(301, {
      ...SECURITY_HEADERS,
      Location: `https://${host}${req.url || '/'}`,
    });
    res.end();
    return;
  }

  let pathname = '/';
  try {
    pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  // Endpoints API sécurisés
  if (pathname === '/api/providers' && req.method === 'GET') {
    handleGetProviders(res);
    return;
  }
  if (pathname === '/api/test-model' && req.method === 'POST') {
    void handleTestModel(req, res);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const candidate = path.resolve(DIST_DIR, relativePath);

  // Protection contre la traversée de répertoire
  if (candidate !== DIST_DIR && !candidate.startsWith(DIST_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(candidate, (err, stats) => {
    if (!err && stats.isFile()) {
      sendFile(req, res, candidate, false);
      return;
    }

    // Ne pas renvoyer index.html si un asset JS/CSS/image manque réellement
    if (pathname.startsWith('/assets/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Asset Not Found');
      return;
    }

    // Fallback SPA pour les routes History API (/lab/:id, /model/:id, /index, /compare, /agents, /glossaire)
    sendFile(req, res, INDEX_HTML, true);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Index IA server listening on http://0.0.0.0:${PORT}`);
});
