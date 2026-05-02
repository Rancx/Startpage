import { useState, useEffect } from 'react';

const FAVICON_CACHE: Record<string, string> = {};

export function useFavicon(url: string, customIcon?: string) {
  const [icon, setIcon] = useState(customIcon || '');

  useEffect(() => {
    if (customIcon) {
      setIcon(customIcon);
      return;
    }
    try {
      const u = new URL(url);
      const faviconUrl = `https://www.google.com/s2/favicons?domain=${u.hostname}&sz=64`;

      if (FAVICON_CACHE[u.hostname]) {
        setIcon(FAVICON_CACHE[u.hostname]);
        return;
      }

      const img = new Image();
      img.onload = () => {
        FAVICON_CACHE[u.hostname] = faviconUrl;
        setIcon(faviconUrl);
      };
      img.onerror = () => setIcon('');
      img.src = faviconUrl;
    } catch {
      setIcon('');
    }
  }, [url, customIcon]);

  return icon;
}
