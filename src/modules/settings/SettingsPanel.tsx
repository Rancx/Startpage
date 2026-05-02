import React, { useState, useCallback } from 'react';
import { SettingsNav } from './SettingsNav';
import { X, Download, Upload } from 'lucide-react';
import { useConfigStore } from '../../stores/configStore';

interface Props {
  onClose: () => void;
}

export const SettingsPanel: React.FC<Props> = ({ onClose }) => {
  const [activeNav, setActiveNav] = useState('general');
  const config = useConfigStore((s) => s.config);
  const updateConfig = useConfigStore((s) => s.updateConfig);
  const save = useConfigStore((s) => s.save);
  const exportConfig = useConfigStore((s) => s.exportConfig);
  const importConfig = useConfigStore((s) => s.importConfig);

  const handleExport = useCallback(async () => {
    const json = await exportConfig();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `startpage-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [exportConfig]);

  const handleImport = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = await importConfig(text);
    if (ok) {
      await save();
      alert('配置导入成功！');
    } else {
      alert('导入失败，请检查文件格式');
    }
    e.target.value = '';
  }, [importConfig, save]);

  const toggleEditMode = useCallback(() => {
    updateConfig({ app: { ...config.app, editMode: !config.app.editMode } });
  }, [config.app, updateConfig]);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div
        className="w-[780px] h-[560px] rounded-2xl flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'rgba(22,22,32,0.97)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
        }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <h2 className="text-white text-base font-medium">设置</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleEditMode}
              className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                config.app.editMode
                  ? 'bg-blue-500/30 text-blue-300 border border-blue-500/30'
                  : 'bg-white/5 text-white/40 border border-white/5 hover:bg-white/10'
              }`}
            >
              {config.app.editMode ? '退出编辑' : '编辑模式'}
            </button>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded transition-colors">
              <X size={16} className="text-white/50" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="p-4 border-r border-white/5">
            <SettingsNav active={activeNav} onSelect={setActiveNav} />
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {activeNav === 'general' && (
              <div className="space-y-4">
                <h3 className="text-white/70 text-sm font-medium mb-3">全局配置</h3>
                <label className="flex items-center justify-between py-2 text-sm text-white/60">
                  <span>低性能模式</span>
                  <input
                    type="checkbox"
                    checked={config.app.lowPerformanceMode}
                    onChange={(e) => updateConfig({ app: { ...config.app, lowPerformanceMode: e.target.checked } })}
                    className="w-4 h-4 rounded accent-blue-500"
                  />
                </label>
                <label className="flex items-center justify-between py-2 text-sm text-white/60">
                  <span>24小时制</span>
                  <input
                    type="checkbox"
                    checked={config.clock.hour24}
                    onChange={(e) => updateConfig({ clock: { ...config.clock, hour24: e.target.checked } })}
                    className="w-4 h-4 rounded accent-blue-500"
                  />
                </label>
                <label className="flex items-center justify-between py-2 text-sm text-white/60">
                  <span>显示秒数</span>
                  <input
                    type="checkbox"
                    checked={config.clock.showSeconds}
                    onChange={(e) => updateConfig({ clock: { ...config.clock, showSeconds: e.target.checked } })}
                    className="w-4 h-4 rounded accent-blue-500"
                  />
                </label>
                <label className="flex items-center justify-between py-2 text-sm text-white/60">
                  <span>显示日期</span>
                  <input
                    type="checkbox"
                    checked={config.clock.showDate}
                    onChange={(e) => updateConfig({ clock: { ...config.clock, showDate: e.target.checked } })}
                    className="w-4 h-4 rounded accent-blue-500"
                  />
                </label>
                <label className="flex items-center justify-between py-2 text-sm text-white/60">
                  <span>显示星期</span>
                  <input
                    type="checkbox"
                    checked={config.clock.showWeekday}
                    onChange={(e) => updateConfig({ clock: { ...config.clock, showWeekday: e.target.checked } })}
                    className="w-4 h-4 rounded accent-blue-500"
                  />
                </label>
                <label className="flex flex-col gap-1 py-2 text-sm text-white/60">
                  <span>时钟字号</span>
                  <input
                    type="range" min={36} max={120} value={config.clock.fontSize}
                    onChange={(e) => updateConfig({ clock: { ...config.clock, fontSize: Number(e.target.value) } })}
                    className="w-full accent-blue-500"
                  />
                  <span className="text-xs text-white/30">{config.clock.fontSize}px</span>
                </label>
              </div>
            )}

            {activeNav === 'layout' && (
              <div className="space-y-4">
                <h3 className="text-white/70 text-sm font-medium mb-3">布局设置</h3>
                <label className="flex items-center justify-between py-2 text-sm text-white/60">
                  <span>网格吸附</span>
                  <input
                    type="checkbox"
                    checked={config.layout.gridSnap}
                    onChange={(e) => updateConfig({ layout: { ...config.layout, gridSnap: e.target.checked } })}
                    className="w-4 h-4 rounded accent-blue-500"
                  />
                </label>
                <label className="flex flex-col gap-1 py-2 text-sm text-white/60">
                  <span>网格密度 (列数)</span>
                  <input
                    type="range" min={24} max={96} value={config.layout.gridColumns}
                    onChange={(e) => updateConfig({ layout: { ...config.layout, gridColumns: Number(e.target.value) } })}
                    className="w-full accent-blue-500"
                  />
                  <span className="text-xs text-white/30">{config.layout.gridColumns} 列</span>
                </label>
              </div>
            )}

            {activeNav === 'background' && (
              <div className="space-y-4">
                <h3 className="text-white/70 text-sm font-medium mb-3">背景设置</h3>
                <label className="flex flex-col gap-1 py-2 text-sm text-white/60">
                  <span>亮度</span>
                  <input
                    type="range" min={0.1} max={1} step={0.1} value={config.background.brightness}
                    onChange={(e) => updateConfig({ background: { ...config.background, brightness: Number(e.target.value) } })}
                    className="w-full accent-blue-500"
                  />
                </label>
                <label className="flex flex-col gap-1 py-2 text-sm text-white/60">
                  <span>模糊</span>
                  <input
                    type="range" min={0} max={20} value={config.background.blur}
                    onChange={(e) => updateConfig({ background: { ...config.background, blur: Number(e.target.value) } })}
                    className="w-full accent-blue-500"
                  />
                </label>
                <label className="flex flex-col gap-1 py-2 text-sm text-white/60">
                  <span>遮罩透明度</span>
                  <input
                    type="range" min={0} max={1} step={0.05} value={config.background.maskOpacity}
                    onChange={(e) => updateConfig({ background: { ...config.background, maskOpacity: Number(e.target.value) } })}
                    className="w-full accent-blue-500"
                  />
                </label>
              </div>
            )}

            {activeNav === 'particle' && (
              <div className="space-y-4">
                <h3 className="text-white/70 text-sm font-medium mb-3">动效设置</h3>
                <label className="flex items-center justify-between py-2 text-sm text-white/60">
                  <span>启用粒子</span>
                  <input
                    type="checkbox"
                    checked={config.particle.enabled}
                    onChange={(e) => updateConfig({ particle: { ...config.particle, enabled: e.target.checked } })}
                    className="w-4 h-4 rounded accent-blue-500"
                  />
                </label>
                <label className="flex flex-col gap-1 py-2 text-sm text-white/60">
                  <span>粒子密度</span>
                  <input
                    type="range" min={10} max={200} value={config.particle.density}
                    onChange={(e) => updateConfig({ particle: { ...config.particle, density: Number(e.target.value) } })}
                    className="w-full accent-blue-500"
                  />
                </label>
                <label className="flex flex-col gap-1 py-2 text-sm text-white/60">
                  <span>粒子速度</span>
                  <input
                    type="range" min={0.1} max={3} step={0.1} value={config.particle.speed}
                    onChange={(e) => updateConfig({ particle: { ...config.particle, speed: Number(e.target.value) } })}
                    className="w-full accent-blue-500"
                  />
                </label>
              </div>
            )}

            {activeNav === 'data' && (
              <div className="space-y-4">
                <h3 className="text-white/70 text-sm font-medium mb-3">数据管理</h3>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white/8 hover:bg-white/12 rounded-xl text-sm text-white/70 transition-colors w-full"
                >
                  <Download size={16} />
                  导出配置 JSON
                </button>
                <div className="flex items-center gap-2 px-4 py-2.5 bg-white/5 rounded-xl">
                  <Upload size={16} className="text-white/40" />
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="text-sm text-white/40 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-white/10 file:text-white/60 hover:file:bg-white/20"
                  />
                </div>
                <button
                  onClick={() => {
                    if (confirm('确定重置所有配置到默认值？此操作不可撤销。')) {
                      useConfigStore.getState().resetToDefault();
                      useConfigStore.getState().save();
                    }
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 rounded-xl text-sm text-red-400 transition-colors w-full mt-4"
                >
                  重置为默认配置
                </button>
              </div>
            )}

            {(activeNav === 'search' || activeNav === 'engines' || activeNav === 'shortcuts' ||
              activeNav === 'calendar' || activeNav === 'weather' || activeNav === 'countdown') && (
              <div className="flex items-center justify-center h-full text-sm text-white/25">
                {activeNav === 'search' && '搜索框样式配置（即将推出）'}
                {activeNav === 'engines' && '搜索引擎管理（即将推出）'}
                {activeNav === 'shortcuts' && '快捷图标管理（即将推出）'}
                {activeNav === 'calendar' && '日历组件配置（即将推出）'}
                {activeNav === 'weather' && '天气组件配置（即将推出）'}
                {activeNav === 'countdown' && '倒计时组件配置（即将推出）'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
