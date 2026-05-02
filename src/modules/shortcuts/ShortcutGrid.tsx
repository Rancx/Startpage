import React from 'react';
import { useConfigStore } from '../../stores/configStore';
import { ShortcutIcon } from './ShortcutIcon';

export const ShortcutGrid: React.FC = () => {
  const shortcuts = useConfigStore((s) => s.config.shortcuts);
  const editMode = useConfigStore((s) => s.config.app.editMode);

  return (
    <div className="w-full h-full flex flex-wrap content-start gap-3 p-2 overflow-y-auto">
      {shortcuts.filter((s) => s.visible !== false).map((shortcut) => (
        <ShortcutIcon key={shortcut.id} shortcut={shortcut} editMode={editMode} />
      ))}
    </div>
  );
};
