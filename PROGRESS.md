# StartPage — 开发进度与接手说明

> 更新时间：2026-05-04  
> 当前方向：极简浏览器起始页 / 新标签页，不再走复杂组件面板路线。  
> 目标形态：Chrome/Edge 扩展版 + 独立 Web 版，共用同一套 React 代码。

## 当前产品范围

- 时间 / 日期 / 星期 / 农历日期
- 搜索框
- 搜索引擎管理
- 常用链接
- 手机桌面式链接文件夹
- 自由拖动布局，不使用网格吸附
- 背景基础设置
- JSON 配置导入 / 导出

明确不再保留：日历、天气、倒计时、粒子效果、widget 编排面板、旧网格吸附布局。

## 当前界面状态

首页现在只展示核心内容：

- 时间日期区域：显示时间、日期、星期、农历日期。农历不带“农历”前缀，格式示例为 `三月十八`。
- 搜索框：支持当前默认搜索引擎搜索，并保留搜索引擎快速切换。
- 链接文件夹：分类以类似手机桌面大文件夹的形式显示，内部直接预览链接图标。
- 未分类链接：仍作为独立链接块显示，可自由拖动。
- 设置按钮：右下角打开设置面板。

## 已完成功能

- [x] 首页重构为极简布局：时间、搜索框、链接文件夹。
- [x] 移除首页日历、天气、倒计时、粒子和 widget 编排展示。
- [x] 设置面板收缩为：时间、搜索引擎、链接、布局、背景、数据。
- [x] 搜索引擎管理 UI：新增、编辑、删除、启用、快速切换、设为默认。
- [x] 链接管理 UI：新增、编辑、删除、显示/隐藏、选择打开方式。
- [x] 时间、搜索框、文件夹和未分类链接支持自由拖动，不做网格吸附。
- [x] 自由布局使用百分比坐标保存，拖动后立即持久化。
- [x] 时间日期支持字号、日期字号、字体、字重和颜色配置。
- [x] 时间日期支持自定义字体选项。
- [x] 日期行支持显示农历日期，格式为 `三月十八`。
- [x] 日期行支持单独开关：公历日期、星期、农历日期。
- [x] 每一个未分类链接都作为独立元素渲染和拖动，不再集中在一个链接区域中。
- [x] 单个链接支持 `仅图标` 和 `卡片` 两种显示格式。
- [x] 链接分类支持新增、编辑、删除，并可分配到每个链接。
- [x] 每个链接文件夹支持自定义背景底色。
- [x] 文件夹名称支持全局显示/隐藏开关，默认隐藏。
- [x] 链接尺寸改为全局统一：图标模式、卡片模式、文件夹都有统一尺寸。
- [x] 图标按框体自适应放大，避免图标过小。
- [x] 分类在首页显示为手机桌面式大文件夹，内部 3x3 预览链接图标。
- [x] 文件夹内预览图标可直接打开链接。
- [x] 文件夹图标数量超过预览格时，以 `+N` 入口展开完整列表。
- [x] 链接图标支持拖动到其他文件夹中快速调整分类。
- [x] 文件夹内图标支持拖动排序。
- [x] 展开的文件夹列表里也支持拖动排序和跨文件夹分类。
- [x] 背景保留颜色、亮度、遮罩基础配置。
- [x] JSON 配置导入 / 导出保留。
- [x] 清理旧日历、天气、倒计时、粒子、网格拖拽和 widget 类型代码。
- [x] 背景设置：类型切换（纯色/图片/视频）、图片本地上传（base64）、图片预览、视频控制（静音/循环）、填充模式、模糊。
- [x] 搜索联想：Google Suggest API JSONP 方案（绕过 CORS），280ms 防抖，动态脚本注入自动清理。
- [x] 搜索历史：自动保存搜索词到 `config.app.searchHistory`，去重最多 20 条，下拉显示最近 8 条，支持清空。
- [x] 搜索键盘导航：↑↓ 快速选中联想/历史项（循环），Enter 执行选中项搜索，自动默认选中第一项。
- [x] 下拉菜单位置修复：联想/历史下拉紧贴输入框，不因容器布局偏移。
- [x] 多引擎搜索联想：内置已知 suggest URL 映射表（Google/Bing/DuckDuckGo/Yahoo/Baidu/Yandex），自定义引擎自动匹配域名，未匹配回退 Google。
- [x] JSONP 回调参数适配：各引擎使用正确的 callback 参数名（Bing=JsonCallback，百度=cb 等），通过 `{callback}` 模板占位。
- [x] 本地 favicon 缓存：多源竞速（DuckDuckGo/Google/Edge/直连），首次成功转 base64 存 localStorage，后续零网络加载。
- [x] 搜索按钮可配置：`showSearchButton` 默认隐藏，设置中可开启。
- [x] 搜索框统一色彩：`searchColor` 字段控制搜索框和下拉的毛玻璃色调 + 文字色，支持颜色选择器。

## 最近关键实现

- `src/App.tsx`
  - 承载首页主界面、自由布局、文件夹渲染、链接打开、链接拖动分类和排序。
  - `FreeBlock` 用百分比坐标实现自由拖动，不做网格吸附。
  - 链接拖拽使用 Pointer Events，窗口级 `pointermove / pointerup` 兜底。
  - 拖动落点优先识别指针下的具体图标，再回退到文件夹容器。
  - 图标图片禁用浏览器原生拖拽，避免抢走自定义拖拽事件。

- `src/modules/layout/freeLayout.ts`
  - 新的自由布局工具文件。
  - 负责生成和合并 `time`、`search`、`link:*`、`folder:*` 的自由布局项。
  - 链接和文件夹尺寸由全局布局配置统一控制。

- `src/modules/clock/useClock.ts`
  - 负责时间、公历日期、星期、农历日期。
  - 农历日期通过 `Intl.DateTimeFormat('zh-CN-u-ca-chinese')` 生成。
  - 农历显示文本不带前缀，示例：`三月十八`。

- `src/modules/search/SearchBar.tsx`
  - 搜索框主组件，搜索栏 + 联想/历史下拉 + 搜索引擎切换三位一体。
  - 下拉菜单紧贴输入框，键盘 ↑↓ Enter Esc 全导航，鼠标悬停同步高亮。
  - JSONP 脚本注入获取 Google Suggest 联想词（绕过 CORS + AbortController 不可用问题）。
  - 输入 280ms 防抖，旧请求自动清理 callback。

- `src/modules/search/useSearch.ts`
  - 搜索核心逻辑 hook：查询、联想建议、搜索历史读写、搜索引擎切换。
  - 动态 suggest URL 获取（activeEngine.suggestUrl → Google fallback）。
  - `extractSuggestions` 通用响应解析，兼容 `string[]` 和 `[string][]` 格式。
  - `addSearchHistory` / `clearSearchHistory` 持久化到 configStore。

- `src/modules/settings/SettingsPanel.tsx`
  - 设置面板已改为当前核心功能。
  - 时间设置支持秒数、日期、星期、农历、自定义字体、字号、字重、颜色。
  - 链接设置支持分类、文件夹底色、链接格式、打开方式。
  - 布局设置支持时间/搜索框尺寸、链接统一尺寸、文件夹尺寸、文件夹名称开关。
  - 背景设置支持类型切换（纯色/图片/视频）、图片/视频本地上传、填充模式、模糊、亮度、遮罩、视频静音/循环。

- `src/stores/configStore.ts`
  - 配置加载时做兼容合并。
  - 旧配置自动补齐链接显示模式、链接排序字段、文件夹底色、文件夹尺寸、搜索历史等新字段。
  - `addSearchHistory` / `clearSearchHistory` 方法。

- `src/components/BackgroundLayer.tsx`
  - 渲染纯色/图片/视频背景 + 遮罩覆盖层。
  - 支持 brightness / blur CSS filter 统一控制。

## 数据结构要点

- `Shortcut.displayMode`: `icon` 或 `card`。
- `Shortcut.sortOrder`: 链接在当前分类中的排序字段。
- `Shortcut.categoryId`: 链接所属文件夹 / 分类。
- `ShortcutCategory.backgroundColor`: 文件夹底色。
- `LayoutConfig.linkIconSize`: 图标模式统一边长。
- `LayoutConfig.linkCardWidth` / `linkCardHeight`: 卡片模式统一尺寸。
- `LayoutConfig.folderSize`: 文件夹预览边长。
- `LayoutConfig.showFolderLabels`: 是否显示文件夹名称。
- `ClockConfig.showLunarDate`: 是否显示农历日期。
- `AppConfig.searchHistory`: 搜索历史，去重最多 20 条，持久化随配置导出。
- `BackgroundConfig.type`: `color` / `image` / `video` 三选一。
- `BackgroundConfig.fillMode`: `cover` / `contain` / `stretch` / `center`。

## 验证状态

最近一次验证（2026-05-04 会话）通过：

```bash
npx tsc --noEmit
npm run build:web
npm run build:ext
```

V1 核心功能 + 本次增强（多引擎联想、本地 favicon、搜索色彩/按钮配置）全部通过。

## 开发服务器

常用启动命令：

```bash
npm run dev
```

本轮会话中曾启动到 `http://localhost:5175/`。下次开发时端口可能变化，以 Vite 输出为准。

## 已删除的旧模块

这些旧功能已经不符合当前方向，删除是有意的：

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

1. 文件夹拖拽排序继续实际手测和打磨，尤其是触控板、触屏、不同浏览器里的手感。
2. 链接和文件夹交互细节继续优化，例如拖动占位、排序动画、长按触发阈值。
3. 配置版本迁移机制，避免未来字段继续增加后旧配置行为不稳定。
4. 扩展版打包脚本和安装说明再核对一遍。
5. 背景支持 Wallpaper Engine 壁纸格式。

## 接手注意事项

- 不要恢复旧 widget / 天气 / 日历 / 倒计时 / 粒子路线。
- 不要重新引入网格吸附；当前要求是任意自由拖动。
- 文件夹应保持手机桌面式大文件夹，而不是单个文件夹图标入口。
- 文件夹里的图标应该能直接打开链接，也应该能拖动排序和拖到其他文件夹。
- 链接尺寸应保持全局统一，不要给每个链接单独宽高。
- 日期行农历只显示 `三月十八` 这类文本，不显示 `农历三月十八`。

## 关键文件

- `src/App.tsx` — 极简首页、自由拖动布局、链接文件夹、拖动分类与排序。
- `src/modules/layout/freeLayout.ts` — 自由布局默认值和合并逻辑。
- `src/modules/clock/useClock.ts` — 时间、公历、星期、农历日期。
- `src/modules/settings/SettingsPanel.tsx` — 设置面板。
- `src/modules/settings/SettingsNav.tsx` — 设置导航。
- `src/stores/configStore.ts` — 配置加载、兼容合并、持久化。
- `src/types/config.ts` — 总配置结构。
- `src/types/layout.ts` — 布局配置结构。
- `src/types/shortcut.ts` — 链接和分类结构。
