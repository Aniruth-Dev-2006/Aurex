export const MOCK_IMAGES = [
  "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=500&q=80",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80"
];

const rawApi = (import.meta.env.VITE_API_URL || '').trim();
const inBrowser = typeof window !== 'undefined';
const isLocalhost = inBrowser && ['localhost', '127.0.0.1'].includes(window.location.hostname);

export const API_URL = isLocalhost
  ? (rawApi ? (/^https?:\/\//i.test(rawApi) ? rawApi : `https://${rawApi}`) : 'http://localhost:3000').replace(/\/$/, '')
  : '';
