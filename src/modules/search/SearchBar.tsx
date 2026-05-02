import React, { useCallback } from 'react';
import { useSearch } from './useSearch';
import { SearchEngineSwitch } from './SearchEngineSwitch';

export const SearchBar: React.FC = () => {
  const { query, setQuery, search, activeEngine, engines, setActiveEngine } = useSearch();

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') search();
    },
    [search]
  );

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <div
        className="flex items-center w-full px-4 rounded-xl"
        style={{
          backgroundColor: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <span className="text-lg mr-3 opacity-50">{activeEngine?.icon || '🔍'}</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入关键词搜索..."
          className="flex-1 bg-transparent border-none outline-none text-white text-base py-2.5 placeholder-white/25"
        />
        <button
          onClick={() => search()}
          className="ml-2 px-4 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white/60 text-sm transition-colors"
        >
          搜索
        </button>
      </div>
      <SearchEngineSwitch engines={engines} activeId={activeEngine?.id || ''} onSelect={setActiveEngine} />
    </div>
  );
};
