import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearch } from './useSearch';
import { SearchEngineSwitch } from './SearchEngineSwitch';
import { Clock, Search, Trash2, X } from 'lucide-react';
import { useConfigStore } from '../../stores/configStore';
import { ensureReadableInk, type SurfaceTheme } from '../theme/surfaceTheme';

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

export const SearchBar: React.FC<{ surfaceTheme: SurfaceTheme }> = ({ surfaceTheme }) => {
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
  const ink = ensureReadableInk(searchColor, surfaceTheme);
  const isDark = surfaceTheme === 'dark';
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
    el.textContent = `.search-placeholder::placeholder { color: ${rgba(ink, isDark ? 0.58 : 0.45)}; }`;
    return () => {
      const el = document.getElementById(styleId);
      if (el) el.remove();
    };
  }, [ink, isDark]);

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
        <div className="flex h-14 w-full items-center rounded-full border border-[var(--sp-glass-border)] bg-[var(--sp-glass-panel)] px-5 shadow-[var(--sp-shadow-search)] backdrop-blur-2xl backdrop-saturate-150 transition-all duration-200 focus-within:bg-[var(--sp-glass-panel-focus)] focus-within:shadow-[var(--sp-shadow-search-focus)]">
          <Search
            size={20}
            strokeWidth={2}
            aria-hidden="true"
            className="mr-3 flex-none"
            style={{ color: rgba(ink, 0.62) }}
          />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!showDropdown) setShowDropdown(true);
            }}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            placeholder={`搜索 ${activeEngine?.name || ''}，或输入关键词…`}
            aria-label="搜索关键词"
            className="search-placeholder h-full min-w-0 flex-1 border-none bg-transparent px-0 text-[17px] leading-6 outline-none"
            style={{
              color: ink,
              caretColor: 'var(--sp-caret)',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); setShowDropdown(false); }}
              aria-label="清空搜索内容"
              className="mr-1 flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--sp-clear-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6ba2ff]"
              style={{
                color: rgba(ink, 0.45),
              }}
            >
              <X size={16} />
            </button>
          )}
          {showSearchButton && (
            <button
              type="button"
              onClick={() => search()}
              className="ml-2 h-9 rounded-full bg-[#2f6fed] px-4 text-sm font-medium text-white shadow-[0_4px_12px_rgba(47,111,237,0.28)] transition-colors hover:bg-[#255fd4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2f6fed]/40 focus-visible:ring-offset-2"
            >
              搜索
            </button>
          )}
        </div>

        {showDropdownContent && (
          <div
            className="absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-[22px] border border-[var(--sp-glass-border)] bg-[var(--sp-glass-menu)] p-1.5 shadow-[var(--sp-shadow-menu)] backdrop-blur-2xl backdrop-saturate-150"
          >
            {!query.trim() && hasHistory && (
              <div>
                <div className="flex items-center justify-between px-4 pt-3 pb-1">
                  <span className="px-1 text-xs font-medium" style={{ color: rgba(ink, 0.52) }}>最近搜索</span>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); clearSearchHistory(); }}
                    className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors"
                    style={{ color: rgba(ink, 0.5) }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.backgroundColor = rgba(ink, 0.07);
                      (e.currentTarget as HTMLElement).style.color = rgba(ink, 0.75);
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                      (e.currentTarget as HTMLElement).style.color = rgba(ink, 0.5);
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
                      className="flex w-full items-center gap-3 rounded-2xl px-4 py-2 text-left text-sm transition-colors"
                      style={{
                        backgroundColor: activeIndex === idx ? 'var(--sp-selection-bg)' : 'transparent',
                        color: activeIndex === idx ? ink : rgba(ink, 0.74),
                      }}
                    >
                      <Clock size={14} style={{ color: activeIndex === idx ? 'var(--sp-selection-icon)' : rgba(ink, 0.42) }} className="shrink-0" />
                      <span className="truncate">{item}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {hasSuggestions && (
              <div>
                <div className="px-4 pt-3 pb-1">
                  <span className="px-1 text-xs font-medium" style={{ color: rgba(ink, 0.52) }}>搜索建议</span>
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
                      className="flex w-full items-center gap-3 rounded-2xl px-4 py-2 text-left text-sm transition-colors"
                      style={{
                        backgroundColor: activeIndex === idx ? 'var(--sp-selection-bg)' : 'transparent',
                        color: activeIndex === idx ? ink : rgba(ink, 0.74),
                      }}
                    >
                      <Search size={14} style={{ color: activeIndex === idx ? 'var(--sp-selection-icon)' : rgba(ink, 0.42) }} className="shrink-0" />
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
