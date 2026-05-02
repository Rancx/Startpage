import React from 'react';
import { useCalendar } from './useCalendar';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const CalendarWidget: React.FC = () => {
  const { days, monthLabel, year, month, today, prevMonth, nextMonth } = useCalendar();
  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];

  return (
    <div
      className="w-full h-full rounded-2xl p-3 flex flex-col text-white select-none"
      style={{
        backgroundColor: 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <button onClick={prevMonth} className="p-1 hover:bg-white/10 rounded transition-colors">
          <ChevronLeft size={14} className="text-white/70" />
        </button>
        <span className="text-sm font-medium text-white/80">{monthLabel}</span>
        <button onClick={nextMonth} className="p-1 hover:bg-white/10 rounded transition-colors">
          <ChevronRight size={14} className="text-white/70" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 mb-0.5">
        {weekDays.map((d) => (
          <div key={d} className="text-center text-[10px] opacity-40 py-0.5">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5 flex-1 content-start">
        {days.map((day, i) => {
          const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          return (
            <div
              key={i}
              className={`text-center text-xs flex items-center justify-center rounded-md ${
                day === null ? '' : 'hover:bg-white/5'
              } ${
                isToday ? 'bg-blue-500/50 font-bold text-white' : 'text-white/70'
              }`}
            >
              {day ?? ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};
