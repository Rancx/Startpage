import { LayoutConfig, DEFAULT_LAYOUT_CONFIG } from './layout';
import { SearchEngine, DEFAULT_SEARCH_ENGINES } from './search';
import { Shortcut, ShortcutCategory, DEFAULT_SHORTCUTS, DEFAULT_SHORTCUT_CATEGORIES } from './shortcut';
import { WidgetInstance, DEFAULT_WIDGETS } from './widget';
import { BackgroundConfig, ParticleConfig, DEFAULT_BACKGROUND, DEFAULT_PARTICLE } from './background';

export interface ClockConfig {
  showSeconds: boolean;
  showDate: boolean;
  showWeekday: boolean;
  fontSize: number;
  color: string;
  hour24: boolean;
}

export const DEFAULT_CLOCK: ClockConfig = {
  showSeconds: true, showDate: true, showWeekday: true,
  fontSize: 72, color: '#ffffff', hour24: true,
};

export interface AppConfig {
  version: string;
  lowPerformanceMode: boolean;
  editMode: boolean;
  language: string;
}

export const DEFAULT_APP: AppConfig = {
  version: '1.0.0', lowPerformanceMode: false,
  editMode: false, language: 'zh-CN',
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
  widgets: WidgetInstance[];
  background: BackgroundConfig;
  particle: ParticleConfig;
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
    widgets: DEFAULT_WIDGETS,
    background: DEFAULT_BACKGROUND,
    particle: DEFAULT_PARTICLE,
  };
}
