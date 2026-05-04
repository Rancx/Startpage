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

  const activeEngine = engines.find((e) => e.id === activeId) || engines[0];

  const suggestUrl = activeEngine?.suggestUrl || KNOWN_SUGGEST_URLS['google.com'];

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      const callbackName = `_suggest_${Date.now()}`;
      const script = document.createElement('script');

      const cleanup = () => {
        delete (window as unknown as Record<string, unknown>)[callbackName];
        if (script.parentNode) script.parentNode.removeChild(script);
      };

      (window as unknown as Record<string, unknown>)[callbackName] = (data: unknown) => {
        cleanup();
        const result = extractSuggestions(data);
        setSuggestions(result);
      };

      script.src = suggestUrl
        .replace('{query}', encodeURIComponent(query.trim()))
        + (suggestUrl.includes('?') ? '&' : '?')
        + `jsonp=${callbackName}`;
      script.onerror = () => {
        cleanup();
        setSuggestions([]);
      };

      document.head.appendChild(script);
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
