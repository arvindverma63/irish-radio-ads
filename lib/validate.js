const isHttpUrl = (s) => {
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
};

/** Returns { ads } with cleaned ads, or { error }. */
export function validateAds(input) {
  if (!Array.isArray(input)) return { error: 'ads must be a list.' };
  if (input.length > 50) return { error: 'At most 50 ads.' };
  const ids = new Set();
  const ads = [];
  for (const [i, a] of input.entries()) {
    const n = `Ad ${i + 1}`;
    if (!a || typeof a !== 'object') return { error: `${n} is not an object.` };
    if (!Number.isInteger(a.id) || a.id < 1) return { error: `${n}: id must be a positive whole number.` };
    if (ids.has(a.id)) return { error: `${n}: id ${a.id} is used twice.` };
    ids.add(a.id);
    const title = typeof a.title === 'string' ? a.title.trim() : '';
    if (!title || title.length > 120) return { error: `${n}: title is required (max 120 characters).` };
    const imageUrl = typeof a.imageUrl === 'string' ? a.imageUrl.trim() : '';
    const imageOk = isHttpUrl(imageUrl) || /^(banners|\/local-blob)\/[\w.\-\/]+$/.test(imageUrl);
    if (!imageOk) return { error: `${n}: upload an image or enter an image URL.` };
    const linkUrl = typeof a.linkUrl === 'string' ? a.linkUrl.trim() : '';
    if (!isHttpUrl(linkUrl)) return { error: `${n}: link must start with https://` };
    ads.push({ id: a.id, title, imageUrl, linkUrl, isActive: a.isActive !== false });
  }
  return { ads };
}
