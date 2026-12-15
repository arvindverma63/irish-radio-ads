# Irish Radio — ad feed (Vercel)

Static site that serves the ad shown in the app's two ad slots.

## Change the ad
Edit `public/ads.json`, then redeploy (`vercel --prod`, or push to the
connected GitHub repo). The app refreshes every 5 minutes.

```json
[
  {
    "id": 2,
    "title": "Murphy's Pub — Live music Friday",
    "imageUrl": "banners/murphys.png",
    "linkUrl": "https://murphyspub.ie",
    "isActive": true
  }
]
```

- `id`, `title`, `imageUrl`, `linkUrl` are required. Use a **new id** for a new ad.
- The first ad with `isActive` not `false` is shown. No active ads = placeholder.
- Image: wide, ~1200×300 (shown full-width, 90px tall top / 130px bottom, cropped to fill).
- `imageUrl` can be relative to ads.json (`banners/x.png` → `public/banners/x.png`) or any full https URL.

## Deploy
```
npm i -g vercel
vercel login
vercel --prod
```
