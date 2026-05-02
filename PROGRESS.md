# StartPage V1 — 开发进度文档

> 生成时间：2026-05-03  
> 用途：在新对话中快速恢复项目上下文，直接继续开发

---

## 项目概述

开发一个可高度自定义的**浏览器起始页 / 新标签页系统**。

- 视觉：全屏深色背景 + 半透明毛玻璃卡片 + 桌面式布局
- 交互：自由拖拽 + 网格吸附 + 编辑/使用双模式
- 数据：全本地存储，JSON 配置导入导出
- 双形态：Chrome/Edge 扩展版 + 独立网页版（共用同一套代码）

## 技术栈

| 项 | 选型 |
|---|---|
| 框架 | React 18 + TypeScript 5 |
| 构建 | Vite 5（双目标：web + extension） |
| 状态管理 | Zustand |
| 样式 | Tailwind CSS 3 |
| 图标 | Lucide React |
| 天气 API | Open-Meteo（免费，无需 Key） |
| 存储 | localStorage（web）/ chrome.storage.local（扩展） |

---

## 当前文件结构

```
/home/ran/Homepage/
├── index.html                     # Web 入口
├── package.json                   # 依赖配置
├── vite.config.ts                 # 双构建目标 (web/extension)
├── tailwind.config.js
├── tsconfig.json
├── README.md
├── PROGRESS.md                    # 本文件
├── startpage_dev_execution_brief.md  # 原始需求文档
│
├── extension/
│   ├── manifest.json              # Chrome Extension V3
│   ├── background.js
│   └── icons/                     # 图标占位
│
├── scripts/
│   └── build-extension.sh         # 扩展构建脚本
│
├── docs/superpowers/plans/
│   └── 2026-05-02-startpage-v1.md # 详细实现计划（30个Task）
│
└── src/
    ├── main.tsx                   # React 入口
    ├── App.tsx                    # 主应用（widget 编排 + 设置面板 + 粒子）
    ├── index.css                  # Tailwind 基础样式
    ├── vite-env.d.ts
    │
    ├── adapters/
    │   └── runtime.ts             # 环境检测 (web / extension)
    │
    ├── types/
    │   ├── index.ts               # 统一导出
    │   ├── layout.ts              # GridPosition, LayoutConfig
    │   ├── search.ts              # SearchEngine, 默认引擎
    │   ├── shortcut.ts            # Shortcut, ShortcutCategory
    │   ├── widget.ts              # WidgetInstance, WidgetType
    │   ├── background.ts          # BackgroundConfig, ParticleConfig
    │   └── config.ts              # FullConfig, createDefaultConfig()
    │
    ├── stores/
    │   └── configStore.ts         # Zustand 全局状态（load/save/import/export）
    │
    ├── services/
    │   ├── storage/
    │   │   ├── interface.ts       # StorageService 接口
    │   │   ├── webStorage.ts      # localStorage 实现
    │   │   ├── extensionStorage.ts # chrome.storage.local 实现
    │   │   └── index.ts           # 工厂函数 getStorage()
    │   └── weather/
    │       ├── types.ts           # GeoResult, WeatherData, 天气代码映射
    │       └── weatherService.ts  # Open-Meteo API + 30分钟缓存
    │
    ├── components/
    │   ├── BackgroundLayer.tsx    # 背景渲染（颜色/图片/视频 + 遮罩）
    │   └── Draggable.tsx          # 拖拽容器（网格定位、编辑模式、锁定）
    │
    ├── modules/
    │   ├── layout/
    │   │   ├── types.ts           # GridRect, PixelRect, GridConfig
    │   │   ├── gridEngine.ts      # 网格引擎（逻辑坐标↔像素、吸附、对齐线）
    │   │   └── useLayout.ts       # React Hook（ResizeObserver + 容器重算）
    │   │
    │   ├── clock/
    │   │   ├── useClock.ts        # 时间 Hook（秒/分钟级刷新）
    │   │   └── Clock.tsx          # 时钟显示组件
    │   │
    │   ├── search/
    │   │   ├── useSearch.ts       # 搜索逻辑（查询、引擎切换、URL跳转）
    │   │   ├── SearchEngineSwitch.tsx  # 引擎切换按钮组
    │   │   └── SearchBar.tsx      # 搜索框组件
    │   │
    │   ├── shortcuts/
    │   │   ├── useFavicon.ts      # Favicon 自动获取（Google S2 + 缓存）
    │   │   ├── ShortcutIcon.tsx   # 单个快捷图标
    │   │   └── ShortcutGrid.tsx   # 图标网格布局
    │   │
    │   ├── widgets/
    │   │   ├── calendar/
    │   │   │   ├── useCalendar.ts      # 日历状态（月份导航、日期计算）
    │   │   │   └── CalendarWidget.tsx  # 月历组件
    │   │   ├── weather/
    │   │   │   └── WeatherWidget.tsx   # 天气组件（当前+5日预报）
    │   │   └── countdown/
    │   │       ├── useCountdown.ts     # 倒计时 Hook
    │   │       └── CountdownWidget.tsx # 倒计时组件（多事件）
    │   │
    │   ├── background/
    │   │   └── ParticleCanvas.tsx # Canvas 粒子动效
    │   │
    │   └── settings/
    │       ├── SettingsNav.tsx    # 设置导航（12分类）
    │       └── SettingsPanel.tsx  # 设置面板（导入导出、配置项）
    │
    └── entries/
        ├── newtab.html            # 扩展入口 HTML
        └── newtab.tsx             # 扩展入口 TSX
```

---

## 已完成的功能清单（V1）

### 布局系统
- [x] 逻辑网格坐标体系（gridX/gridY/gridW/gridH）
- [x] 自由拖拽 + 网格吸附
- [x] ResizeObserver 窗口变化自动重算
- [x] 编辑模式 / 使用模式切换
- [x] 元素锁定

### 时钟
- [x] 当前时间显示（可选秒数）
- [x] 日期 + 星期显示
- [x] 24小时制开关
- [x] 自动按秒/分钟刷新

### 搜索
- [x] Bing / Google / Yandex 默认引擎
- [x] 引擎快速切换
- [x] 回车/按钮搜索
- [x] 毛玻璃搜索框

### 快捷图标
- [x] 桌面式自由摆放
- [x] Google S2 Favicon 自动获取
- [x] 自定义图标 fallback
- [x] 新标签页/当前页打开
- [x] 显示/隐藏名称

### 天气
- [x] Open-Meteo 地理编码 + 天气预报
- [x] 温度/风速/湿度/天气描述
- [x] 5日预报（详细模式）
- [x] 30分钟缓存

### 日历
- [x] 月历视图 + 月份切换
- [x] 当天高亮
- [x] 中文星期头

### 倒计时
- [x] 多事件支持
- [x] 天/时/分/秒实时更新
- [x] 已过去/剩余语义

### 背景
- [x] 纯色/图片/视频背景
- [x] 亮度/模糊/遮罩调整
- [x] 粒子动效（Canvas）

### 设置
- [x] 12分类导航面板
- [x] JSON 导入导出
- [x] 低性能模式
- [x] 重置默认配置

### 扩展
- [x] Chrome Extension V3 manifest
- [x] 新标签页替换
- [x] chrome.storage.local 适配
- [x] 双构建脚本

---

## Git 历史

```
6ba2d4a docs: add README and finalize project structure
0ff5e3d feat: implement settings panel, particle effects, and extension build
26af7d8 feat: implement widgets - calendar, weather (Open-Meteo), countdown
eca7060 feat: implement core modules - clock, search bar with engines, shortcut icons with favicon
605b611 feat: implement layout kernel with grid engine, drag/drop, and background layer
add19dc feat: initialize project foundation with types, storage, and config store
cadd1fd chore: initial commit with spec and plan documents
```

---

## 命令速查

```bash
cd /home/ran/Homepage

npm run dev              # 开发服务器 → http://localhost:5173
npm run build:web        # 网页版构建 → dist/
npm run build:ext        # 扩展版构建
bash scripts/build-extension.sh  # 复制扩展文件 → dist-extension/

npx tsc --noEmit         # TypeScript 类型检查
```

---

## V1.1 待开发功能

### 2026-05-03 已调优

- [x] 修复拖拽组件移动中反复吸附导致的视觉瞬移：拖动中使用 `transform` 平滑预览，释放时再写入网格坐标。
- [x] 拖拽改为 Pointer Events + pointer capture，支持鼠标/触控并能在指针离开组件时继续结束拖拽。
- [x] 网格吸附按组件宽高限制边界，避免拖到边缘后组件主体跑出可视区域。
- [x] `useLayout` 改为随布局配置和容器尺寸同步生成 `GridEngine`，避免设置变化后继续使用过期 engine。
- [x] 拖拽结束后立即保存布局配置，减少关闭页面前未保存导致的位置丢失。

| 功能 | 说明 |
|---|---|
| 快捷图标分类面板 | 左侧分类 + 右侧图标抽屉 |
| 搜索引擎管理 UI | 新增/编辑/删除/排序/分类 |
| 背景上传 UI | 本地图片/视频选择预览 |
| 元素缩放把手 | 目前只支持拖拽，不支持拖角缩放 |
| 右键上下文菜单 | 添加/编辑/删除/锁定 |
| 组件细化设置 | 各组件自有配置项完善 |
| 更多粒子类型 | 飘雪/微光等 |
| 配置版本迁移 | 导入旧版本配置自动升级 |

---

## 如何在其他对话中恢复

1. 将本文件内容粘贴到新对话开头
2. 说明要做的具体功能（参考上方 V1.1 待开发列表）
3. 所有代码在 `/home/ran/Homepage/` 下
4. 关键文档：`startpage_dev_execution_brief.md`（需求）、`docs/superpowers/plans/2026-05-02-startpage-v1.md`（实现计划）
