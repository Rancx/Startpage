import React from 'react';
import { SearchEngine } from '../../types';

interface Props {
  engines: SearchEngine[];
  activeId: string;
  onSelect: (id: string) => void;
}

export const SearchEngineSwitch: React.FC<Props> = ({ engines, activeId, onSelect }) => {
  const filtered = engines.filter((e) => e.showInQuickSwitch && e.enabled);

  return (
    <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-0.5 rounded-full border border-[var(--sp-glass-border-soft)] bg-[var(--sp-glass-switch)] p-0.5 shadow-[var(--sp-shadow-switch)] backdrop-blur-xl">
      {filtered.map((engine) => (
        <button
          type="button"
          key={engine.id}
          onClick={() => onSelect(engine.id)}
          aria-pressed={engine.id === activeId}
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2f6fed]/45 ${
            engine.id === activeId
              ? 'bg-[var(--sp-glass-switch-active)] text-[var(--sp-ink-strong)] shadow-[var(--sp-shadow-switch-active)]'
              : 'text-[var(--sp-switch-text)] hover:bg-[var(--sp-glass-switch-hover)] hover:text-[var(--sp-switch-text-hover)]'
          }`}
          title={engine.name}
        >
          <span
            aria-hidden="true"
            className={`mr-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-md px-0.5 text-[10px] font-semibold leading-none ${
              engine.id === activeId ? 'bg-[#2f6fed] text-white' : 'bg-[var(--sp-switch-letter-bg)] text-[var(--sp-switch-letter-text)]'
            }`}
          >
            {engine.icon}
          </span>
          {engine.name}
        </button>
      ))}
    </div>
  );
};
