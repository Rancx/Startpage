import React from 'react';
import { useClock } from './useClock';
import { useConfigStore } from '../../stores/configStore';

export const Clock: React.FC = () => {
  const { timeStr, dateStr, weekdayStr } = useClock();
  const clockConfig = useConfigStore((s) => s.config.clock);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full select-none" style={{ color: clockConfig.color }}>
      <div style={{ fontSize: clockConfig.fontSize, fontWeight: 200, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
        {timeStr}
      </div>
      {(clockConfig.showDate || clockConfig.showWeekday) && (
        <div className="flex gap-3 mt-2 opacity-80" style={{ fontSize: Math.max(12, clockConfig.fontSize * 0.2) }}>
          {clockConfig.showDate && <span>{dateStr}</span>}
          {clockConfig.showWeekday && <span>{weekdayStr}</span>}
        </div>
      )}
    </div>
  );
};
