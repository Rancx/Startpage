import { useEffect } from 'react';
import { useConfigStore } from './stores/configStore';
import { useLayout } from './modules/layout/useLayout';
import { BackgroundLayer } from './components/BackgroundLayer';

export default function App() {
  const loaded = useConfigStore((s) => s.loaded);
  const load = useConfigStore((s) => s.load);
  const config = useConfigStore((s) => s.config);
  const { containerRef } = useLayout();

  useEffect(() => {
    load();
  }, [load]);

  if (!loaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
        <p className="text-lg opacity-60">Loading...</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative overflow-hidden"
      style={{ userSelect: 'none' }}
    >
      <BackgroundLayer />

      {/* Centered placeholder - modules will be added in later stages */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center">
          <h1 className="text-4xl font-light text-white/80 mb-2">StartPage</h1>
          <p className="text-sm text-white/30">
            {config.app.editMode ? '编辑模式' : '使用模式'}
          </p>
        </div>
      </div>
    </div>
  );
}
