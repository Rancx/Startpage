import type { Shortcut } from '../../types/shortcut';

export interface NewShortcutInput {
  url: string;
  name?: string;
  categoryId?: string;
}

export type NewShortcutResult =
  | { ok: true; shortcut: Shortcut }
  | { ok: false; error: string };

const KNOWN_NAMES: Record<string, string> = {
  google: 'Google',
  gemini: 'Gemini',
  chatgpt: 'ChatGPT',
  openai: 'OpenAI',
  claude: 'Claude',
  github: 'GitHub',
  gitlab: 'GitLab',
  gmail: 'Gmail',
  youtube: 'YouTube',
  bilibili: 'Bilibili',
  zhihu: '知乎',
  baidu: '百度',
  taobao: '淘宝',
  jd: '京东',
  notion: 'Notion',
  figma: 'Figma',
  reddit: 'Reddit',
  wikipedia: 'Wikipedia',
};
const GENERIC_SUBDOMAINS = new Set(['www', 'mail', 'm', 'app', 'docs', 'drive', 'calendar', 'maps', 'music']);

export function normalizeShortcutUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value || /\s/.test(value)) return null;

  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(value);
  const candidate = hasScheme ? value : `https://${value.replace(/^\/+/, '')}`;
  try {
    const url = new URL(candidate);
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) return null;
    const hostname = url.hostname;
    const isLocalhost = hostname === 'localhost';
    const isIpv6 = hostname.startsWith('[') && hostname.endsWith(']');
    const isDomain = /^(?=.{1,253}$)(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(hostname);
    if (!isLocalhost && !isIpv6 && !isDomain) return null;
    return url.href;
  } catch {
    return null;
  }
}

function comparableUrl(value: string) {
  return normalizeShortcutUrl(value)?.toLowerCase() ?? value.trim().toLowerCase();
}

export function deriveShortcutName(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./i, '');
    if (!hostname || hostname === 'localhost' || /^[\d.]+$/.test(hostname) || hostname.includes(':')) {
      return hostname || '新链接';
    }

    const labels = hostname.split('.');
    const firstLabel = labels[0]?.toLowerCase() ?? '';
    const preferredLabel = GENERIC_SUBDOMAINS.has(firstLabel) && labels.length > 2
      ? labels[1]
      : labels[0];
    const label = preferredLabel?.toLowerCase() ?? '';
    return (KNOWN_NAMES[label]
      ?? label.split(/[-_]+/).filter(Boolean).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' '))
      || hostname;
  } catch {
    return '新链接';
  }
}

export function createShortcutId() {
  return `link-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createShortcutFromInput(
  input: NewShortcutInput,
  options: { id: string; sortOrder: number; existing: Shortcut[] }
): NewShortcutResult {
  if (!input.url.trim()) return { ok: false, error: '请先粘贴或输入网址。' };

  const url = normalizeShortcutUrl(input.url);
  if (!url) return { ok: false, error: '网址格式不正确，请输入类似 github.com 或 https://example.com 的地址。' };

  if (options.existing.some((shortcut) => comparableUrl(shortcut.url) === comparableUrl(url))) {
    return { ok: false, error: '这个链接已经添加过了，无需重复添加。' };
  }

  const name = input.name?.trim().slice(0, 80) || deriveShortcutName(url);
  return {
    ok: true,
    shortcut: {
      id: options.id,
      name,
      url,
      icon: '',
      categoryId: input.categoryId?.trim() || undefined,
      openMode: 'new-tab',
      displayMode: 'icon',
      showLabel: true,
      sortOrder: options.sortOrder,
      gridX: 0,
      gridY: 0,
      gridW: 3,
      gridH: 3,
      locked: false,
      visible: true,
    },
  };
}
