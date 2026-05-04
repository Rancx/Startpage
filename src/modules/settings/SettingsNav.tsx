import React from 'react';
import {
  Clock3,
  Database,
  Image,
  Link,
  Ruler,
  Search,
  type LucideIcon,
} from 'lucide-react';

const NAV_ITEMS = [
  { key: 'general', label: '时间', icon: Clock3 },
  { key: 'engines', label: '搜索引擎', icon: Search },
  { key: 'links', label: '链接', icon: Link },
  { key: 'layout', label: '布局', icon: Ruler },
  { key: 'background', label: '背景', icon: Image },
  { key: 'data', label: '数据', icon: Database },
] satisfies { key: string; label: string; icon: LucideIcon }[];

interface Props {
  active: string;
  onSelect: (key: string) => void;
}

export const SettingsNav: React.FC<Props> = ({ active, onSelect }) => {
  return (
    <div className="w-36 flex-shrink-0 flex flex-col gap-1 overflow-y-auto pr-2">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => onSelect(item.key)}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
            active === item.key
              ? 'bg-white/[0.12] text-white'
              : 'text-white/[0.45] hover:bg-white/[0.07] hover:text-white/70'
          }`}
        >
          <item.icon size={15} strokeWidth={1.8} />
          {item.label}
        </button>
      ))}
    </div>
  );
};
