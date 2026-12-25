/**
 * Infinite — Free Cloudflare Worker Proxy for Telegram Bot API
 *
 * Keeps your TELEGRAM_BOT_TOKEN strictly inside Cloudflare Secrets so it
 * NEVER gets exposed in the browser or localStorage.
 *
 * Free tier: 100,000 requests/day, no credit card required.
 * Secrets required in Cloudflare Dashboard -> Worker -> Settings -> Variables:
 *   - TELEGRAM_BOT_TOKEN  (from @BotFather)
 *   - ALLOWED_ORIGIN      (e.g. https://aputhegreat.github.io)
 */

const CHAT_RE = /^(-?\d{5,20}|@[A-Za-z0-9_]{5,32})$/;
const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // Telegram Bot API 50MB limit

function corsHeaders(origin, allowed) {
  const allow = (allowed && origin === allowed) ? origin : (allowed || '*');
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}

function jsonRes(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGIN || '').trim();
    const cors = corsHeaders(origin, allowed);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    if (allowed && origin && origin !== allowed) {
      return jsonRes({ ok: false, description: 'Origin not allowed' }, 403, cors);
    }

    if (!env.TELEGRAM_BOT_TOKEN) {
      return jsonRes({ ok: false, description: 'TELEGRAM_BOT_TOKEN secret not set' }, 500, cors);
    }

    const base = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;

    if (url.pathname === '/health' && request.method === 'GET') {
      return jsonRes({ ok: true, service: 'infinite-tg-proxy' }, 200, cors);
    }

    if (url.pathname === '/getMe' && request.method === 'GET') {
      const res = await fetch(`${base}/getMe`);
      const data = await res.json();
      return jsonRes(data, res.status, cors);
    }

    if (url.pathname === '/sendDocument' && request.method === 'POST') {
      const len = Number(request.headers.get('Content-Length') || 0);
      if (len > MAX_UPLOAD_BYTES) {
        return jsonRes({ ok: false, description: 'File exceeds 50MB Bot API limit' }, 413, cors);
      }
      const fd = await request.formData();
      const chatId = String(fd.get('chat_id') || '').trim();
      if (!CHAT_RE.test(chatId)) {
        return jsonRes({ ok: false, description: 'Invalid chat_id' }, 400, cors);
      }
      const res = await fetch(`${base}/sendDocument`, { method: 'POST', body: fd });
      const data = await res.json();
      return jsonRes(data, res.status, cors);
    }

    return jsonRes({ ok: false, description: 'Route not found' }, 404, cors);
  }
};
