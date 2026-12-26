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
  { id: 'web', name: '网页', icon: '🌐', backgroundColor: '#64748b', sortOrder: 0 },
  { id: 'music', name: '音乐', icon: '🎵', backgroundColor: '#b45389', sortOrder: 1 },
  { id: 'video', name: '视频', icon: '🎬', backgroundColor: '#b45353', sortOrder: 2 },
  { id: 'game', name: '游戏', icon: '🎮', backgroundColor: '#538b65', sortOrder: 3 },
  { id: 'map', name: '地图', icon: '🗺️', backgroundColor: '#53808b', sortOrder: 4 },
  { id: 'dev', name: '开发', icon: '💻', backgroundColor: '#475569', sortOrder: 5 },
  { id: 'social', name: '社交', icon: '💬', backgroundColor: '#7c6bb5', sortOrder: 6 },
  { id: 'shop', name: '购物', icon: '🛒', backgroundColor: '#b58b53', sortOrder: 7 },
];

export const DEFAULT_SHORTCUTS: Shortcut[] = [
  {
    id: 'google', name: 'Google', url: 'https://www.google.com/', icon: '/brand-icons/google.svg',
    openMode: 'new-tab', displayMode: 'icon', showLabel: true,
    sortOrder: 0,
    gridX: 0, gridY: 0, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/', icon: '/brand-icons/gemini.svg',
    openMode: 'new-tab', displayMode: 'icon', showLabel: true,
    sortOrder: 1,
    gridX: 0, gridY: 0, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/', icon: '/brand-icons/chatgpt.svg',
    openMode: 'new-tab', displayMode: 'icon', showLabel: true,
    sortOrder: 2,
    gridX: 0, gridY: 0, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 'claude', name: 'Claude', url: 'https://claude.ai/', icon: '/brand-icons/claude.svg',
    openMode: 'new-tab', displayMode: 'icon', showLabel: true,
    sortOrder: 3,
    gridX: 0, gridY: 0, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 'github', name: 'GitHub', url: 'https://github.com/', icon: '/brand-icons/github.svg',
    openMode: 'new-tab', displayMode: 'icon', showLabel: true,
    sortOrder: 4,
    gridX: 0, gridY: 0, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 'gmail', name: 'Gmail', url: 'https://mail.google.com/', icon: '/brand-icons/gmail.svg',
    openMode: 'new-tab', displayMode: 'icon', showLabel: true,
    sortOrder: 5,
    gridX: 0, gridY: 0, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 'qq-mail', name: 'QQ邮箱', url: 'https://mail.qq.com/', icon: '/brand-icons/qq-mail.svg',
    openMode: 'new-tab', displayMode: 'icon', showLabel: true,
    sortOrder: 6,
    gridX: 0, gridY: 0, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 'netease-mail', name: '网易邮箱', url: 'https://mail.163.com/', icon: '/brand-icons/netease-mail.svg',
    openMode: 'new-tab', displayMode: 'icon', showLabel: true,
    sortOrder: 7,
    gridX: 0, gridY: 0, gridW: 3, gridH: 3, locked: false, visible: true,
  },
  {
    id: 'google-translate', name: 'Google 翻译', url: 'https://translate.google.com/', icon: '/brand-icons/google-translate.svg',
    openMode: 'new-tab', displayMode: 'icon', showLabel: true,
    sortOrder: 8,
    gridX: 0, gridY: 0, gridW: 3, gridH: 3, locked: false, visible: true,
  },
];
