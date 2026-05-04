export type OpenMode = 'new-tab' | 'same-tab';
export type ShortcutDisplayMode = 'icon' | 'card';

export interface Shortcut {
  id: string;
  name: string;
  url: string;
  icon: string;
  categoryId?: string;
  openMode: OpenMode;
  displayMode: ShortcutDisplayMode;
  showLabel: boolean;
  sortOrder: number;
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
  backgroundColor?: string;
  sortOrder: number;
}

export const DEFAULT_SHORTCUT_CATEGORIES: ShortcutCategory[] = [
  { id: 'web', name: '网页', icon: '🌐', backgroundColor: '#4f46e5', sortOrder: 0 },
  { id: 'music', name: '音乐', icon: '🎵', backgroundColor: '#db2777', sortOrder: 1 },
  { id: 'video', name: '视频', icon: '🎬', backgroundColor: '#dc2626', sortOrder: 2 },
  { id: 'game', name: '游戏', icon: '🎮', backgroundColor: '#16a34a', sortOrder: 3 },
  { id: 'map', name: '地图', icon: '🗺️', backgroundColor: '#0891b2', sortOrder: 4 },
  { id: 'dev', name: '开发', icon: '💻', backgroundColor: '#475569', sortOrder: 5 },
  { id: 'social', name: '社交', icon: '💬', backgroundColor: '#7c3aed', sortOrder: 6 },
  { id: 'shop', name: '购物', icon: '🛒', backgroundColor: '#ea580c', sortOrder: 7 },
];

export const DEFAULT_SHORTCUTS: Shortcut[] = [
  {
    id: 's1', name: 'GitHub', url: 'https://github.com', icon: '',
    categoryId: 'dev', openMode: 'new-tab', displayMode: 'card', showLabel: true,
    sortOrder: 0,
    gridX: 1, gridY: 12, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 's2', name: 'YouTube', url: 'https://youtube.com', icon: '',
    categoryId: 'video', openMode: 'new-tab', displayMode: 'card', showLabel: true,
    sortOrder: 1,
    gridX: 5, gridY: 12, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 's3', name: 'Gmail', url: 'https://mail.google.com', icon: '',
    categoryId: 'web', openMode: 'new-tab', displayMode: 'card', showLabel: true,
    sortOrder: 2,
    gridX: 9, gridY: 12, gridW: 3, gridH: 3, locked: false, visible: true,
  },
];
