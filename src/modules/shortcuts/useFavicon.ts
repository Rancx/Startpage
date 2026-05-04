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
  try { localStorage.setItem(STORAGE_KEY_PREFIX + hostname, value); } catch { /* quota */ }
}

// Try loading favicon — no crossOrigin to avoid CORS console spam.
// We don't need canvas access; we just need to display the image.
function tryLoadImage(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(src);
    img.onerror = () => resolve('');
    // No crossOrigin — load as-is, no CORS check needed for display
    img.src = src;
  });
}

function buildSources(hostname: string): string[] {
  return [
    `https://icons.duckduckgo.com/ip3/${hostname}.ico`,
    `https://favicon.edge.microsoft.com/favicon?domain=${hostname}&sz=64`,
    `https://${hostname}/favicon.ico`,
  ];
}

export function useFavicon(url: string, customIcon?: string) {
  const [icon, setIcon] = useState(customIcon || '');

  useEffect(() => {
    if (customIcon) {
      setIcon(customIcon);
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const u = new URL(url);
        const hostname = u.hostname;

        // localStorage cache hit — zero network
        const cached = readCache(hostname);
        if (cached) {
          if (!cancelled) setIcon(cached);
          return;
        }

        // Try all sources sequentially — first success wins
        for (const src of buildSources(hostname)) {
          const result = await tryLoadImage(src);
          if (result && !cancelled) {
            writeCache(hostname, result);
            setIcon(result);
            return;
          }
        }

        if (!cancelled) setIcon('');
      } catch {
        if (!cancelled) setIcon('');
      }
    };

    load();
    return () => { cancelled = true; };
  }, [url, customIcon]);

  return icon;
}
