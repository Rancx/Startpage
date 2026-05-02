export interface SearchEngine {
  id: string;
  name: string;
  icon: string;
  templateUrl: string;
  category: string;
  enabled: boolean;
  isDefault: boolean;
  showInQuickSwitch: boolean;
  sortOrder: number;
}

export interface SearchConfig {
  engines: SearchEngine[];
  activeEngineId: string;
  width: number;
  height: number;
  borderRadius: number;
  opacity: number;
  showIcon: boolean;
  showButton: boolean;
  showPlaceholder: boolean;
  glassEffect: boolean;
}

export const DEFAULT_SEARCH_ENGINES: SearchEngine[] = [
  {
    id: 'google', name: 'Google', icon: '🔍',
    templateUrl: 'https://www.google.com/search?q={query}',
    category: '通用搜索', enabled: true, isDefault: true,
    showInQuickSwitch: true, sortOrder: 0,
  },
  {
    id: 'bing', name: 'Bing', icon: '🔎',
    templateUrl: 'https://www.bing.com/search?q={query}',
    category: '通用搜索', enabled: true, isDefault: false,
    showInQuickSwitch: true, sortOrder: 1,
  },
  {
    id: 'yandex', name: 'Yandex', icon: '🔍',
    templateUrl: 'https://yandex.com/search/?text={query}',
    category: '通用搜索', enabled: true, isDefault: false,
    showInQuickSwitch: true, sortOrder: 2,
  },
];

export const SEARCH_CATEGORIES = [
  '通用搜索', '图片搜索', '学术搜索', '视频搜索', 'AI 搜索', '开发搜索',
];
