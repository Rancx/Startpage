import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearch } from './useSearch';
import { SearchEngineSwitch } from './SearchEngineSwitch';
import { Clock, Search, Trash2, X } from 'lucide-react';
import { useConfigStore } from '../../stores/configStore';

interface DropdownItem {
  type: 'history' | 'suggestion';
  text: string;
}

export const SearchBar: React.FC = () => {
  const {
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
  } = useSearch();

  const showSearchButton = useConfigStore((s) => s.config.app.showSearchButton);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasSuggestions = suggestions.length > 0;
  const hasHistory = recentSearches.length > 0;
  const showDropdownContent = showDropdown && (hasSuggestions || (hasHistory && !query.trim()));

  const dropdownItems = useMemo<DropdownItem[]>(() => {
    const items: DropdownItem[] = [];
    if (!query.trim() && hasHistory) {
      recentSearches.forEach((text) => items.push({ type: 'history' as const, text }));
    }
    if (hasSuggestions) {
      suggestions.forEach((text) => items.push({ type: 'suggestion' as const, text }));
    }
    return items;
  }, [query, recentSearches, suggestions, hasSuggestions, hasHistory]);

  useEffect(() => {
    setActiveIndex(-1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestions.length, recentSearches.length, query.trim().length === 0]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [setShowDropdown]);

  const executeKeySelect = useCallback(
    (idx: number) => {
      const item = dropdownItems[idx];
      if (!item) return;
      setQuery(item.text);
      search(item.text);
    },
    [dropdownItems, search, setQuery]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowDropdown(false);
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!showDropdownContent) {
          setShowDropdown(true);
          return;
        }
        setActiveIndex((prev) => {
          const next = prev + 1;
          return next >= dropdownItems.length ? 0 : next;
        });
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!showDropdownContent) return;
        setActiveIndex((prev) => {
          const next = prev - 1;
          return next < 0 ? dropdownItems.length - 1 : next;
        });
        return;
      }

      if (e.key === 'Enter') {
        if (activeIndex >= 0 && activeIndex < dropdownItems.length) {
          e.preventDefault();
          executeKeySelect(activeIndex);
          return;
        }
        search();
      }
    },
    [activeIndex, dropdownItems, executeKeySelect, search, showDropdownContent, setShowDropdown]
  );

  const handleFocus = useCallback(() => {
    setShowDropdown(true);
  }, [setShowDropdown]);

  const handleSelect = useCallback(
    (term: string) => {
      setQuery(term);
      search(term);
    },
    [search, setQuery]
  );

  return (
    <div ref={containerRef} className="w-full h-full flex flex-col items-center justify-center">
      <div className="relative w-full">
        <div
          className="flex items-center w-full px-4 rounded-lg"
          style={{
            backgroundColor: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <span className="mr-3 flex h-6 w-6 items-center justify-center rounded-md bg-white/10 text-xs font-semibold text-white/60">
            {activeEngine?.icon || <Search size={14} />}
          </span>
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!showDropdown) setShowDropdown(true);
            }}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            placeholder="输入关键词搜索..."
            className="flex-1 bg-transparent border-none outline-none text-white text-base py-2.5 placeholder-white/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); setShowDropdown(false); }}
              className="mr-1 flex h-6 w-6 items-center justify-center rounded-full text-white/30 transition-colors hover:bg-white/10 hover:text-white/60"
            >
              <X size={14} />
            </button>
          )}
          {showSearchButton && (
            <button
              type="button"
              onClick={() => search()}
              className="ml-2 px-4 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white/60 text-sm transition-colors"
            >
              搜索
            </button>
          )}
        </div>

        {showDropdownContent && (
          <div
            className="absolute left-0 right-0 z-40 mt-1 overflow-hidden rounded-lg shadow-2xl"
            style={{
              backgroundColor: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.1)',
              backdropFilter: 'blur(12px)',
            }}
          >
            {!query.trim() && hasHistory && (
              <div>
                <div className="flex items-center justify-between px-4 pt-3 pb-1">
                  <span className="text-xs text-white/[0.4]">最近搜索</span>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); clearSearchHistory(); }}
                    className="flex items-center gap-1 rounded px-2 py-0.5 text-xs text-white/[0.35] transition-colors hover:bg-white/10 hover:text-white/60"
                  >
                    <Trash2 size={12} />
                    清空
                  </button>
                </div>
                {recentSearches.map((item, i) => {
                  const idx = i;
                  return (
                    <button
                      key={item}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onMouseMove={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                      className={`flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors ${
                        activeIndex === idx
                          ? 'bg-white/[0.14] text-white'
                          : 'text-white/[0.7] hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <Clock size={14} className={`shrink-0 ${activeIndex === idx ? 'text-white/60' : 'text-white/[0.3]'}`} />
                      <span className="truncate">{item}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {hasSuggestions && (
              <div>
                <div className="px-4 pt-3 pb-1">
                  <span className="text-xs text-white/[0.4]">搜索建议</span>
                </div>
                {suggestions.map((item, i) => {
                  const historyCount = (!query.trim() && hasHistory) ? recentSearches.length : 0;
                  const idx = historyCount + i;
                  return (
                    <button
                      key={item}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onMouseMove={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                      className={`flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors ${
                        activeIndex === idx
                          ? 'bg-white/[0.14] text-white'
                          : 'text-white/[0.7] hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <Search size={14} className={`shrink-0 ${activeIndex === idx ? 'text-white/60' : 'text-white/[0.3]'}`} />
                      <span className="truncate">{item}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <SearchEngineSwitch engines={engines} activeId={activeEngine?.id || ''} onSelect={setActiveEngine} />
    </div>
  );
};
