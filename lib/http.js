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

/**
 * Explains a storage failure to the (already authenticated) admin: the real
 * error plus which storage settings the server can see (names only).
 */
export function storageError(err) {
  const env = process.env;
  const seen = {
    BLOB_READ_WRITE_TOKEN: Boolean(env.BLOB_READ_WRITE_TOKEN),
    BLOB_STORE_ID: Boolean(env.BLOB_STORE_ID),
    VERCEL_OIDC_TOKEN: Boolean(env.VERCEL_OIDC_TOKEN),
  };
  let hint;
  if (!seen.BLOB_READ_WRITE_TOKEN && !seen.BLOB_STORE_ID) {
    hint = 'No Blob store is connected to this deployment. In Vercel: Storage → create a Blob store → Connect to this project (Production), then Redeploy.';
  } else if (/access|private/i.test(String(err?.message))) {
    hint = 'The Blob store seems to be private. Create a store with Public access and connect that one, then Redeploy.';
  } else {
    hint = 'A Blob store is connected but the request failed. Try Redeploy; if it persists, check the Blob store in the Vercel dashboard.';
  }
  return { error: `Storage error: ${hint}`, detail: String(err?.message || err).slice(0, 300), seen };
}
