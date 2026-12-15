// GET  → current ad list (for the admin page)
// PUT  → replace the ad list   body: { "ads": [...] }
import { DEFAULT_ADS } from '../../lib/default-ads.js';
import { readBody, requireAdmin, sendJson, storageError } from '../../lib/http.js';
import { deleteImages, readAds, writeAds } from '../../lib/store.js';
import { validateAds } from '../../lib/validate.js';

const noStore = { 'Cache-Control': 'no-store' };

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  try {
    if (req.method === 'GET') {
      const stored = await readAds();
      return sendJson(res, 200, { ads: stored ?? DEFAULT_ADS, saved: stored != null }, noStore);
    }
    if (req.method === 'PUT') {
      let body;
      try {
        body = JSON.parse((await readBody(req, 200_000)).toString('utf8'));
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON.' }, noStore);
      }
      const { ads, error } = validateAds(body?.ads);
      if (error) return sendJson(res, 400, { error }, noStore);

      const before = (await readAds()) ?? [];
      await writeAds(ads);
      // Remove uploaded banners no ad uses any more.
      const inUse = new Set(ads.map((a) => a.imageUrl));
      await deleteImages(before.map((a) => a.imageUrl).filter((u) => !inUse.has(u)));
      return sendJson(res, 200, { ads, saved: true }, noStore);
    }
    res.setHeader('Allow', 'GET, PUT');
    return sendJson(res, 405, { error: 'Method not allowed.' }, noStore);
  } catch (err) {
    if (err.status) return sendJson(res, err.status, { error: err.message }, noStore);
    console.error(err);
    return sendJson(res, 500, storageError(err), noStore);
  }
}
