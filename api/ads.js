// Public feed read by the app. Served at /ads.json (see vercel.json rewrite).
import { DEFAULT_ADS } from '../lib/default-ads.js';
import { sendJson } from '../lib/http.js';
import { readAds } from '../lib/store.js';

export default async function handler(req, res) {
  let ads = DEFAULT_ADS;
  try {
    ads = (await readAds()) ?? DEFAULT_ADS;
  } catch (err) {
    console.error('readAds failed, serving defaults', err);
  }
  sendJson(res, 200, ads, {
    'Access-Control-Allow-Origin': '*',
    // Browsers re-check every 60s; Vercel's CDN serves a cached copy for 30s.
    'Cache-Control': 'public, max-age=60, s-maxage=30, stale-while-revalidate=300',
  });
}
