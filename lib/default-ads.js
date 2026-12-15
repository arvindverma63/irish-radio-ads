// Shown until the first ad is saved from /admin (or if storage is unavailable).
// Relative imageUrl is resolved by the app against the /ads.json URL.
export const DEFAULT_ADS = [
  {
    id: 1,
    title: 'Advertise on Irish Radio',
    imageUrl: 'banners/advertise-with-us.png',
    linkUrl: 'https://www.irishradio.org',
    isActive: true,
  },
];
