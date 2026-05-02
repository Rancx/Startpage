import { useState, useEffect } from 'react';
import { useConfigStore } from '../../stores/configStore';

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

  return { timeStr, dateStr, weekdayStr, now, config };
}
