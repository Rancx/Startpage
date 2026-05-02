import { useState, useCallback } from 'react';
import { useConfigStore } from '../../stores/configStore';
import { getRuntime } from '../../adapters/runtime';

export function useSearch() {
  const engines = useConfigStore((s) => s.config.searchEngines);
  const activeId = useConfigStore((s) => s.config.activeEngineId);
  const [query, setQuery] = useState('');

  const activeEngine = engines.find((e) => e.id === activeId) || engines[0];

  const search = useCallback(
    (q?: string) => {
      const term = (q || query).trim();
      if (!term || !activeEngine) return;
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
    [query, activeEngine]
  );

  const setActiveEngine = useCallback(
    (id: string) => {
      useConfigStore.getState().updateConfig({ activeEngineId: id });
    },
    []
  );

  return { query, setQuery, search, activeEngine, engines, setActiveEngine };
}
