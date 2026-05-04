# StartPage — 开发进度与接手说明

> 更新时间：2026-05-04  
> 当前方向：极简浏览器起始页 / 新标签页，不再走复杂组件面板路线。  
> 目标形态：Chrome/Edge 扩展版 + 独立 Web 版，共用同一套 React 代码。

## 当前产品范围

- 时间 / 日期 / 星期 / 农历日期
- 搜索框（多引擎联想 + 搜索历史 + 键盘导航）
- 搜索引擎管理（新增、编辑、删除、默认引擎）
- 常用链接（仅图标/卡片两种显示格式）
- 手机桌面式链接文件夹（3x3 预览、展开列表、拖拽排序）
- 自由拖动布局（百分比坐标、不做网格吸附）
- 背景设置（纯色/图片/视频、毛玻璃色彩、填充模式、亮度、模糊、遮罩）
- 可自定义标签页标题
- JSON 配置导入 / 导出

## 已完成功能

- [x] 首页重构为极简布局：时间、搜索框、链接文件夹。
- [x] 设置面板：时间、搜索引擎、链接、布局、背景、数据。
- [x] 搜索引擎管理 UI：新增、编辑、删除、启用、快速切换、设为默认。
- [x] 链接管理 UI：新增、编辑、删除、显示/隐藏、选择打开方式。
- [x] 自由拖动布局，百分比坐标保存，不做网格吸附。
- [x] 时间日期：字号、日期字号、字体、字重、颜色、自定义字体。
- [x] 农历日期：格式 `三月十八`，可单独开关。
- [x] 日期行开关：公历日期、星期、农历日期。
- [x] 链接显示格式：`仅图标` 和 `卡片`，统一全局尺寸。
- [x] 链接分类：新增、编辑、删除、分配链接。
- [x] 手机桌面式大文件夹：3x3 图标预览 + `+N` 展开 + 拖动排序和跨文件夹分类。
- [x] 文件夹名称全局显示/隐藏开关，默认隐藏。
- [x] 文件夹自定义背景底色（muted 毛玻璃调色板，旧鲜艳色自动迁移）。
- [x] 背景：类型切换（纯色/图片/视频）、本地上传、填充模式、亮度、模糊、遮罩、视频静音/循环。
- [x] JSON 配置导入 / 导出。
- [x] 多引擎搜索联想：Google/Bing/DuckDuckGo/Yahoo/Baidu/Yandex 内置映射，自定义引擎自动匹配域名。
- [x] 搜索联想双模式：fetch（Bing/DDG/Yandex）+ JSONP（Google/Yahoo/Baidu），extension 内全用 fetch。
- [x] 搜索历史：去重最多 20 条，下拉显示最近 8 条，支持清空。
- [x] 搜索键盘导航：↑↓ 循环选中、Enter 执行搜索。
- [x] 搜索按钮可配置：默认隐藏，回车搜索。
- [x] 搜索框统一色彩：`searchColor` 字段控制毛玻璃色调 + 文字色，颜色选择器。
- [x] 本地 favicon 缓存：多源顺序加载（DDG/Edge/直连），URL 缓存到 localStorage，零网络二次加载。
- [x] 可自定义标签页标题：`pageTitle` 字段，实时更新 `document.title`。
- [x] 背景设置性能优化：BackgroundLayer 按字段订阅、滑块 60ms 防抖、图片上传自动压缩 1920px JPEG。
- [x] 媒体分离存储：视频/图片 Blob 存 IndexedDB，Zustand 只存轻量 blob URL。
- [x] 同步快启：fastboot 缓存到 localStorage，页面瞬间显示上次状态。
- [x] 视频无感显示：入口 await load() 完成后才渲染 React，消除背景色闪烁。
- [x] 扩展 CSP 合规：无内联脚本，host_permissions 授权 suggest API 域名。
- [x] 清理旧代码：日历、天气、倒计时、粒子、网格拖拽、widget 类型。

## 2026-05-04 开发日志

### 多引擎搜索联想
- `src/types/search.ts`：新增 `suggestUrl` 字段 + `KNOWN_SUGGEST_URLS` 6 引擎映射
- `src/stores/configStore.ts`：`matchSuggestUrl` 自动从 templateUrl 域名匹配
- `src/modules/search/useSearch.ts`：动态 suggestUrl（当前引擎 → Google fallback），通用 JSON 解析
- 修复：`{callback}` 占位符嵌入 URL 模板，各引擎使用正确的 callback 参数名
- 修复：Bing/DDG/Yandex 改用 fetch（不支持 JSONP），Google/百度/Yahoo 保持 JSONP
- 修复：extension 内全用 fetch（host_permissions 跨域，CSP 禁 JSONP）

### 本地 favicon 缓存
- `src/modules/shortcuts/useFavicon.ts`：多源顺序加载（DDG → Edge → 直连 `/favicon.ico`）
- 首次成功加载的 URL 缓存到 localStorage，后续零网络
- 修复：去掉 crossOrigin 避免 CORS 控制台报错
- 修复：移除 Google favicon 源（用户网络不可达）

### 搜索框 UI 优化
- `src/modules/search/SearchBar.tsx` + `src/types/config.ts`：
  - `showSearchButton`：搜索按钮可配置，默认隐藏
  - `searchColor`：统一毛玻璃色彩控制，颜色选择器
  - 下拉菜单与搜索框同毛玻璃质感
- `hexToRgb` / `rgba` 工具函数，所有颜色从 `searchColor` 衍生

### 文件夹底色
- `src/types/shortcut.ts`：默认色从鲜艳改为 muted 中调（与"开发"同色系）
- `src/stores/configStore.ts`：`LEGACY_CATEGORY_COLORS` 自动迁移旧配置

### 标签页标题
- `src/types/config.ts`：`AppConfig.pageTitle`，默认 `'StartPage'`
- `src/App.tsx`：`useEffect` 同步 `document.title`

### 背景设置性能
- `src/components/BackgroundLayer.tsx`：按字段订阅代替全对象订阅
- `src/modules/settings/SettingsPanel.tsx`：滑块/颜色选择器 60ms 防抖，图片上传压缩至 1920px JPEG 85%
- `src/services/mediaStore.ts`：媒体从 Zustand 分离，先用 localStorage，后切 IndexedDB（无限容量）
- `src/stores/configStore.ts`：
  - `updateConfig` 500ms 防抖自动保存
  - `writeFastBoot` 同步缓存到 localStorage 实现快启
  - 入口 await load() 完成后才 render React

### 扩展打包
- `extension/manifest.json`：更新描述、修复 newtab 路径、添加 host_permissions
- `extension/icons/`：生成 16/48/128 占位图标
- `scripts/build-extension.sh`：构建脚本
- 输出：`dist-extension/` + `StartPage-v1.0.0.zip`

### 已废弃方向
- Wallpaper Engine 场景壁纸 (`scene.pkg`)：浏览器无法渲染 DirectX 场景格式，暂停开发

### Bug 修复记录
| Bug | 根因 | 修复 |
|-----|------|------|
| 背景视频刷新后丢失 | localStorage 5MB 配额吞掉大文件 | 媒体切到 IndexedDB（Blob 存储） |
| 静默媒体丢失 | save() 在 FileReader 完成前删除媒体键 | setVideo/setImage 即时持久化 |
| 新标签页 loading 闪烁 | load() async 期间显示 Loading | 去掉 Loading，立即渲染 |
| 新标签页黑屏闪烁 | fastboot 未读，背景色用默认值 | fastboot 同步初始化 + body 背景色 |
| 视频闪最后一下 | React 在 load() 完成前渲染 | 入口 await load()，React 延迟渲染 |
| 非 Google 联想失效 | fetch 用 JSONP（script 标签），API 只返回 JSON | 双模式：fetch + JSONP |
| 扩展联想全失效 | CSP `script-src 'self'` 阻止 JSONP | 扩展内全用 fetch + host_permissions |
| CORS 控制台报错 | favicon 用 `crossOrigin='anonymous'` | 去掉 crossOrigin，纯展示不需要 |
| CSP 内联脚本报错 | HTML `<script>` 标签被 CSP 拦截 | 移到模块入口文件 |

## 数据结构要点

- `SearchEngine.suggestUrl`: 联想 API 模板，`{query}` 和 `{callback}` 占位
- `Shortcut.displayMode`: `icon` 或 `card`
- `ShortcutCategory.backgroundColor`: 文件夹底色
- `LayoutConfig.showFolderLabels`: 是否显示文件夹名称
- `AppConfig.searchHistory`: 搜索历史，去重最多 20 条
- `AppConfig.showSearchButton`: 搜索按钮开关
- `AppConfig.searchColor`: 搜索框毛玻璃色彩
- `AppConfig.pageTitle`: 标签页标题
- `BackgroundConfig.type`: `color` / `image` / `video`

## 验证状态

2026-05-04 最终验证通过：

```bash
npx tsc --noEmit        # 零错误
npm run build:web       # dist/ 225 kB
npm run build:ext       # dist-extension/ 225 kB
```

## 开发服务器

```bash
npm run dev             # http://localhost:5173
```

## 已删除的旧模块

- `src/components/Draggable.tsx`
- `src/modules/background/ParticleCanvas.tsx`
- `src/modules/clock/Clock.tsx`
- `src/modules/layout/gridEngine.ts`
- `src/modules/layout/types.ts`
- `src/modules/layout/useLayout.ts`
- `src/modules/shortcuts/ShortcutGrid.tsx`
- `src/modules/shortcuts/ShortcutIcon.tsx`
- `src/modules/widgets/calendar/*`
- `src/modules/widgets/countdown/*`
- `src/modules/widgets/weather/*`
- `src/services/weather/*`
- `src/types/widget.ts`

## 后续优先级

1. 文件夹拖拽排序打磨（触控板/触屏/不同浏览器）
2. 链接交互细节（拖动占位、排序动画、长按阈值）
3. 配置版本迁移机制
4. 扩展版自动打包优化
5. 背景 Wallpaper Engine 格式（需用户提供可用的视频导出）

## 接手注意事项

- 不要恢复旧 widget / 天气 / 日历 / 倒计时 / 粒子路线
- 不要重新引入网格吸附
- 文件夹保持手机桌面式大文件夹
- 链接尺寸保持全局统一
- 农历只显示 `三月十八`
- CSP `script-src 'self'`：不要添加内联 `<script>` 到 HTML
- 大文件媒体存 IndexedDB，不要在 Zustand 里放 base64

## 关键文件

- `src/App.tsx` — 首页主界面、自由布局、文件夹渲染
- `src/main.tsx` / `src/entries/newtab.tsx` — 入口，boot 序列
- `src/boot.ts` — fastboot 背景色读取
- `src/modules/layout/freeLayout.ts` — 自由布局
- `src/modules/clock/useClock.ts` — 时间、公历、农历
- `src/modules/search/SearchBar.tsx` — 搜索框 + 下拉
- `src/modules/search/useSearch.ts` — 搜索逻辑 + 联想
- `src/modules/settings/SettingsPanel.tsx` — 设置面板
- `src/stores/configStore.ts` — 配置加载、兼容合并、持久化
- `src/services/mediaStore.ts` — 媒体 Blob 存储（IndexedDB）
- `src/types/config.ts` — 总配置结构
- `src/types/search.ts` — 搜索引擎类型 + suggest URL 映射
- `src/types/shortcut.ts` — 链接和分类结构
- `extension/manifest.json` — 扩展清单
