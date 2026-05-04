import { useState, useEffect } from 'react';
import { useConfigStore } from '../../stores/configStore';

const LUNAR_DAY_NAMES = [
  '',
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];

function getLunarDateString(date: Date) {
  try {
    const parts = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
      month: 'long',
      day: 'numeric',
    }).formatToParts(date);
    const month = parts.find((part) => part.type === 'month')?.value;
    const day = Number(parts.find((part) => part.type === 'day')?.value);

    if (!month || !Number.isFinite(day)) return '';
    return `${month}${LUNAR_DAY_NAMES[day] ?? `${day}日`}`;
  } catch {
    return '';
  }
}

export function useClock() {
  const config = useConfigStore((s) => s.config.clock);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = config.showSeconds ? 1000 : 60000;
    const timer = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(timer);
  }, [config.showSeconds]);

  const timeStr = now.toLocaleTimeString('zh-CN', {
    hour12: !config.hour24,
    hour: '2-digit',
    minute: '2-digit',
    second: config.showSeconds ? '2-digit' : undefined,
  });

  const dateStr = now.toLocaleDateString('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const weekdayStr = weekdays[now.getDay()];
  const lunarDateStr = getLunarDateString(now);

  return { timeStr, dateStr, weekdayStr, lunarDateStr, now, config };
}
