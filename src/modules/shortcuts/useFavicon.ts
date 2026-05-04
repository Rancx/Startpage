import { useState, useEffect } from 'react';

const STORAGE_KEY_PREFIX = 'startpage:favicon:';
const MEMO: Record<string, string> = {};

function readCache(hostname: string): string | null {
  if (MEMO[hostname]) return MEMO[hostname];
  try {
    const entry = localStorage.getItem(STORAGE_KEY_PREFIX + hostname);
    if (entry) {
      MEMO[hostname] = entry;
      return entry;
    }
  } catch { /* localStorage unavailable */ }
  return null;
}

function writeCache(hostname: string, value: string) {
  MEMO[hostname] = value;
  try { localStorage.setItem(STORAGE_KEY_PREFIX + hostname, value); } catch { /* quota exceeded */ }
}

function tryLoadImage(src: string, crossOrigin?: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = crossOrigin;
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('load failed'));
    img.src = src;
  });
}

async function imageToBase64(img: HTMLImageElement): Promise<string | null> {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 32;
    canvas.height = img.naturalHeight || 32;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

async function fetchAndCache(hostname: string): Promise<string> {
  // Strategy: try loading favicon.ico directly from the website.
  // First without crossOrigin (max compatibility), then with crossOrigin
  // to attempt canvas-based base64 conversion for offline persistence.

  // 1. Direct favicon.ico — no CORS required for <img> display
  const faviconUrl = `https://${hostname}/favicon.ico`;

  try {
    const img = await tryLoadImage(faviconUrl);
    // Try canvas conversion — will be tainted if server lacks CORS headers
    const base64 = await imageToBase64(img);
    if (base64) {
      writeCache(hostname, base64);
      return base64;
    }
    // Canvas tainted — store URL, browser HTTP cache handles subsequent loads
    writeCache(hostname, faviconUrl);
    return faviconUrl;
  } catch {
    // 2. Retry with crossOrigin to attempt base64 capture
    try {
      const img = await tryLoadImage(faviconUrl, 'anonymous');
      const base64 = await imageToBase64(img);
      if (base64) {
        writeCache(hostname, base64);
        return base64;
      }
      writeCache(hostname, faviconUrl);
      return faviconUrl;
    } catch {
      // All attempts failed
      return '';
    }
  }
}

export function useFavicon(url: string, customIcon?: string) {
  const [icon, setIcon] = useState(customIcon || '');

  useEffect(() => {
    // 1. Config already has a base64 or custom icon — use directly, zero network
    if (customIcon) {
      setIcon(customIcon);
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const u = new URL(url);
        const hostname = u.hostname;

        // 2. localStorage cache hit — zero network
        const cached = readCache(hostname);
        if (cached) {
          if (!cancelled) setIcon(cached);
          return;
        }

        // 3. Fetch + cache to localStorage for offline persistence
        const result = await fetchAndCache(hostname);
        if (!cancelled) setIcon(result);
      } catch {
        if (!cancelled) setIcon('');
      }
    };

    load();

    return () => { cancelled = true; };
  }, [url, customIcon]);

  return icon;
}
