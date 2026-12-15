// Local stand-in for Vercel: serves public/, routes /api/* to the handlers and
// keeps ads + uploads in ./.local-store instead of Vercel Blob.
//   ADMIN_PASSWORD=test npm run dev     → http://localhost:3000/admin/
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.env.LOCAL_STORE_DIR ||= path.join(root, '.local-store');
process.env.ADMIN_PASSWORD ||= 'test';
const port = Number(process.env.PORT || 3000);

const routes = {
  '/ads.json': 'api/ads.js', // vercel.json rewrite
  '/api/ads': 'api/ads.js',
  '/api/admin/ads': 'api/admin/ads.js',
  '/api/admin/upload': 'api/admin/upload.js',
};
const types = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.js': 'text/javascript' };

async function serveFile(res, file) {
  try {
    const data = await readFile(file);
    res.setHeader('Content-Type', types[path.extname(file).toLowerCase()] || 'application/octet-stream');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end('Not found');
  }
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  try {
    if (routes[pathname]) {
      const mod = await import(pathToFileURL(path.join(root, routes[pathname])).href);
      return await mod.default(req, res);
    }
    if (pathname.startsWith('/local-blob/')) {
      return serveFile(res, path.join(process.env.LOCAL_STORE_DIR, path.normalize(pathname.slice(12)).replace(/^(\.\.[\\/])+/, '')));
    }
    let rel = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[\\/])+/, '');
    if (rel.endsWith(path.sep) || rel.endsWith('/')) rel += 'index.html';
    if (rel === '/admin' || rel === `${path.sep}admin`) rel += '/index.html';
    return serveFile(res, path.join(root, 'public', rel));
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    res.end('Server error');
  }
}).listen(port, () => console.log(`Ads dev server: http://localhost:${port}/admin/  (password: ${process.env.ADMIN_PASSWORD})`));
