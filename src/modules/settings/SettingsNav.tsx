import React from 'react';

const NAV_ITEMS = [
  { key: 'general', label: '全局配置', icon: '⚙️' },
  { key: 'search', label: '搜索配置', icon: '🔍' },
  { key: 'engines', label: '搜索引擎', icon: '🌐' },
  { key: 'shortcuts', label: '快捷图标', icon: '📌' },
  { key: 'calendar', label: '日历组件', icon: '📅' },
  { key: 'weather', label: '天气组件', icon: '☁️' },
  { key: 'countdown', label: '倒计时组件', icon: '⏱️' },
  { key: 'clock', label: '时间显示', icon: '🕐' },
  { key: 'background', label: '背景设置', icon: '🖼️' },
  { key: 'particle', label: '动效设置', icon: '✨' },
  { key: 'layout', label: '布局设置', icon: '📐' },
  { key: 'data', label: '数据管理', icon: '💾' },
];

interface Props {
  active: string;
  onSelect: (key: string) => void;
}

export const SettingsNav: React.FC<Props> = ({ active, onSelect }) => {
  return (
    <div className="w-44 flex-shrink-0 flex flex-col gap-0.5 overflow-y-auto pr-2">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.key}
          onClick={() => onSelect(item.key)}
          className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${
            active === item.key
              ? 'bg-white/12 text-white'
              : 'text-white/40 hover:bg-white/5 hover:text-white/60'
          }`}
        >
          <span className="mr-2">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </div>
  );
};
