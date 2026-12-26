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
    <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-0.5 rounded-full border border-white/60 bg-white/30 p-0.5 shadow-[0_4px_16px_rgba(45,70,110,0.06)] backdrop-blur-xl">
      {filtered.map((engine) => (
        <button
          type="button"
          key={engine.id}
          onClick={() => onSelect(engine.id)}
          aria-pressed={engine.id === activeId}
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2f6fed]/45 ${
            engine.id === activeId
              ? 'bg-white/[0.88] text-[#1c2d49] shadow-[0_2px_8px_rgba(42,65,105,0.12)]'
              : 'text-[#243858]/[0.62] hover:bg-white/[0.45] hover:text-[#243858]/[0.9]'
          }`}
          title={engine.name}
        >
          <span
            aria-hidden="true"
            className={`mr-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-md px-0.5 text-[10px] font-semibold leading-none ${
              engine.id === activeId ? 'bg-[#2f6fed] text-white' : 'bg-white/[0.55] text-[#344c6b]/[0.75]'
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
