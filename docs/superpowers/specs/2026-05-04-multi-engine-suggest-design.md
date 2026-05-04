# Multi-Engine Search Suggestions — Design

> 2026-05-04 | Status: approved

## Goal

搜索联想从硬编码 Google Suggest 改为跟随当前激活搜索引擎，用户添加自定义引擎后自动匹配已知 suggest API，未匹配时回退默认引擎的联想。

## Data Model

### SearchEngine.suggestUrl (new optional field)

```ts
interface SearchEngine {
  // ... existing fields
  suggestUrl?: string;  // {query} placeholder, e.g. "https://...?q={query}"
}
```

### Known Suggest URL Map

维护在 `src/types/search.ts`，域名关键字 → suggest URL 模板：

| Domain | Suggest URL |
|--------|-------------|
| google.com | `https://suggestqueries.google.com/complete/search?client=chrome&q={query}` |
| bing.com | `https://api.bing.com/osjson.aspx?query={query}` |
| duckduckgo.com | `https://duckduckgo.com/ac/?q={query}&type=list` |
| yahoo.com | `https://search.yahoo.com/sugg/gossip/gossip-us-ura/?output=jsonp&command={query}` |
| baidu.com | `https://suggestion.baidu.com/su?wd={query}` |
| yandex.com | `https://suggest.yandex.com/suggest-ff.cgi?part={query}` |

### Default Engines

google/bing/yandex 默认引擎构造时自带 suggestUrl，不依赖运行时匹配。

## Auto-Fill Logic (configStore.ts)

`normalizeSearchEngines` 扩展：
1. 对每个引擎，若 `suggestUrl` 为空，从 `templateUrl` 提取域名
2. 在 KNOWN_SUGGEST_URLS 中匹配（域名包含关键字即命中）
3. 命中则自动填充，未命中保持 undefined

## Suggest Request Logic (useSearch.ts)

按优先级取 suggest URL：

1. `activeEngine.suggestUrl` — 当前引擎有则用
2. `KNOWN_SUGGEST_URLS['google.com']` — 回退到 Google

JSONP script 注入机制不变（280ms 防抖、自动清理），响应解析改为通用格式：
- 预期 `[query_string, [...suggestions]]`
- 从 `data[1]` 取建议数组，截取前 8 条

容错：请求失败（onerror / 超时）静默回退，下拉仅展示搜索历史。

## Settings UI

suggestUrl 不在设置面板中暴露，完全自动管理，用户无感知。

## Files Touched

- `src/types/search.ts` — 新增 suggestUrl 字段 + KNOWN_SUGGEST_URLS 映射
- `src/stores/configStore.ts` — normalizeSearchEngines 扩展自动匹配逻辑
- `src/modules/search/useSearch.ts` — 改用 activeEngine.suggestUrl + 回退 + 通用解析

## Edge Cases

- 激活引擎无 suggestUrl 且 Google 也请求失败 → 静默，仅展示搜索历史
- 用户离线 → JSONP 请求自然失败，搜索功能不受影响
- 完全自定义引擎未匹配任何映射 → 回退 Google 联想（搜索历史始终可见）
- 引擎切换时正在请求 → 旧请求 callback 已被 cleanup 覆盖，无竞态问题
