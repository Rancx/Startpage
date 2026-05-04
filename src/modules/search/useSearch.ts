import { useState, useCallback, useEffect, useRef } from 'react';
import { useConfigStore } from '../../stores/configStore';
import { getRuntime } from '../../adapters/runtime';
import { KNOWN_SUGGEST_URLS } from '../../types/search';

const SUGGEST_DEBOUNCE = 280;
const MAX_HISTORY_SHOW = 8;

function extractSuggestions(data: unknown): string[] {
  if (Array.isArray(data) && Array.isArray(data[1])) {
    return data[1]
      .map((item: unknown) =>
        typeof item === 'string' ? item : Array.isArray(item) ? String(item[0] ?? '') : ''
      )
      .filter((s: string) => s.length > 0)
      .slice(0, 8);
  }
  return [];
}

function fetchJSONP(url: string, callbackParam: string, callbackName: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const cleanup = () => {
      delete (window as unknown as Record<string, unknown>)[callbackName];
      if (script.parentNode) script.parentNode.removeChild(script);
    };

    (window as unknown as Record<string, unknown>)[callbackName] = (data: unknown) => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('JSONP failed'));
    };

    script.src = `${url}&${callbackParam}=${callbackName}`;
    document.head.appendChild(script);
  });
}

async function fetchSuggestions(url: string): Promise<string[]> {
  // If URL contains {callback}, use JSONP (Google, Yahoo, Baidu)
  const cbMatch = /\{callback\}=?/.exec(url);
  if (cbMatch) {
    const callbackName = `_suggest_${Date.now()}`;
    // Remove {callback} placeholder from URL for JSONP mode
    const cleanUrl = url.replace(/\{callback\}=?/, '');
    const data = await fetchJSONP(cleanUrl, cbMatch[0].replace(/[{}]/g, '').replace('=', ''), callbackName);
    return extractSuggestions(data);
  }

  // No {callback} — use fetch (Bing, DuckDuckGo, Yandex)
  const resp = await fetch(url);
  if (!resp.ok) return [];
  const data = await resp.json();
  return extractSuggestions(data);
}

export function useSearch() {
  const engines = useConfigStore((s) => s.config.searchEngines);
  const activeId = useConfigStore((s) => s.config.activeEngineId);
  const history = useConfigStore((s) => s.config.app.searchHistory ?? []);
  const addSearchHistory = useConfigStore((s) => s.addSearchHistory);
  const clearSearchHistory = useConfigStore((s) => s.clearSearchHistory);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const abortRef = useRef<AbortController>();

  const activeEngine = engines.find((e) => e.id === activeId) || engines[0];

  const suggestUrl = activeEngine?.suggestUrl || KNOWN_SUGGEST_URLS['google.com'];

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      // Cancel previous in-flight request
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const url = suggestUrl.replace('{query}', encodeURIComponent(query.trim()));
        const result = await fetchSuggestions(url);
        if (!controller.signal.aborted) {
          setSuggestions(result);
        }
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
        }
      }
    }, SUGGEST_DEBOUNCE);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, suggestUrl]);

  const search = useCallback(
    (q?: string) => {
      const term = (q || query).trim();
      if (!term || !activeEngine) return;

      addSearchHistory(term);
      setShowDropdown(false);

      const url = activeEngine.templateUrl.replace('{query}', encodeURIComponent(term));
      const runtime = getRuntime();
      if (runtime === 'extension' && chrome.tabs?.update) {
        chrome.tabs.update({ url });
      } else if (runtime === 'extension' && chrome.tabs?.create) {
        chrome.tabs.create({ url });
      } else {
        window.location.href = url;
      }
    },
    [query, activeEngine, addSearchHistory]
  );

  const setActiveEngine = useCallback(
    (id: string) => {
      useConfigStore.getState().updateConfig({ activeEngineId: id });
    },
    []
  );

  const recentSearches = history.slice(0, MAX_HISTORY_SHOW);

  return {
    query,
    setQuery,
    search,
    activeEngine,
    engines,
    setActiveEngine,
    suggestions,
    recentSearches,
    showDropdown,
    setShowDropdown,
    clearSearchHistory,
  };
}
