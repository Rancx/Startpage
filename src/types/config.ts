import { LayoutConfig, DEFAULT_LAYOUT_CONFIG } from './layout';
import { SearchEngine, DEFAULT_SEARCH_ENGINES } from './search';
import { Shortcut, ShortcutCategory, DEFAULT_SHORTCUTS, DEFAULT_SHORTCUT_CATEGORIES } from './shortcut';
import { BackgroundConfig, DEFAULT_BACKGROUND } from './background';

export type ThemeMode = 'auto' | 'light' | 'dark';

export interface ClockConfig {
  showSeconds: boolean;
  showDate: boolean;
  showWeekday: boolean;
  showLunarDate: boolean;
  fontSize: number;
  dateFontSize: number;
  fontFamily: string;
  fontWeight: number;
  color: string;
  hour24: boolean;
  customFonts: FontOption[];
}

export interface FontOption {
  id: string;
  name: string;
  family: string;
}

export const DEFAULT_CLOCK: ClockConfig = {
  showSeconds: true, showDate: true, showWeekday: true, showLunarDate: true,
  fontSize: 88,
  dateFontSize: 15,
  fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI Variable", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
  fontWeight: 600,
  color: '#1c2d49',
  hour24: true,
  customFonts: [],
};

export interface AppConfig {
  version: string;
  lowPerformanceMode: boolean;
  editMode: boolean;
  language: string;
  searchHistory: string[];
  showSearchButton: boolean;
  searchColor: string;
  pageTitle: string;
  themeMode: ThemeMode;
}

export const DEFAULT_APP: AppConfig = {
  version: '1.0.0', lowPerformanceMode: false,
  editMode: false, language: 'zh-CN',
  searchHistory: [],
  showSearchButton: false,
  searchColor: '#1c2d49',
  pageTitle: 'StartPage',
  themeMode: 'auto',
};

export interface FullConfig {
  version: string;
  exportedAt: string;
  app: AppConfig;
  layout: LayoutConfig;
  clock: ClockConfig;
  searchEngines: SearchEngine[];
  activeEngineId: string;
  shortcuts: Shortcut[];
  shortcutCategories: ShortcutCategory[];
  background: BackgroundConfig;
}

export function createDefaultConfig(): FullConfig {
  return {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    app: DEFAULT_APP,
    layout: DEFAULT_LAYOUT_CONFIG,
    clock: DEFAULT_CLOCK,
    searchEngines: DEFAULT_SEARCH_ENGINES,
    activeEngineId: 'google',
    shortcuts: DEFAULT_SHORTCUTS,
    shortcutCategories: DEFAULT_SHORTCUT_CATEGORIES,
    background: DEFAULT_BACKGROUND,
  };
}
