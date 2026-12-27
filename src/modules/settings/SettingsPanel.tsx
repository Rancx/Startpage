import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Check, Download, Plus, Trash2, Upload, X } from 'lucide-react';
import { SettingsNav } from './SettingsNav';
import { QuickAddShortcut } from './QuickAddShortcut';
import { useConfigStore } from '../../stores/configStore';
import { getDefaultFreeItems, mergeFreeItems } from '../layout/freeLayout';
import { mediaStore } from '../../services/mediaStore';
import type {
  BackgroundConfig,
  FontOption,
  FreeLayoutItem,
  OpenMode,
  SearchEngine,
  Shortcut,
  ShortcutCategory,
  ShortcutDisplayMode,
  ThemeMode,
} from '../../types';

interface Props {
  onClose: () => void;
  initialSection?: string;
  autoFocusQuickAdd?: boolean;
}

const inputClass =
  'w-full rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-white/80 outline-none transition-colors placeholder:text-white/25 focus:border-white/25 focus:bg-white/[0.09]';
const smallInputClass =
  'rounded-lg border border-white/10 bg-white/[0.06] px-2 py-2 text-sm text-white/80 outline-none transition-colors placeholder:text-white/25 focus:border-white/25 focus:bg-white/[0.09]';
const sectionTitleClass = 'text-sm font-medium text-white/[0.72]';
const rowClass = 'rounded-lg border border-white/10 bg-white/[0.04] p-3';
const FONT_OPTIONS = [
  {
    label: '系统默认',
    value: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  {
    label: 'Serif',
    value: 'Georgia, "Times New Roman", serif',
  },
  {
    label: 'Mono',
    value: '"SFMono-Regular", Consolas, "Liberation Mono", monospace',
  },
  {
    label: '圆体',
    value: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
  },
] as const;

const LAYOUT_LABELS: Record<string, string> = {
  time: '时间日期',
  search: '搜索框',
};

function getLayoutLabel(itemId: string, shortcuts: Shortcut[]) {
  if (LAYOUT_LABELS[itemId]) return LAYOUT_LABELS[itemId];
  return itemId;
}

function nextId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}`;
}

function makeEngine(sortOrder: number): SearchEngine {
  return {
    id: nextId('engine'),
    name: '新搜索',
    icon: 'S',
    templateUrl: 'https://www.google.com/search?q={query}',
    category: '自定义',
    enabled: true,
    isDefault: false,
    showInQuickSwitch: true,
    sortOrder,
  };
}

function makeCategory(sortOrder: number): ShortcutCategory {
  return {
    id: nextId('category'),
    name: '新分类',
    icon: '',
    backgroundColor: '#475569',
    sortOrder,
  };
}

function makeFont(name: string, family: string): FontOption {
  return {
    id: nextId('font'),
    name,
    family,
  };
}

export const SettingsPanel: React.FC<Props> = ({ onClose, initialSection = 'general', autoFocusQuickAdd = false }) => {
  const [activeNav, setActiveNav] = useState(initialSection);
  const [recentShortcutIds, setRecentShortcutIds] = useState<string[]>([]);
  const [fontName, setFontName] = useState('');
  const [fontFamily, setFontFamily] = useState('');
  const config = useConfigStore((s) => s.config);
  const updateConfig = useConfigStore((s) => s.updateConfig);
  const save = useConfigStore((s) => s.save);
  const exportConfig = useConfigStore((s) => s.exportConfig);
  const importConfig = useConfigStore((s) => s.importConfig);

  // Debounced update for continuous inputs (sliders, color picker)
  const bgDebounceRef = useRef<ReturnType<typeof setTimeout>>();
  const updateBgDebounced = useCallback(
    (patch: Partial<BackgroundConfig>) => {
      if (bgDebounceRef.current) clearTimeout(bgDebounceRef.current);
      bgDebounceRef.current = setTimeout(() => {
        updateConfig({ background: { ...config.background, ...patch } });
      }, 60);
    },
    [config.background, updateConfig]
  );

  // Cleanup debounce on unmount — flush pending update
  React.useEffect(() => () => {
    if (bgDebounceRef.current) clearTimeout(bgDebounceRef.current);
  }, []);

  const sortedEngines = useMemo(
    () => [...config.searchEngines].sort((a, b) => a.sortOrder - b.sortOrder),
    [config.searchEngines]
  );
  const sortedCategories = useMemo(
    () => [...config.shortcutCategories].sort((a, b) => a.sortOrder - b.sortOrder),
    [config.shortcutCategories]
  );
  const sortedShortcuts = useMemo(
    () => [...config.shortcuts].sort((a, b) => a.sortOrder - b.sortOrder),
    [config.shortcuts]
  );
  const orderedShortcuts = useMemo(() => {
    const shortcutsById = new Map(sortedShortcuts.map((shortcut) => [shortcut.id, shortcut]));
    const recentShortcuts = recentShortcutIds.flatMap((id) => {
      const shortcut = shortcutsById.get(id);
      return shortcut ? [shortcut] : [];
    });
    const recentIds = new Set(recentShortcuts.map((shortcut) => shortcut.id));
    return [...recentShortcuts, ...sortedShortcuts.filter((shortcut) => !recentIds.has(shortcut.id))];
  }, [recentShortcutIds, sortedShortcuts]);
  const freeItems = useMemo(
    () => mergeFreeItems(config.shortcuts, config.shortcutCategories, config.layout, config.layout.freeItems),
    [config.layout, config.shortcutCategories, config.shortcuts]
  );
  const fontOptions = useMemo(
    () => [...FONT_OPTIONS, ...(config.clock.customFonts ?? []).map((font) => ({ label: font.name, value: font.family }))],
    [config.clock.customFonts]
  );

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

  const handleImport = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const ok = await importConfig(await file.text());
      alert(ok ? '配置导入成功' : '导入失败，请检查文件格式');
      e.target.value = '';
    },
    [importConfig]
  );

  const updateEngine = useCallback(
    (engineId: string, patch: Partial<SearchEngine>) => {
      updateConfig({
        searchEngines: config.searchEngines.map((engine) =>
          engine.id === engineId ? { ...engine, ...patch } : engine
        ),
      });
    },
    [config.searchEngines, updateConfig]
  );

  const addEngine = useCallback(() => {
    updateConfig({ searchEngines: [...config.searchEngines, makeEngine(config.searchEngines.length)] });
  }, [config.searchEngines, updateConfig]);

  const removeEngine = useCallback(
    (engineId: string) => {
      const nextEngines = config.searchEngines.filter((engine) => engine.id !== engineId);
      const nextActiveId =
        config.activeEngineId === engineId ? nextEngines.find((engine) => engine.enabled)?.id ?? nextEngines[0]?.id ?? '' : config.activeEngineId;

      updateConfig({ searchEngines: nextEngines, activeEngineId: nextActiveId });
    },
    [config.activeEngineId, config.searchEngines, updateConfig]
  );

  const updateShortcut = useCallback(
    (shortcutId: string, patch: Partial<Shortcut>) => {
      updateConfig({
        shortcuts: config.shortcuts.map((shortcut) =>
          shortcut.id === shortcutId ? { ...shortcut, ...patch } : shortcut
        ),
      });
    },
    [config.shortcuts, updateConfig]
  );

  const updateShortcutDisplayMode = useCallback(
    (shortcutId: string, displayMode: ShortcutDisplayMode) => {
      const state = useConfigStore.getState().config;
      updateConfig({
        shortcuts: state.shortcuts.map((shortcut) =>
          shortcut.id === shortcutId ? { ...shortcut, displayMode } : shortcut
        ),
      });
    },
    [updateConfig]
  );

  const handleShortcutAdded = useCallback((shortcut: Shortcut) => {
    setRecentShortcutIds((current) => [shortcut.id, ...current.filter((id) => id !== shortcut.id)]);
  }, []);

  const removeShortcut = useCallback(
    (shortcutId: string) => {
      updateConfig({ shortcuts: config.shortcuts.filter((shortcut) => shortcut.id !== shortcutId) });
    },
    [config.shortcuts, updateConfig]
  );

  const addCategory = useCallback(() => {
    updateConfig({
      shortcutCategories: [
        ...config.shortcutCategories,
        makeCategory(config.shortcutCategories.length),
      ],
    });
  }, [config.shortcutCategories, updateConfig]);

  const updateCategory = useCallback(
    (categoryId: string, patch: Partial<ShortcutCategory>) => {
      updateConfig({
        shortcutCategories: config.shortcutCategories.map((category) =>
          category.id === categoryId ? { ...category, ...patch } : category
        ),
      });
    },
    [config.shortcutCategories, updateConfig]
  );

  const removeCategory = useCallback(
    (categoryId: string) => {
      const nextCategories = config.shortcutCategories.filter((category) => category.id !== categoryId);
      updateConfig({
        shortcutCategories: nextCategories,
        shortcuts: config.shortcuts.map((shortcut) =>
          shortcut.categoryId === categoryId ? { ...shortcut, categoryId: nextCategories[0]?.id } : shortcut
        ),
      });
    },
    [config.shortcutCategories, config.shortcuts, updateConfig]
  );

  const addCustomFont = useCallback(() => {
    const name = fontName.trim();
    const family = fontFamily.trim() || name;
    if (!name || !family) return;

    updateConfig({
      clock: {
        ...config.clock,
        customFonts: [...(config.clock.customFonts ?? []), makeFont(name, family)],
        fontFamily: family,
      },
    });
    setFontName('');
    setFontFamily('');
  }, [config.clock, fontFamily, fontName, updateConfig]);

  const removeCustomFont = useCallback(
    (fontId: string) => {
      const font = config.clock.customFonts.find((item) => item.id === fontId);
      const customFonts = config.clock.customFonts.filter((item) => item.id !== fontId);
      updateConfig({
        clock: {
          ...config.clock,
          customFonts,
          fontFamily:
            font && config.clock.fontFamily === font.family
              ? FONT_OPTIONS[0].value
              : config.clock.fontFamily,
        },
      });
    },
    [config.clock, updateConfig]
  );

  const updateFreeItem = useCallback(
    (itemId: string, patch: Partial<FreeLayoutItem>) => {
      const state = useConfigStore.getState().config;
      const currentItems: Record<string, FreeLayoutItem> = mergeFreeItems(
        state.shortcuts,
        state.shortcutCategories,
        state.layout,
        state.layout.freeItems
      );
      updateConfig({
        layout: {
          ...state.layout,
          freeItems: {
            ...currentItems,
            [itemId]: {
              ...currentItems[itemId],
              ...patch,
            },
          },
        },
      });
    },
    [updateConfig]
  );

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div
        className="flex h-[min(680px,calc(100dvh-32px))] w-[min(920px,calc(100vw-32px))] flex-col overflow-hidden rounded-lg border border-white/10 bg-zinc-950/[0.96] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-base font-medium text-white">设置</h2>
          <button
            type="button"
            onClick={() => { void save(); onClose(); }}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/30"
            aria-label="关闭设置"
            title="关闭设置"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <aside className="border-r border-white/10 p-4">
            <SettingsNav active={activeNav} onSelect={setActiveNav} />
          </aside>

          <div className="min-w-0 flex-1 overflow-y-auto p-5">
            {activeNav === 'general' && (
              <div className="space-y-5">
                <h3 className={sectionTitleClass}>时间显示</h3>
                <div className="space-y-3">
                  <label className="flex items-center justify-between text-sm text-white/[0.65]">
                    <span>24 小时制</span>
                    <input
                      type="checkbox"
                      checked={config.clock.hour24}
                      onChange={(e) => updateConfig({ clock: { ...config.clock, hour24: e.target.checked } })}
                      className="h-4 w-4 accent-white"
                    />
                  </label>
                  <label className="flex items-center justify-between text-sm text-white/[0.65]">
                    <span>显示秒数</span>
                    <input
                      type="checkbox"
                      checked={config.clock.showSeconds}
                      onChange={(e) => updateConfig({ clock: { ...config.clock, showSeconds: e.target.checked } })}
                      className="h-4 w-4 accent-white"
                    />
                  </label>
                  <label className="flex items-center justify-between text-sm text-white/[0.65]">
                    <span>显示日期</span>
                    <input
                      type="checkbox"
                      checked={config.clock.showDate}
                      onChange={(e) => updateConfig({ clock: { ...config.clock, showDate: e.target.checked } })}
                      className="h-4 w-4 accent-white"
                    />
                  </label>
                  <label className="flex items-center justify-between text-sm text-white/[0.65]">
                    <span>显示星期</span>
                    <input
                      type="checkbox"
                      checked={config.clock.showWeekday}
                      onChange={(e) => updateConfig({ clock: { ...config.clock, showWeekday: e.target.checked } })}
                      className="h-4 w-4 accent-white"
                    />
                  </label>
                  <label className="flex items-center justify-between text-sm text-white/[0.65]">
                    <span>显示农历</span>
                    <input
                      type="checkbox"
                      checked={config.clock.showLunarDate}
                      onChange={(e) => updateConfig({ clock: { ...config.clock, showLunarDate: e.target.checked } })}
                      className="h-4 w-4 accent-white"
                    />
                  </label>
                  <label className="block space-y-2 text-sm text-white/[0.65]">
                    <span>时间字号</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={42}
                        max={160}
                        value={config.clock.fontSize}
                        onChange={(e) => updateConfig({ clock: { ...config.clock, fontSize: Number(e.target.value) } })}
                        className="min-w-0 flex-1 accent-white"
                      />
                      <span className="w-12 text-right text-xs text-white/[0.45]">{config.clock.fontSize}px</span>
                    </div>
                  </label>
                  <label className="block space-y-2 text-sm text-white/[0.65]">
                    <span>日期字号</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={10}
                        max={36}
                        value={config.clock.dateFontSize}
                        onChange={(e) => updateConfig({ clock: { ...config.clock, dateFontSize: Number(e.target.value) } })}
                        className="min-w-0 flex-1 accent-white"
                      />
                      <span className="w-12 text-right text-xs text-white/[0.45]">{config.clock.dateFontSize}px</span>
                    </div>
                  </label>
                  <label className="block space-y-2 text-sm text-white/[0.65]">
                    <span>字体</span>
                    <select
                      value={config.clock.fontFamily}
                      onChange={(e) => updateConfig({ clock: { ...config.clock, fontFamily: e.target.value } })}
                      className={inputClass}
                    >
                      {fontOptions.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h4 className="text-sm font-medium text-white/70">自定义字体</h4>
                      <button
                        type="button"
                        onClick={addCustomFont}
                        className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.08] px-3 py-2 text-sm text-white/70 transition-colors hover:bg-white/[0.13] hover:text-white"
                      >
                        <Plus size={15} />
                        添加
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="space-y-1 text-xs text-white/[0.42]">
                        <span>显示名称</span>
                        <input
                          value={fontName}
                          onChange={(e) => setFontName(e.target.value)}
                          placeholder="例如 HarmonyOS Sans"
                          className={inputClass}
                        />
                      </label>
                      <label className="space-y-1 text-xs text-white/[0.42]">
                        <span>CSS 字体名称</span>
                        <input
                          value={fontFamily}
                          onChange={(e) => setFontFamily(e.target.value)}
                          placeholder='"HarmonyOS Sans", sans-serif'
                          className={inputClass}
                        />
                      </label>
                    </div>
                    {(config.clock.customFonts ?? []).length > 0 && (
                      <div className="mt-3 space-y-2">
                        {config.clock.customFonts.map((font) => (
                          <div
                            key={font.id}
                            className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.04] px-3 py-2"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-sm text-white/70">{font.name}</div>
                              <div className="truncate text-xs text-white/[0.35]">{font.family}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeCustomFont(font.id)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-red-500/[0.15] hover:text-red-300"
                              aria-label="删除字体"
                              title="删除字体"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <label className="block space-y-2 text-sm text-white/[0.65]">
                    <span>字重</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={200}
                        max={800}
                        step={100}
                        value={config.clock.fontWeight}
                        onChange={(e) => updateConfig({ clock: { ...config.clock, fontWeight: Number(e.target.value) } })}
                        className="min-w-0 flex-1 accent-white"
                      />
                      <span className="w-12 text-right text-xs text-white/[0.45]">{config.clock.fontWeight}</span>
                    </div>
                  </label>
                  <label className="block space-y-2 text-sm text-white/[0.65]">
                    <span>文字颜色</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={config.clock.color}
                        onChange={(e) => updateConfig({ clock: { ...config.clock, color: e.target.value } })}
                        className="h-10 w-12 rounded-lg border border-white/10 bg-transparent"
                      />
                      <input
                        value={config.clock.color}
                        onChange={(e) => updateConfig({ clock: { ...config.clock, color: e.target.value } })}
                        className={inputClass}
                      />
                    </div>
                  </label>
                </div>

                <div className="border-t border-white/[0.06] pt-5">
                  <h3 className={sectionTitleClass}>页面</h3>
                  <div className="mt-3 space-y-3">
                    <label className="block space-y-2 text-sm text-white/[0.62]">
                      <span>标签页标题</span>
                      <input
                        value={config.app.pageTitle}
                        onChange={(e) => updateConfig({ app: { ...config.app, pageTitle: e.target.value } })}
                        placeholder="StartPage"
                        className={inputClass}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeNav === 'engines' && (
              <div className="space-y-4">
                <div className="space-y-3 rounded-lg border border-white/10 bg-white/[0.05] px-4 py-3">
                  <label className="flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-sm text-white/80">搜索框文字颜色</span>
                      <span className="block text-xs text-white/[0.35]">控制搜索文字、图标与下拉内容的色调</span>
                    </div>
                    <input
                      type="color"
                      value={config.app.searchColor}
                      onChange={(e) => updateConfig({ app: { ...config.app, searchColor: e.target.value } })}
                      className="h-7 w-9 cursor-pointer rounded border border-white/[0.15] bg-transparent"
                    />
                  </label>
                  <div className="border-t border-white/[0.06]" />
                  <label className="flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-sm text-white/80">显示搜索按钮</span>
                      <span className="block text-xs text-white/[0.35]">关闭后使用回车键搜索</span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={config.app.showSearchButton}
                      onClick={() => updateConfig({ app: { ...config.app, showSearchButton: !config.app.showSearchButton } })}
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-white/[0.35] ${
                        config.app.showSearchButton ? 'bg-indigo-500' : 'bg-white/[0.15]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          config.app.showSearchButton ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </label>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <h3 className={sectionTitleClass}>搜索引擎管理</h3>
                  <button
                    type="button"
                    onClick={addEngine}
                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.08] px-3 py-2 text-sm text-white/70 transition-colors hover:bg-white/[0.13] hover:text-white"
                  >
                    <Plus size={15} />
                    添加
                  </button>
                </div>

                <div className="space-y-3">
                  {sortedEngines.map((engine) => (
                    <div key={engine.id} className={rowClass}>
                      <div className="grid gap-3 sm:grid-cols-[80px_minmax(0,1fr)_120px]">
                        <label className="space-y-1 text-xs text-white/[0.42]">
                          <span>标识</span>
                          <input
                            value={engine.icon}
                            maxLength={3}
                            onChange={(e) => updateEngine(engine.id, { icon: e.target.value })}
                            className={smallInputClass}
                          />
                        </label>
                        <label className="space-y-1 text-xs text-white/[0.42]">
                          <span>名称</span>
                          <input
                            value={engine.name}
                            onChange={(e) => updateEngine(engine.id, { name: e.target.value })}
                            className={inputClass}
                          />
                        </label>
                        <label className="space-y-1 text-xs text-white/[0.42]">
                          <span>分类</span>
                          <input
                            value={engine.category}
                            onChange={(e) => updateEngine(engine.id, { category: e.target.value })}
                            className={inputClass}
                          />
                        </label>
                      </div>

                      <label className="mt-3 block space-y-1 text-xs text-white/[0.42]">
                        <span>搜索 URL，关键词位置使用 {'{query}'}</span>
                        <input
                          value={engine.templateUrl}
                          onChange={(e) => updateEngine(engine.id, { templateUrl: e.target.value })}
                          className={inputClass}
                        />
                      </label>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-4 text-sm text-white/[0.62]">
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              checked={config.activeEngineId === engine.id}
                              onChange={() => updateConfig({ activeEngineId: engine.id })}
                              className="accent-white"
                            />
                            默认
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={engine.enabled}
                              onChange={(e) => updateEngine(engine.id, { enabled: e.target.checked })}
                              className="accent-white"
                            />
                            启用
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={engine.showInQuickSwitch}
                              onChange={(e) => updateEngine(engine.id, { showInQuickSwitch: e.target.checked })}
                              className="accent-white"
                            />
                            快速切换
                          </label>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeEngine(engine.id)}
                          disabled={config.searchEngines.length <= 1}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-red-500/[0.15] hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label="删除搜索引擎"
                          title="删除搜索引擎"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeNav === 'links' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className={sectionTitleClass}>链接管理</h3>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-white/45">
                    共 {config.shortcuts.length} 个链接
                  </span>
                </div>

                <QuickAddShortcut autoFocus={autoFocusQuickAdd} onAdded={handleShortcutAdded} />

                <div className="space-y-3">
                  {orderedShortcuts.map((shortcut) => {
                    const isRecent = recentShortcutIds.includes(shortcut.id);
                    return (
                    <div
                      key={shortcut.id}
                      data-shortcut-editor={shortcut.id}
                      className={rowClass}
                      style={isRecent ? {
                        borderColor: 'rgba(127, 169, 255, 0.32)',
                        backgroundColor: 'rgba(91, 143, 255, 0.08)',
                      } : undefined}
                    >
                      {isRecent && (
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-emerald-200/90">
                          <Check size={13} aria-hidden="true" />
                          刚刚添加，已直接显示在首页
                        </div>
                      )}
                      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_150px_150px]">
                        <label className="space-y-1 text-xs text-white/[0.42]">
                          <span>名称</span>
                          <input
                            value={shortcut.name}
                            onChange={(e) => updateShortcut(shortcut.id, { name: e.target.value })}
                            className={inputClass}
                          />
                        </label>
                        <label className="space-y-1 text-xs text-white/[0.42]">
                          <span>显示格式</span>
                          <select
                            value={shortcut.displayMode}
                            onChange={(e) => updateShortcutDisplayMode(shortcut.id, e.target.value as ShortcutDisplayMode)}
                            className={inputClass}
                          >
                            <option value="icon">仅图标</option>
                            <option value="card">卡片</option>
                          </select>
                        </label>
                        <label className="space-y-1 text-xs text-white/[0.42]">
                          <span>打开方式</span>
                          <select
                            value={shortcut.openMode}
                            onChange={(e) => updateShortcut(shortcut.id, { openMode: e.target.value as OpenMode })}
                            className={inputClass}
                          >
                            <option value="new-tab">新标签页</option>
                            <option value="same-tab">当前页</option>
                          </select>
                        </label>
                      </div>
                      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
                        <label className="space-y-1 text-xs text-white/[0.42]">
                          <span>URL</span>
                          <input
                            value={shortcut.url}
                            onChange={(e) => updateShortcut(shortcut.id, { url: e.target.value })}
                            className={inputClass}
                          />
                        </label>
                        <label className="space-y-1 text-xs text-white/[0.42]">
                          <span>分类</span>
                          <select
                            value={shortcut.categoryId ?? ''}
                            onChange={(e) => updateShortcut(shortcut.id, { categoryId: e.target.value || undefined })}
                            className={inputClass}
                          >
                            <option value="">未分组（直接显示在首页）</option>
                            {sortedCategories.map((category) => (
                              <option key={category.id} value={category.id}>
                                {category.icon ? `${category.icon} ` : ''}{category.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <label className="flex items-center gap-2 text-sm text-white/[0.62]">
                          <input
                            type="checkbox"
                            checked={shortcut.visible}
                            onChange={(e) => updateShortcut(shortcut.id, { visible: e.target.checked })}
                            className="accent-white"
                          />
                          显示
                        </label>
                        <button
                          type="button"
                          onClick={() => removeShortcut(shortcut.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-red-500/[0.15] hover:text-red-300"
                          aria-label="删除链接"
                          title="删除链接"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>

                <div className={rowClass}>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h4 className="text-sm font-medium text-white/70">分类</h4>
                    <button
                      type="button"
                      onClick={addCategory}
                      className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.08] px-3 py-2 text-sm text-white/70 transition-colors hover:bg-white/[0.13] hover:text-white"
                    >
                      <Plus size={15} />
                      添加分类
                    </button>
                  </div>
                  <div className="space-y-2">
                    {sortedCategories.map((category) => (
                      <div key={category.id} className="grid gap-2 sm:grid-cols-[74px_minmax(0,1fr)_104px_auto]">
                        <input
                          value={category.icon}
                          onChange={(e) => updateCategory(category.id, { icon: e.target.value })}
                          placeholder="标识"
                          className={smallInputClass}
                        />
                        <input
                          value={category.name}
                          onChange={(e) => updateCategory(category.id, { name: e.target.value })}
                          className={inputClass}
                        />
                        <label className="flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-2 text-xs text-white/[0.55]">
                          <input
                            type="color"
                            value={category.backgroundColor ?? '#475569'}
                            onChange={(e) => updateCategory(category.id, { backgroundColor: e.target.value })}
                            className="h-6 w-7 flex-none rounded border-0 bg-transparent p-0"
                            aria-label={`${category.name} 背景色`}
                            title="背景色"
                          />
                          <span>底色</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => removeCategory(category.id)}
                          disabled={config.shortcutCategories.length <= 1}
                          className="flex h-10 w-10 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-red-500/[0.15] hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label="删除分类"
                          title="删除分类"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeNav === 'layout' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className={sectionTitleClass}>组件大小</h3>
                  <button
                    type="button"
	                    onClick={() => updateConfig({
	                      layout: {
	                        ...config.layout,
	                        freeItems: getDefaultFreeItems(config.shortcuts, config.shortcutCategories, config.layout),
	                      },
	                    })}
                    className="rounded-lg border border-white/10 bg-white/[0.08] px-3 py-2 text-sm text-white/70 transition-colors hover:bg-white/[0.13] hover:text-white"
                  >
                    恢复默认
                  </button>
                </div>

                <label className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white/[0.65]">
                  <span>布局编辑</span>
                  <input
                    type="checkbox"
                    checked={config.app.editMode}
                    onChange={(e) => updateConfig({ app: { ...config.app, editMode: e.target.checked } })}
                    className="h-4 w-4 accent-white"
	                  />
	                </label>

                <div className={rowClass}>
                  <h4 className="mb-3 text-sm font-medium text-white/70">链接统一尺寸</h4>
                  <label className="block space-y-2 text-sm text-white/[0.62]">
                    <span>图标模式边长</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={56}
                        max={120}
                        value={config.layout.linkIconSize}
                        onChange={(e) => updateConfig({ layout: { ...config.layout, linkIconSize: Number(e.target.value) } })}
                        className="min-w-0 flex-1 accent-white"
                      />
                      <input
                        type="number"
                        min={56}
                        max={120}
                        value={config.layout.linkIconSize}
                        onChange={(e) => updateConfig({ layout: { ...config.layout, linkIconSize: Number(e.target.value) } })}
                        className={`${smallInputClass} w-20`}
                      />
                    </div>
                  </label>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-2 text-sm text-white/[0.62]">
                      <span>卡片宽度</span>
                      <input
                        type="number"
                        min={140}
                        max={260}
                        value={config.layout.linkCardWidth}
                        onChange={(e) => updateConfig({ layout: { ...config.layout, linkCardWidth: Number(e.target.value) } })}
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-2 text-sm text-white/[0.62]">
                      <span>卡片高度</span>
                      <input
                        type="number"
                        min={52}
                        max={96}
                        value={config.layout.linkCardHeight}
                        onChange={(e) => updateConfig({ layout: { ...config.layout, linkCardHeight: Number(e.target.value) } })}
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <label className="mt-3 block space-y-2 text-sm text-white/[0.62]">
                    <span>文件夹预览边长</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={144}
                        max={260}
                        value={config.layout.folderSize}
                        onChange={(e) => updateConfig({ layout: { ...config.layout, folderSize: Math.max(144, Number(e.target.value)) } })}
                        className="min-w-0 flex-1 accent-white"
                      />
                      <input
                        type="number"
                        min={144}
                        max={260}
                        value={config.layout.folderSize}
                        onChange={(e) => updateConfig({ layout: { ...config.layout, folderSize: Math.max(144, Number(e.target.value)) } })}
                        className={`${smallInputClass} w-20`}
                      />
                    </div>
                  </label>

                  <label className="mt-3 flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white/[0.65]">
                    <span>显示文件夹名称</span>
                    <input
                      type="checkbox"
                      checked={config.layout.showFolderLabels}
                      onChange={(e) => updateConfig({ layout: { ...config.layout, showFolderLabels: e.target.checked } })}
                      className="h-4 w-4 accent-white"
                    />
                  </label>
                </div>

                <div className="space-y-3">
	                  {Object.entries(freeItems)
                    .filter(([itemId]) => itemId === 'time' || itemId === 'search')
                    .map(([itemId, item]) => (
	                    <div key={itemId} className={rowClass}>
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <h4 className="text-sm font-medium text-white/70">
                          {getLayoutLabel(itemId, config.shortcuts)}
                        </h4>
                        <span className="text-xs text-white/[0.35]">
                          {Math.round(item.width)} x {Math.round(item.height)}
                        </span>
                      </div>

                      <label className="block space-y-2 text-sm text-white/[0.62]">
                        <span>宽度</span>
                        <div className="flex items-center gap-3">
	                          <input
	                            type="range"
	                            min={itemId === 'search' ? 320 : 240}
	                            max={1100}
                            value={item.width}
                            onChange={(e) => updateFreeItem(itemId, { width: Number(e.target.value) })}
                            className="min-w-0 flex-1 accent-white"
                          />
	                          <input
	                            type="number"
	                            min={itemId === 'search' ? 320 : 240}
                            max={1100}
                            value={Math.round(item.width)}
                            onChange={(e) => updateFreeItem(itemId, { width: Number(e.target.value) })}
                            className={`${smallInputClass} w-20`}
                          />
                        </div>
                      </label>

                      <label className="mt-3 block space-y-2 text-sm text-white/[0.62]">
                        <span>高度</span>
                        <div className="flex items-center gap-3">
	                          <input
	                            type="range"
	                            min={itemId === 'search' ? 72 : 80}
	                            max={260}
                            value={item.height}
                            onChange={(e) => updateFreeItem(itemId, { height: Number(e.target.value) })}
                            className="min-w-0 flex-1 accent-white"
                          />
	                          <input
	                            type="number"
	                            min={itemId === 'search' ? 72 : 80}
	                            max={260}
                            value={Math.round(item.height)}
                            onChange={(e) => updateFreeItem(itemId, { height: Number(e.target.value) })}
                            className={`${smallInputClass} w-20`}
                          />
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeNav === 'background' && (
              <div className="space-y-5">
                <h3 className={sectionTitleClass}>背景设置</h3>

                <div className={rowClass}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-sm text-white/80">界面外观</span>
                      <span className="block text-xs text-white/[0.35]">
                        自动按纯色背景明暗切换；图片或视频可手动指定浅色或深色界面
                      </span>
                    </div>
                    <div className="flex shrink-0 rounded-lg border border-white/10 bg-white/[0.04] p-0.5">
                      {([
                        ['auto', '自动'],
                        ['light', '浅色'],
                        ['dark', '深色'],
                      ] as const satisfies readonly (readonly [ThemeMode, string])[]).map(([mode, label]) => (
                        <button
                          key={mode}
                          type="button"
                          aria-pressed={(config.app.themeMode ?? 'auto') === mode}
                          onClick={() => updateConfig({ app: { ...config.app, themeMode: mode } })}
                          className={`rounded-md px-3 py-1.5 text-xs transition-colors ${
                            (config.app.themeMode ?? 'auto') === mode
                              ? 'bg-white/[0.14] text-white'
                              : 'text-white/45 hover:bg-white/[0.07] hover:text-white/75'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={rowClass}>
                  <span className="mb-3 block text-sm font-medium text-white/70">背景类型</span>
                  <div className="flex gap-3">
                    {(['color', 'image', 'video'] as const).map((type) => (
                      <label
                        key={type}
                        className={`flex-1 cursor-pointer rounded-lg border px-4 py-3 text-center text-sm transition-colors ${
                          config.background.type === type
                            ? 'border-white/30 bg-white/[0.12] text-white'
                            : 'border-white/10 bg-white/[0.04] text-white/[0.5] hover:border-white/20 hover:text-white/[0.75]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="bgType"
                          value={type}
                          checked={config.background.type === type}
                          onChange={(e) => updateConfig({ background: { ...config.background, type: e.target.value as BackgroundConfig['type'] } })}
                          className="sr-only"
                        />
                        {type === 'color' ? '纯色' : type === 'image' ? '图片' : '视频'}
                      </label>
                    ))}
                  </div>
                </div>

                {config.background.type === 'color' && (
                  <div className={rowClass}>
                    <label className="block space-y-2 text-sm text-white/[0.62]">
                      <span>背景色</span>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={config.background.color}
                          onChange={(e) => updateBgDebounced({ color: e.target.value })}
                          className="h-10 w-12 rounded-lg border border-white/10 bg-transparent"
                        />
                        <input
                          value={config.background.color}
                          onChange={(e) => updateConfig({ background: { ...config.background, color: e.target.value } })}
                          className={inputClass}
                        />
                      </div>
                    </label>
                  </div>
                )}

                {config.background.type === 'image' && (
                  <div className="space-y-4">
                    <div className={rowClass}>
                      <span className="mb-3 block text-sm font-medium text-white/70">图片来源</span>
                      <label className="block space-y-2 text-sm text-white/[0.62]">
                        <span>图片 URL</span>
                        <input
                          value={config.background.imageUrl}
                          onChange={(e) => updateConfig({ background: { ...config.background, imageUrl: e.target.value } })}
                          placeholder="https://..."
                          className={inputClass}
                        />
                      </label>
                      <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                        <Upload size={16} className="text-white/40" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            // Revoke old blob URL to free memory
                            const oldUrl = config.background.imageUrl;
                            if (oldUrl.startsWith('blob:')) URL.revokeObjectURL(oldUrl);
                            // Use blob URL in config (lightweight, fast)
                            const blobUrl = URL.createObjectURL(file);
                            updateConfig({ background: { ...config.background, imageUrl: blobUrl } });
                            // Compress and store as Blob for instant restore
                            const img = new Image();
                            img.onload = () => {
                              const MAX = 1920;
                              let { width, height } = img;
                              if (width > MAX || height > MAX) {
                                const ratio = Math.min(MAX / width, MAX / height);
                                width = Math.round(width * ratio);
                                height = Math.round(height * ratio);
                              }
                              const canvas = document.createElement('canvas');
                              canvas.width = width;
                              canvas.height = height;
                              const ctx = canvas.getContext('2d');
                              if (ctx) ctx.drawImage(img, 0, 0, width, height);
                              canvas.toBlob((blob) => {
                                if (blob) void mediaStore.setImage(new File([blob], 'bg.jpg', { type: 'image/jpeg' }));
                              }, 'image/jpeg', 0.85);
                            };
                            img.src = blobUrl;
                            e.target.value = '';
                          }}
                          className="text-sm text-white/[0.45] file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs file:text-white/[0.65] hover:file:bg-white/20"
                        />
                      </div>
                      {config.background.imageUrl && (
                        <div className="mt-3 overflow-hidden rounded-lg border border-white/10">
                          <img
                            src={config.background.imageUrl}
                            alt=""
                            className="h-24 w-full object-cover opacity-90"
                          />
                        </div>
                      )}
                    </div>
                    <div className={rowClass}>
                      <span className="mb-3 block text-sm font-medium text-white/70">填充模式</span>
                      <div className="flex gap-2">
                        {(['cover', 'contain', 'stretch', 'center'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => updateConfig({ background: { ...config.background, fillMode: mode } })}
                            className={`rounded-lg px-3 py-2 text-xs transition-colors ${
                              config.background.fillMode === mode
                                ? 'bg-white/[0.14] text-white'
                                : 'bg-white/[0.05] text-white/[0.5] hover:bg-white/[0.09]'
                            }`}
                          >
                            {mode === 'cover' ? '裁剪' : mode === 'contain' ? '包含' : mode === 'stretch' ? '拉伸' : '居中'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {config.background.type === 'video' && (
                  <div className="space-y-4">
                    <div className={rowClass}>
                      <label className="block space-y-2 text-sm text-white/[0.62]">
                        <span>视频 URL</span>
                        <input
                          value={config.background.videoUrl}
                          onChange={(e) => updateConfig({ background: { ...config.background, videoUrl: e.target.value } })}
                          placeholder="https://..."
                          className={inputClass}
                        />
                      </label>
                      <label className="mt-3 flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                        <Upload size={14} className="text-white/40" />
                        <input
                          type="file"
                          accept="video/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const oldUrl = config.background.videoUrl;
                            if (oldUrl.startsWith('blob:')) URL.revokeObjectURL(oldUrl);
                            // Store raw Blob in IndexedDB, get blob URL instantly
                            const blobUrl = await mediaStore.setVideo(file);
                            updateConfig({ background: { ...config.background, videoUrl: blobUrl } });
                            e.target.value = '';
                          }}
                          className="text-sm text-white/[0.45] file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs file:text-white/[0.65] hover:file:bg-white/20"
                        />
                      </label>
                    </div>
                    <div className={rowClass}>
                      <span className="mb-3 block text-sm font-medium text-white/70">视频选项</span>
                      <div className="flex gap-2">
                        {(['cover', 'contain', 'stretch', 'center'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => updateConfig({ background: { ...config.background, fillMode: mode } })}
                            className={`rounded-lg px-3 py-2 text-xs transition-colors ${
                              config.background.fillMode === mode
                                ? 'bg-white/[0.14] text-white'
                                : 'bg-white/[0.05] text-white/[0.5] hover:bg-white/[0.09]'
                            }`}
                          >
                            {mode === 'cover' ? '裁剪' : mode === 'contain' ? '包含' : mode === 'stretch' ? '拉伸' : '居中'}
                          </button>
                        ))}
                      </div>
                      <div className="mt-4 space-y-3">
                        <label className="flex items-center justify-between text-sm text-white/[0.65]">
                          <span>静音</span>
                          <input
                            type="checkbox"
                            checked={config.background.videoMuted}
                            onChange={(e) => updateConfig({ background: { ...config.background, videoMuted: e.target.checked } })}
                            className="h-4 w-4 accent-white"
                          />
                        </label>
                        <label className="flex items-center justify-between text-sm text-white/[0.65]">
                          <span>循环播放</span>
                          <input
                            type="checkbox"
                            checked={config.background.videoLoop}
                            onChange={(e) => updateConfig({ background: { ...config.background, videoLoop: e.target.checked } })}
                            className="h-4 w-4 accent-white"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <label className="block space-y-2 text-sm text-white/[0.62]">
                    <span>亮度</span>
                    <input
                      type="range"
                      min={0.3}
                      max={1}
                      step={0.05}
                      defaultValue={config.background.brightness}
                      onChange={(e) => updateBgDebounced({ brightness: Number(e.target.value) })}
                      className="w-full accent-white"
                    />
                  </label>
                  <label className="block space-y-2 text-sm text-white/[0.62]">
                    <span>模糊</span>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      step={1}
                      defaultValue={config.background.blur}
                      onChange={(e) => updateBgDebounced({ blur: Number(e.target.value) })}
                      className="w-full accent-white"
                    />
                  </label>
                  <label className="block space-y-2 text-sm text-white/[0.62]">
                    <span>遮罩</span>
                    <input
                      type="range"
                      min={0}
                      max={0.8}
                      step={0.05}
                      defaultValue={config.background.maskOpacity}
                      onChange={(e) => updateBgDebounced({ maskOpacity: Number(e.target.value) })}
                      className="w-full accent-white"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeNav === 'data' && (
              <div className="space-y-4">
                <h3 className={sectionTitleClass}>数据管理</h3>
                <button
                  type="button"
                  onClick={handleExport}
                  className="flex w-full items-center gap-2 rounded-lg border border-white/10 bg-white/[0.08] px-4 py-2.5 text-sm text-white/70 transition-colors hover:bg-white/[0.13] hover:text-white"
                >
                  <Download size={16} />
                  导出配置 JSON
                </button>
                <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-4 py-2.5">
                  <Upload size={16} className="text-white/40" />
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="text-sm text-white/[0.45] file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs file:text-white/[0.65] hover:file:bg-white/20"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('确定重置所有配置到默认值？此操作不可撤销。')) {
                      useConfigStore.getState().resetToDefault();
                      void useConfigStore.getState().save();
                    }
                  }}
                  className="flex w-full items-center gap-2 rounded-lg border border-red-400/20 bg-red-500/10 px-4 py-2.5 text-sm text-red-300 transition-colors hover:bg-red-500/20"
                >
                  重置为默认配置
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
