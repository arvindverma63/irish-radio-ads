# irishradio.org — ad feed + upload admin (Vercel)

Serves the ad shown in the app's two ad slots, with a password-protected
admin page to upload banners and switch ads — no app update needed.

| URL | What |
|---|---|
| `/ads.json` | Feed the app reads (every 5 min) |
| `/admin/` | Admin page: upload banner, title, link, turn on/off, reorder, delete |

The app shows the **first ad that is ON**. Changes reach phones within ~5 minutes.

## One-time setup on Vercel
1. **Create a Blob store:** Vercel dashboard → this project → **Storage** →
   **Create** → **Blob** → access **Public** → connect it to the project
   (all environments). This adds `BLOB_READ_WRITE_TOKEN` automatically.
2. **Set the admin password:** project → **Settings** → **Environment Variables** →
   add `ADMIN_PASSWORD` (a long, unique password) for Production.
3. **Redeploy** (Deployments → ⋯ → Redeploy, or push a commit).
4. Open `https://irish-radio-ads.vercel.app/admin/` and log in.

Until the first ad is saved in the admin, `/ads.json` serves the default ad in
`lib/default-ads.js`.

## Banner tips
- Wide images, about **1200 × 300**, PNG/JPG/WebP/GIF, max 4 MB.
- The top banner is 90 px tall and the bottom card 130 px, both full width and
  cropped to fill — keep text near the middle. The admin shows a preview.
- Replacing an ad's image gives it a new id, so the app counts it as a new ad.
- Deleting an ad (or replacing its image) also deletes its uploaded banner.

## How it works
- `api/ads.js` — public feed, rewritten from `/ads.json` (see `vercel.json`).
- `api/admin/ads.js` — GET/PUT the ad list (needs `Authorization: Bearer <ADMIN_PASSWORD>`).
- `api/admin/upload.js` — POST raw image bytes → Vercel Blob URL.
- `lib/store.js` — Vercel Blob storage (`ads/ads.json` + `banners/*`).

## Local testing
```
npm install
npm run dev          # http://localhost:3000/admin/  password: test
```
Uses `./.local-store` instead of Vercel Blob. Set `ADMIN_PASSWORD` to change the password.
