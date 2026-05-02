import { useEffect } from 'react';
import { useConfigStore } from './stores/configStore';

export default function App() {
  const loaded = useConfigStore((s) => s.loaded);
  const load = useConfigStore((s) => s.load);
  const config = useConfigStore((s) => s.config);

  useEffect(() => { load(); }, [load]);

  if (!loaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
        <p className="text-lg opacity-60">Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gray-900 text-white overflow-hidden">
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h1 className="text-4xl font-light mb-2 opacity-80">StartPage</h1>
          <p className="text-sm opacity-40">V1 — {config.app.editMode ? '编辑模式' : '使用模式'}</p>
        </div>
      </div>
    </div>
  );
}
