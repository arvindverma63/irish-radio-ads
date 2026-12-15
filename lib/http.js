import { createHash, timingSafeEqual } from 'node:crypto';

export function sendJson(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

/** Reads the raw request body, refusing anything over maxBytes. */
export async function readBody(req, maxBytes) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) {
      const err = new Error('Body too large');
      err.status = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export function queryOf(req) {
  return new URL(req.url, 'http://localhost').searchParams;
}

const sha = (s) => createHash('sha256').update(String(s)).digest();

/**
 * Checks "Authorization: Bearer <ADMIN_PASSWORD>". Sends the error response
 * and returns false when the request isn't allowed.
 */
export function requireAdmin(req, res) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    sendJson(res, 503, { error: 'ADMIN_PASSWORD is not set on the server.' });
    return false;
  }
  const header = req.headers['authorization'] || '';
  const given = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!given || !timingSafeEqual(sha(given), sha(expected))) {
    sendJson(res, 401, { error: 'Wrong password.' });
    return false;
  }
  return true;
}
