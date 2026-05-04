export interface SearchEngine {
  id: string;
  name: string;
  icon: string;
  templateUrl: string;
  suggestUrl?: string;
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

export const KNOWN_SUGGEST_URLS: Record<string, string> = {
  'google.com': 'https://suggestqueries.google.com/complete/search?client=chrome&q={query}&jsonp={callback}',
  'bing.com': 'https://api.bing.com/osjson.aspx?query={query}&JsonType=callback&JsonCallback={callback}',
  'duckduckgo.com': 'https://duckduckgo.com/ac/?q={query}&type=list&callback={callback}',
  'yahoo.com': 'https://search.yahoo.com/sugg/gossip/gossip-us-ura/?output=jsonp&command={query}&callback={callback}',
  'baidu.com': 'https://suggestion.baidu.com/su?wd={query}&cb={callback}',
  'yandex.com': 'https://suggest.yandex.com/suggest-ff.cgi?part={query}&callback={callback}',
};

export const DEFAULT_SEARCH_ENGINES: SearchEngine[] = [
  {
    id: 'google', name: 'Google', icon: 'G',
    templateUrl: 'https://www.google.com/search?q={query}',
    suggestUrl: 'https://suggestqueries.google.com/complete/search?client=chrome&q={query}&jsonp={callback}',
    category: '通用搜索', enabled: true, isDefault: true,
    showInQuickSwitch: true, sortOrder: 0,
  },
  {
    id: 'bing', name: 'Bing', icon: 'B',
    templateUrl: 'https://www.bing.com/search?q={query}',
    suggestUrl: 'https://api.bing.com/osjson.aspx?query={query}&JsonType=callback&JsonCallback={callback}',
    category: '通用搜索', enabled: true, isDefault: false,
    showInQuickSwitch: true, sortOrder: 1,
  },
  {
    id: 'yandex', name: 'Yandex', icon: 'Y',
    templateUrl: 'https://yandex.com/search/?text={query}',
    suggestUrl: 'https://suggest.yandex.com/suggest-ff.cgi?part={query}&callback={callback}',
    category: '通用搜索', enabled: true, isDefault: false,
    showInQuickSwitch: true, sortOrder: 2,
  },
];

export const SEARCH_CATEGORIES = [
  '通用搜索', '图片搜索', '学术搜索', '视频搜索', 'AI 搜索', '开发搜索',
];
