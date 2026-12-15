// Storage for the ad list and uploaded banners.
// Production: Vercel Blob (needs BLOB_READ_WRITE_TOKEN, set automatically when
// a Blob store is connected to the project).
// Local testing: set LOCAL_STORE_DIR to use a folder instead.
import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { del, get, put } from '@vercel/blob';

const ADS_PATH = 'ads/ads.json';
const localDir = process.env.LOCAL_STORE_DIR;

export async function readAds() {
  if (localDir) {
    try {
      return JSON.parse(await readFile(path.join(localDir, ADS_PATH), 'utf8'));
    } catch (e) {
      if (e.code === 'ENOENT') return null;
      throw e;
    }
  }
  const result = await get(ADS_PATH, { access: 'public', useCache: false });
  if (!result || result.statusCode !== 200) return null;
  return JSON.parse(await new Response(result.stream).text());
}

export async function writeAds(ads) {
  const body = JSON.stringify(ads, null, 2);
  if (localDir) {
    await mkdir(path.join(localDir, 'ads'), { recursive: true });
    await writeFile(path.join(localDir, ADS_PATH), body);
    return;
  }
  await put(ADS_PATH, body, {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  });
}

/** Stores an image and returns its public URL. */
export async function uploadImage(filename, data, contentType) {
  const safe = filename.toLowerCase().replace(/[^a-z0-9.\-_]+/g, '-').slice(-80) || 'banner';
  const pathname = `banners/${Date.now()}-${safe}`;
  if (localDir) {
    await mkdir(path.join(localDir, 'banners'), { recursive: true });
    await writeFile(path.join(localDir, pathname), data);
    return `/local-blob/${pathname}`;
  }
  const blob = await put(pathname, data, {
    access: 'public',
    addRandomSuffix: true,
    contentType,
    cacheControlMaxAge: 60 * 60 * 24 * 365, // unique names, so cache for long
  });
  return blob.url;
}

/** Deletes images this store uploaded; ignores external or bundled images. */
export async function deleteImages(urls) {
  for (const url of urls) {
    try {
      if (localDir && url.startsWith('/local-blob/')) {
        await unlink(path.join(localDir, url.slice('/local-blob/'.length)));
      } else if (!localDir && /\.blob\.vercel-storage\.com\//.test(url)) {
        await del(url);
      }
    } catch {
      /* best effort */
    }
  }
}
