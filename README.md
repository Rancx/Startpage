# StartPage

可高度自定义的浏览器起始页 / 新标签页系统。支持 Chrome/Edge 扩展版和独立网页版。

## 功能

- **时钟** — 时间/日期/星期显示，可选秒数、24小时制
- **搜索框** — 多引擎搜索（Bing/Google/Yandex + 自定义），引擎快速切换
- **桌面图标** — 网站快捷入口，自动获取 favicon，支持分类
- **日历组件** — 月历视图，当天高亮，月份切换
- **天气组件** — Open-Meteo 免费天气 API，温度/风速/湿度，5日预报
- **倒计时组件** — 多事件支持，天/时/分/秒实时更新
- **背景系统** — 本地图片/视频/纯色背景，亮度/模糊/遮罩可调
- **粒子动效** — 可选开启的轻量 Canvas 粒子效果
- **网格布局** — 逻辑坐标网格系统，自由拖拽 + 吸附对齐，缩放不乱
- **设置面板** — 12个配置分类，JSON 导入导出
- **低性能模式** — 关闭动效、降低粒子密度
- **编辑模式** — 可视化拖拽调整所有元素位置

## 技术栈

React 18 · TypeScript 5 · Vite 5 · Zustand · Tailwind CSS · Lucide Icons

## 开发

```bash
npm install
npm run dev          # 启动开发服务器 (http://localhost:5173)
npm run build:web    # 构建网页版 → dist/
npm run build:ext    # 构建扩展版 → dist-extension/
```

## 安装扩展

1. 运行 `npm run build:ext && bash scripts/build-extension.sh`
2. 打开 Chrome/Edge，进入 `chrome://extensions`
3. 开启「开发者模式」
4. 点击「加载已解压的扩展程序」
5. 选择 `dist-extension/` 目录

## 项目结构

```
src/
  adapters/          # 环境适配 (web / extension)
  components/        # 通用组件 (Draggable, BackgroundLayer)
  modules/
    layout/          # 布局内核 (GridEngine, useLayout)
    clock/           # 时钟模块
    search/          # 搜索模块
    shortcuts/       # 快捷图标模块
    widgets/
      calendar/      # 日历组件
      weather/       # 天气组件
      countdown/     # 倒计时组件
    background/      # 粒子动效
    settings/        # 设置面板
  services/
    storage/         # 存储抽象层 (localStorage / chrome.storage)
    weather/         # Open-Meteo API 封装
  stores/            # Zustand 状态管理
  types/             # TypeScript 类型定义
extension/           # Chrome 扩展配置
```

## 配置导入导出

设置面板 → 数据管理 → 导出/导入 JSON 配置文件。配置文件包含所有布局、引擎、图标、组件设置。
