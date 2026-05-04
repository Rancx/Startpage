import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearch } from './useSearch';
import { SearchEngineSwitch } from './SearchEngineSwitch';
import { Clock, Search, Trash2, X } from 'lucide-react';
import { useConfigStore } from '../../stores/configStore';

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) return null;
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
}

function rgba(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return `rgba(255,255,255,${alpha})`;
  return `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})`;
}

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
  const searchColor = useConfigStore((s) => s.config.app.searchColor);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const styleId = 'search-placeholder-style';
    let el = document.getElementById(styleId);
    if (!el) {
      el = document.createElement('style');
      el.id = styleId;
      document.head.appendChild(el);
    }
    el.textContent = `.search-placeholder::placeholder { color: ${rgba(searchColor, 0.25)}; }`;
    return () => {
      const el = document.getElementById(styleId);
      if (el) el.remove();
    };
  }, [searchColor]);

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
            backgroundColor: rgba(searchColor, 0.08),
            border: `1px solid ${rgba(searchColor, 0.1)}`,
            backdropFilter: 'blur(12px)',
          }}
        >
          <span
            className="mr-3 flex h-6 w-6 items-center justify-center rounded-md text-xs font-semibold"
            style={{
              backgroundColor: rgba(searchColor, 0.1),
              color: rgba(searchColor, 0.6),
            }}
          >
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
            className="flex-1 bg-transparent border-none outline-none text-base py-2.5 search-placeholder"
            style={{
              color: searchColor,
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); setShowDropdown(false); }}
              className="mr-1 flex h-6 w-6 items-center justify-center rounded-full transition-colors"
              style={{
                color: rgba(searchColor, 0.3),
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = rgba(searchColor, 0.1);
                (e.currentTarget as HTMLElement).style.color = rgba(searchColor, 0.6);
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                (e.currentTarget as HTMLElement).style.color = rgba(searchColor, 0.3);
              }}
            >
              <X size={14} />
            </button>
          )}
          {showSearchButton && (
            <button
              type="button"
              onClick={() => search()}
              className="ml-2 px-4 py-1.5 rounded-lg text-sm transition-colors"
              style={{
                backgroundColor: rgba(searchColor, 0.1),
                color: rgba(searchColor, 0.6),
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = rgba(searchColor, 0.2);
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = rgba(searchColor, 0.1);
              }}
            >
              搜索
            </button>
          )}
        </div>

        {showDropdownContent && (
          <div
            className="absolute left-0 right-0 z-40 mt-1 overflow-hidden rounded-lg shadow-2xl"
            style={{
              backgroundColor: rgba(searchColor, 0.08),
              border: `1px solid ${rgba(searchColor, 0.1)}`,
              backdropFilter: 'blur(12px)',
            }}
          >
            {!query.trim() && hasHistory && (
              <div>
                <div className="flex items-center justify-between px-4 pt-3 pb-1">
                  <span className="text-xs" style={{ color: rgba(searchColor, 0.4) }}>最近搜索</span>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); clearSearchHistory(); }}
                    className="flex items-center gap-1 rounded px-2 py-0.5 text-xs transition-colors"
                    style={{ color: rgba(searchColor, 0.35) }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.backgroundColor = rgba(searchColor, 0.1);
                      (e.currentTarget as HTMLElement).style.color = rgba(searchColor, 0.6);
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                      (e.currentTarget as HTMLElement).style.color = rgba(searchColor, 0.35);
                    }}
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
                      onMouseLeave={() => setActiveIndex(-1)}
                      onClick={() => handleSelect(item)}
                      className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors"
                      style={{
                        backgroundColor: activeIndex === idx ? rgba(searchColor, 0.14) : 'transparent',
                        color: activeIndex === idx ? searchColor : rgba(searchColor, 0.7),
                      }}
                    >
                      <Clock size={14} style={{ color: activeIndex === idx ? rgba(searchColor, 0.6) : rgba(searchColor, 0.3) }} className="shrink-0" />
                      <span className="truncate">{item}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {hasSuggestions && (
              <div>
                <div className="px-4 pt-3 pb-1">
                  <span className="text-xs" style={{ color: rgba(searchColor, 0.4) }}>搜索建议</span>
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
                      onMouseLeave={() => setActiveIndex(-1)}
                      onClick={() => handleSelect(item)}
                      className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors"
                      style={{
                        backgroundColor: activeIndex === idx ? rgba(searchColor, 0.14) : 'transparent',
                        color: activeIndex === idx ? searchColor : rgba(searchColor, 0.7),
                      }}
                    >
                      <Search size={14} style={{ color: activeIndex === idx ? rgba(searchColor, 0.6) : rgba(searchColor, 0.3) }} className="shrink-0" />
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
