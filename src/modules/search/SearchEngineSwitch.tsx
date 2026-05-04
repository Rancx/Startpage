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
    <div className="flex gap-1 justify-center mt-2 flex-wrap">
      {filtered.map((engine) => (
        <button
          type="button"
          key={engine.id}
          onClick={() => onSelect(engine.id)}
          className={`px-2 py-1 text-xs rounded-full transition-all ${
            engine.id === activeId
              ? 'bg-white/20 text-white'
              : 'bg-transparent text-white/40 hover:bg-white/10 hover:text-white/60'
          }`}
          title={engine.name}
        >
          {engine.icon} {engine.name}
        </button>
      ))}
    </div>
  );
};
