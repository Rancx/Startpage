export type OpenMode = 'new-tab' | 'same-tab';

export interface Shortcut {
  id: string;
  name: string;
  url: string;
  icon: string;
  categoryId?: string;
  openMode: OpenMode;
  showLabel: boolean;
  gridX: number;
  gridY: number;
  gridW: number;
  gridH: number;
  locked: boolean;
  visible: boolean;
}

export interface ShortcutCategory {
  id: string;
  name: string;
  icon: string;
  sortOrder: number;
}

export const DEFAULT_SHORTCUT_CATEGORIES: ShortcutCategory[] = [
  { id: 'web', name: '网页', icon: '🌐', sortOrder: 0 },
  { id: 'music', name: '音乐', icon: '🎵', sortOrder: 1 },
  { id: 'video', name: '视频', icon: '🎬', sortOrder: 2 },
  { id: 'game', name: '游戏', icon: '🎮', sortOrder: 3 },
  { id: 'map', name: '地图', icon: '🗺️', sortOrder: 4 },
  { id: 'dev', name: '开发', icon: '💻', sortOrder: 5 },
  { id: 'social', name: '社交', icon: '💬', sortOrder: 6 },
  { id: 'shop', name: '购物', icon: '🛒', sortOrder: 7 },
];

export const DEFAULT_SHORTCUTS: Shortcut[] = [
  {
    id: 's1', name: 'GitHub', url: 'https://github.com', icon: '',
    categoryId: 'dev', openMode: 'new-tab', showLabel: true,
    gridX: 1, gridY: 12, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 's2', name: 'YouTube', url: 'https://youtube.com', icon: '',
    categoryId: 'video', openMode: 'new-tab', showLabel: true,
    gridX: 5, gridY: 12, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 's3', name: 'Gmail', url: 'https://mail.google.com', icon: '',
    categoryId: 'web', openMode: 'new-tab', showLabel: true,
    gridX: 9, gridY: 12, gridW: 3, gridH: 3, locked: false, visible: true,
  },
];
