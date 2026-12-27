import { create } from 'zustand';
import { FullConfig, createDefaultConfig } from '../types/config';
import type { SearchEngine } from '../types/search';
import { KNOWN_SUGGEST_URLS } from '../types/search';
import type { Shortcut, ShortcutCategory } from '../types/shortcut';
import { mergeFreeItems } from '../modules/layout/freeLayout';
import { createShortcutFromInput, createShortcutId, type NewShortcutInput, type NewShortcutResult } from '../modules/shortcuts/newShortcut';
import { getStorage } from '../services/storage';
import { mediaStore } from '../services/mediaStore';

const STORAGE_KEY = 'app-config';
const FAST_BOOT_KEY = 'startpage:fastboot';
const MIN_FOLDER_PREVIEW_SIZE = 144;
const FALLBACK_CATEGORY_COLORS = ['#64748b', '#b45389', '#b45353', '#538b65', '#53808b', '#475569', '#7c6bb5', '#b58b53'];
const LEGACY_CATEGORY_COLORS = new Set(['#4f46e5', '#db2777', '#dc2626', '#16a34a', '#0891b2', '#7c3aed', '#ea580c']);

function matchSuggestUrl(templateUrl: string): string | undefined {
  try {
    const hostname = new URL(templateUrl).hostname;
    for (const [key, url] of Object.entries(KNOWN_SUGGEST_URLS)) {
      if (hostname.includes(key)) return url;
    }
  } catch { /* invalid URL */ }
  return undefined;
}

function normalizeSearchEngines(engines: SearchEngine[]): SearchEngine[] {
  return engines.map((engine) => {
    let normalized = engine;
    if (engine.id === 'google' && (engine.icon === '🔍' || engine.icon === '')) normalized = { ...normalized, icon: 'G' };
    if (engine.id === 'bing' && (engine.icon === '🔎' || engine.icon === '')) normalized = { ...normalized, icon: 'B' };
    if (engine.id === 'yandex' && (engine.icon === '🔍' || engine.icon === '')) normalized = { ...normalized, icon: 'Y' };
    if (!normalized.suggestUrl) {
      normalized = { ...normalized, suggestUrl: matchSuggestUrl(normalized.templateUrl) };
    }
    return normalized;
  });
}

function normalizeShortcuts(shortcuts: Shortcut[]): Shortcut[] {
  return shortcuts.map((shortcut, index) => ({
    ...shortcut,
    displayMode: shortcut.displayMode ?? (shortcut.showLabel === false ? 'icon' : 'card'),
    sortOrder: shortcut.sortOrder ?? index,
  }));
}

function normalizeShortcutCategories(
  categories: ShortcutCategory[],
  defaultCategories: ShortcutCategory[]
): ShortcutCategory[] {
  return categories.map((category, index) => {
    const needsMigration = category.backgroundColor && LEGACY_CATEGORY_COLORS.has(category.backgroundColor);
    const resolvedColor = needsMigration
      ? (defaultCategories.find((item) => item.id === category.id)?.backgroundColor
        ?? FALLBACK_CATEGORY_COLORS[index % FALLBACK_CATEGORY_COLORS.length])
      : (category.backgroundColor
        ?? defaultCategories.find((item) => item.id === category.id)?.backgroundColor
        ?? FALLBACK_CATEGORY_COLORS[index % FALLBACK_CATEGORY_COLORS.length]);
    return { ...category, backgroundColor: resolvedColor };
  });
}

function mergeConfig(saved?: Partial<FullConfig>): FullConfig {
  const defaults = createDefaultConfig();
  if (!saved) return defaults;

  const shortcuts = normalizeShortcuts(saved.shortcuts ?? defaults.shortcuts);
  const layout = {
    ...defaults.layout,
    ...saved.layout,
    folderSize: Math.max(saved.layout?.folderSize ?? defaults.layout.folderSize, MIN_FOLDER_PREVIEW_SIZE),
  };
  const shortcutCategories = normalizeShortcutCategories(
    saved.shortcutCategories ?? defaults.shortcutCategories,
    defaults.shortcutCategories
  );

  return {
    ...defaults,
    ...saved,
    app: { ...defaults.app, ...saved.app, searchHistory: saved.app?.searchHistory ?? defaults.app.searchHistory },
    layout: { ...layout, freeItems: mergeFreeItems(shortcuts, shortcutCategories, layout, saved.layout?.freeItems) },
    clock: { ...defaults.clock, ...saved.clock },
    searchEngines: normalizeSearchEngines(saved.searchEngines ?? defaults.searchEngines),
    shortcuts,
    shortcutCategories,
    background: { ...defaults.background, ...saved.background },
  };
}

// Synchronous config read for instant page render — no flash, no loading
function readFastBoot(): FullConfig | null {
  try {
    const raw = localStorage.getItem(FAST_BOOT_KEY);
    if (raw) return mergeConfig(JSON.parse(raw));
  } catch { /* corrupted */ }
  return null;
}

function writeFastBoot(config: FullConfig) {
  // Strip blob URLs before caching
  const snapshot = { ...config };
  const bg = snapshot.background;
  if (bg.imageUrl.startsWith('blob:')) {
    snapshot.background = { ...bg, imageUrl: '' };
  }
  if (bg.videoUrl.startsWith('blob:')) {
    snapshot.background = { ...(snapshot.background), videoUrl: '' };
  }
  try { localStorage.setItem(FAST_BOOT_KEY, JSON.stringify(snapshot)); } catch { /* quota */ }
}

interface ConfigState {
  config: FullConfig;
  load: () => Promise<void>;
  save: () => Promise<void>;
  updateConfig: (patch: Partial<FullConfig>) => void;
  resetToDefault: () => void;
  importConfig: (json: string) => Promise<boolean>;
  exportConfig: () => Promise<string>;
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  addShortcut: (input: NewShortcutInput) => NewShortcutResult;
}

let autoSaveTimer: ReturnType<typeof setTimeout> | null = null;

// Initialize with last-known config from localStorage — instant render
const initialConfig = readFastBoot() || createDefaultConfig();

export const useConfigStore = create<ConfigState>((set, get) => ({
  config: initialConfig,

  load: async () => {
    const storage = getStorage();
    const [saved, { videoUrl, imageUrl }] = await Promise.all([
      storage.get<FullConfig>(STORAGE_KEY),
      mediaStore.restore(),
    ]);

    if (saved) {
      const merged = mergeConfig(saved);
      // Restore blob URLs from IndexedDB blobs
      const bg = merged.background;
      if (bg.type === 'image' && imageUrl && !bg.imageUrl) {
        merged.background = { ...bg, imageUrl };
      }
      if (bg.type === 'video' && videoUrl && !bg.videoUrl) {
        merged.background = { ...merged.background, videoUrl };
      }
      set({ config: merged });
      writeFastBoot(merged);
    }
  },

  save: async () => {
    const config = get().config;
    // Strip blob URLs — base64 lives in mediaStore
    const toSave = { ...config };
    const bg = toSave.background;
    if (bg.imageUrl.startsWith('blob:')) {
      toSave.background = { ...bg, imageUrl: '' };
    }
    if (bg.videoUrl.startsWith('blob:')) {
      toSave.background = { ...(toSave.background), videoUrl: '' };
    }
    await getStorage().set(STORAGE_KEY, toSave);
    writeFastBoot(config);
  },

  updateConfig: (patch) => {
    set((state) => ({ config: { ...state.config, ...patch } }));
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => { void get().save(); }, 500);
  },

  resetToDefault: () => {
    const defaults = createDefaultConfig();
    set({ config: defaults });
    writeFastBoot(defaults);
  },

  importConfig: async (json) => {
    try {
      const data = JSON.parse(json);
      if (!data.version) return false;
      if (data._media) {
        await mediaStore.importMedia(data._media);
        delete data._media;
      }
      set({ config: mergeConfig(data) });
      await get().save();
      return true;
    } catch { return false; }
  },

  exportConfig: async () => {
    const config = get().config;
    const media = await mediaStore.exportMedia();
    const exportData: Record<string, unknown> = { ...config, exportedAt: new Date().toISOString() };
    const bg = exportData.background as Record<string, unknown>;
    if (bg.imageUrl && String(bg.imageUrl).startsWith('blob:')) {
      bg.imageUrl = media.image || '';
    }
    if (bg.videoUrl && String(bg.videoUrl).startsWith('blob:')) {
      bg.videoUrl = media.video || '';
    }
    if (media.image || media.video) {
      exportData._media = media;
    }
    return JSON.stringify(exportData, null, 2);
  },

  addSearchHistory: (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    set((state) => {
      const history = state.config.app.searchHistory ?? [];
      const filtered = history.filter((item) => item !== trimmed);
      const next = [trimmed, ...filtered].slice(0, 20);
      return { config: { ...state.config, app: { ...state.config.app, searchHistory: next } } };
    });
    void get().save();
  },

  clearSearchHistory: () => {
    set((state) => ({
      config: { ...state.config, app: { ...state.config.app, searchHistory: [] } },
    }));
    void get().save();
  },

  addShortcut: (input) => {
    const config = get().config;
    const nextSortOrder = config.shortcuts.reduce((highest, shortcut) => Math.max(highest, shortcut.sortOrder), -1) + 1;
    const result = createShortcutFromInput(input, {
      id: createShortcutId(),
      sortOrder: nextSortOrder,
      existing: config.shortcuts,
    });
    if (!result.ok) return result;

    get().updateConfig({ shortcuts: [...config.shortcuts, result.shortcut] });
    return result;
  },
}));
