import React, { useCallback } from 'react';
import { Shortcut } from '../../types';
import { useFavicon } from './useFavicon';
import { getRuntime } from '../../adapters/runtime';

interface Props {
  shortcut: Shortcut;
  editMode: boolean;
}

export const ShortcutIcon: React.FC<Props> = ({ shortcut, editMode }) => {
  const favicon = useFavicon(shortcut.url, shortcut.icon);

  const handleClick = useCallback(() => {
    if (editMode) return;
    const runtime = getRuntime();
    if (shortcut.openMode === 'new-tab') {
      if (runtime === 'extension' && chrome.tabs?.create) {
        chrome.tabs.create({ url: shortcut.url });
      } else {
        window.open(shortcut.url, '_blank');
      }
    } else {
      window.location.href = shortcut.url;
    }
  }, [shortcut, editMode]);

  return (
    <div
      onClick={handleClick}
      className="flex flex-col items-center gap-1 cursor-pointer group"
      style={{ cursor: editMode ? 'default' : 'pointer' }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
        style={{
          backgroundColor: 'rgba(255,255,255,0.08)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {favicon ? (
          <img src={favicon} alt="" className="w-7 h-7 rounded" />
        ) : (
          <span className="text-lg font-semibold text-white/50">
            {shortcut.name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      {shortcut.showLabel && (
        <span className="text-xs text-white/70 text-center max-w-[72px] truncate leading-tight">
          {shortcut.name}
        </span>
      )}
    </div>
  );
};
