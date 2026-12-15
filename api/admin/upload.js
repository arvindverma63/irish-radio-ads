// POST /api/admin/upload?filename=banner.png   body: raw image bytes
import { queryOf, readBody, requireAdmin, sendJson } from '../../lib/http.js';
import { uploadImage } from '../../lib/store.js';

const TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const MAX = 4 * 1024 * 1024; // Vercel functions accept bodies up to 4.5 MB

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  const type = String(req.headers['content-type'] || '').split(';')[0].trim();
  if (!TYPES.has(type)) return sendJson(res, 415, { error: 'Use a PNG, JPG, WebP or GIF image.' });
  try {
    const data = await readBody(req, MAX);
    if (!data.length) return sendJson(res, 400, { error: 'Empty file.' });
    const url = await uploadImage(queryOf(req).get('filename') || 'banner', data, type);
    return sendJson(res, 200, { url });
  } catch (err) {
    if (err.status === 413) return sendJson(res, 413, { error: 'Image is larger than 4 MB.' });
    console.error(err);
    return sendJson(res, 500, { error: 'Upload failed. Is the Blob store connected?' });
  }
}
