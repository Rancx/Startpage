# Multi-Engine Search Suggestions — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搜索联想从硬编码 Google 改为跟随当前搜索引擎，内置已知 suggest URL 映射表自动匹配，未匹配时回退 Google。

**Architecture:** `SearchEngine` 类型新增可选 `suggestUrl` 字段。`KNOWN_SUGGEST_URLS` 映射表按域名关键字匹配。`normalizeSearchEngines` 加载配置时自动填充。`useSearch` 改用当前引擎的 suggestUrl，无则回退 Google。JSONP 机制不变，响应解析通用化。

**Tech Stack:** React 18 + TypeScript 5 + Zustand

**Files to modify:**
- `src/types/search.ts` — 新增 suggestUrl 字段 + KNOWN_SUGGEST_URLS
- `src/stores/configStore.ts` — normalizeSearchEngines 扩展
- `src/modules/search/useSearch.ts` — 动态 suggest URL + 通用解析

---

### Task 1: 扩展 SearchEngine 类型和内置映射表

**Files:**
- Modify: `src/types/search.ts`

- [ ] **Step 1: 添加 suggestUrl 字段和 KNOWN_SUGGEST_URLS 映射**

在 `SearchEngine` 接口添加 `suggestUrl?: string`，新增 `KNOWN_SUGGEST_URLS` 常量，并给 `DEFAULT_SEARCH_ENGINES` 预填 suggestUrl。

```ts
// 在 SearchEngine 接口中添加:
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

// 在 DEFAULT_SEARCH_ENGINES 之前新增:
export const KNOWN_SUGGEST_URLS: Record<string, string> = {
  'google.com': 'https://suggestqueries.google.com/complete/search?client=chrome&q={query}',
  'bing.com': 'https://api.bing.com/osjson.aspx?query={query}',
  'duckduckgo.com': 'https://duckduckgo.com/ac/?q={query}&type=list',
  'yahoo.com': 'https://search.yahoo.com/sugg/gossip/gossip-us-ura/?output=jsonp&command={query}',
  'baidu.com': 'https://suggestion.baidu.com/su?wd={query}',
  'yandex.com': 'https://suggest.yandex.com/suggest-ff.cgi?part={query}',
};

// 修改 DEFAULT_SEARCH_ENGINES，每个引擎添加 suggestUrl:
export const DEFAULT_SEARCH_ENGINES: SearchEngine[] = [
  {
    id: 'google', name: 'Google', icon: 'G',
    templateUrl: 'https://www.google.com/search?q={query}',
    suggestUrl: 'https://suggestqueries.google.com/complete/search?client=chrome&q={query}',
    category: '通用搜索', enabled: true, isDefault: true,
    showInQuickSwitch: true, sortOrder: 0,
  },
  {
    id: 'bing', name: 'Bing', icon: 'B',
    templateUrl: 'https://www.bing.com/search?q={query}',
    suggestUrl: 'https://api.bing.com/osjson.aspx?query={query}',
    category: '通用搜索', enabled: true, isDefault: false,
    showInQuickSwitch: true, sortOrder: 1,
  },
  {
    id: 'yandex', name: 'Yandex', icon: 'Y',
    templateUrl: 'https://yandex.com/search/?text={query}',
    suggestUrl: 'https://suggest.yandex.com/suggest-ff.cgi?part={query}',
    category: '通用搜索', enabled: true, isDefault: false,
    showInQuickSwitch: true, sortOrder: 2,
  },
];
```

- [ ] **Step 2: TypeScript 类型检查**

```bash
npx tsc --noEmit
```
Expected: 零错误。

- [ ] **Step 3: Commit**

```bash
git add src/types/search.ts
git commit -m "feat: add suggestUrl field and KNOWN_SUGGEST_URLS map to SearchEngine type"
```

---

### Task 2: normalizeSearchEngines 自动匹配 suggestUrl

**Files:**
- Modify: `src/stores/configStore.ts:12-18`

- [ ] **Step 1: 扩展 normalizeSearchEngines 函数**

在 normalizeSearchEngines 中添加自动匹配逻辑：对没有 suggestUrl 的引擎，从 templateUrl 提取域名匹配 KNOWN_SUGGEST_URLS。

```ts
import { KNOWN_SUGGEST_URLS } from '../types/search';

function matchSuggestUrl(templateUrl: string): string | undefined {
  try {
    const hostname = new URL(templateUrl).hostname;
    for (const [key, url] of Object.entries(KNOWN_SUGGEST_URLS)) {
      if (hostname.includes(key)) return url;
    }
  } catch {
    // invalid URL, ignore
  }
  return undefined;
}

function normalizeSearchEngines(engines: SearchEngine[]): SearchEngine[] {
  return engines.map((engine) => {
    let normalized = engine;

    // fix default engine icons
    if (engine.id === 'google' && (engine.icon === '🔍' || engine.icon === '')) normalized = { ...normalized, icon: 'G' };
    if (engine.id === 'bing' && (engine.icon === '🔎' || engine.icon === '')) normalized = { ...normalized, icon: 'B' };
    if (engine.id === 'yandex' && (engine.icon === '🔍' || engine.icon === '')) normalized = { ...normalized, icon: 'Y' };

    // auto-fill suggestUrl
    if (!normalized.suggestUrl) {
      normalized = { ...normalized, suggestUrl: matchSuggestUrl(normalized.templateUrl) };
    }

    return normalized;
  });
}
```

- [ ] **Step 2: TypeScript 类型检查**

```bash
npx tsc --noEmit
```
Expected: 零错误。

- [ ] **Step 3: Commit**

```bash
git add src/stores/configStore.ts
git commit -m "feat: auto-match suggestUrl from KNOWN_SUGGEST_URLS in normalizeSearchEngines"
```

---

### Task 3: useSearch 改用动态 suggest URL + 回退

**Files:**
- Modify: `src/modules/search/useSearch.ts`

- [ ] **Step 1: 重构 suggest URL 获取逻辑**

将硬编码的 Google suggest URL 替换为动态获取逻辑，按 activeEngine.suggestUrl → Google fallback 的优先级。

```ts
import { KNOWN_SUGGEST_URLS } from '../../types/search';

// 在 useSearch hook 内部，useEffect 之前添加:
const suggestUrl = activeEngine?.suggestUrl || KNOWN_SUGGEST_URLS['google.com'];

// 修改 useEffect 中的 script.src 行:
// 旧: script.src = `https://suggestqueries.google.com/complete/search?client=chrome&q=${encodeURIComponent(query.trim())}&jsonp=${callbackName}`;
// 新:
script.src = suggestUrl
  .replace('{query}', encodeURIComponent(query.trim()))
  + (suggestUrl.includes('?') ? '&' : '?')
  + `jsonp=${callbackName}`;
```

同时通用化响应解析，兼容多种响应格式：

```ts
// 旧: 仅处理 data[1] 是 string[]
// 新: 通用解析，兼容 string[] 和 [string][] 格式
const extractSuggestions = (data: unknown): string[] => {
  if (Array.isArray(data) && Array.isArray(data[1])) {
    return data[1]
      .map((item: unknown) => (typeof item === 'string' ? item : Array.isArray(item) ? String(item[0] ?? '') : ''))
      .filter((s: string) => s.length > 0)
      .slice(0, 8);
  }
  return [];
};
```

- [ ] **Step 2: TypeScript 检查 + Web 构建验证**

```bash
npx tsc --noEmit && npm run build:web
```
Expected: 零类型错误，web 构建成功。

- [ ] **Step 3: Commit**

```bash
git add src/modules/search/useSearch.ts
git commit -m "feat: use active engine suggestUrl with Google fallback in useSearch"
```

---

### Task 4: 扩展构建验证

**Files:** 无变更，仅验证。

- [ ] **Step 1: 全构建验证**

```bash
npx tsc --noEmit && npm run build:web && npm run build:ext
```
Expected: 三个命令全部通过，无错误。

- [ ] **Step 2: 功能验证**

启动 dev server (`npm run dev`)，在浏览器中验证：
1. 默认 Google 引擎 → 输入 "hello" → 应出现 Google 联想建议
2. 切换到 Bing → 输入 "hello" → 应出现 Bing 联想建议
3. 添加一个自定义引擎（URL 含 `google.com`）→ 应自动匹配 Google suggest URL
4. 添加一个完全未知域名引擎（如 `https://search.example.com/?q={query}`）→ 无 suggestUrl，回退 Google 联想

- [ ] **Step 3: Commit（如有微调）**

如有小修小补，提交修正 commit。
