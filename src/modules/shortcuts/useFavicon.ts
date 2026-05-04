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

function buildSources(hostname: string): string[] {
  return [
    `https://icons.duckduckgo.com/ip3/${hostname}.ico`,
    `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`,
    `https://favicon.edge.microsoft.com/favicon?domain=${hostname}&sz=64`,
    `https://${hostname}/favicon.ico`,
  ];
}

async function fetchFromSources(hostname: string): Promise<string> {
  const sources = buildSources(hostname);

  // Phase 1: try all sources with crossOrigin for base64 persistence
  const corsResults = await Promise.allSettled(
    sources.map((src) => tryLoadImage(src, 'anonymous'))
  );

  for (const result of corsResults) {
    if (result.status === 'fulfilled') {
      const base64 = await imageToBase64(result.value);
      if (base64) {
        writeCache(hostname, base64);
        return base64;
      }
    }
  }

  // Phase 2: crossOrigin failed or canvas was tainted — try without, cache URL
  const results = await Promise.allSettled(
    sources.map((src) => tryLoadImage(src))
  );

  for (const result of results) {
    if (result.status === 'fulfilled') {
      const src = (result.value as HTMLImageElement).src;
      writeCache(hostname, src);
      return src;
    }
  }

  return '';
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

        // 3. Multi-source race + cache for offline persistence
        const result = await fetchFromSources(hostname);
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
