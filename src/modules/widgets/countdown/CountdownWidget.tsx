import React, { useState, useCallback } from 'react';
import { useCountdown } from './useCountdown';
import { useConfigStore } from '../../../stores/configStore';
import { CountdownEvent } from '../../../types';
import { Clock, Plus, X } from 'lucide-react';

export const CountdownWidget: React.FC = () => {
  const widgetConfig = useConfigStore((s) => {
    const w = s.config.widgets.find((w) => w.type === 'countdown');
    return w?.config as { events: CountdownEvent[]; fontSize: number } | undefined;
  });
  const updateConfig = useConfigStore((s) => s.updateConfig);
  const [activeIdx, setActiveIdx] = useState(0);

  const events = widgetConfig?.events || [];
  const activeEvent = events[activeIdx];
  const display = useCountdown(activeEvent?.targetDate || '', activeEvent?.showSeconds ?? false);
  const fontSize = widgetConfig?.fontSize || 28;

  const updateEvents = useCallback(
    (newEvents: CountdownEvent[]) => {
      const widgets = useConfigStore.getState().config.widgets.map((w) =>
        w.type === 'countdown' ? { ...w, config: { ...w.config, events: newEvents } } : w
      );
      updateConfig({ widgets });
    },
    [updateConfig]
  );

  const addEvent = useCallback(() => {
    const name = prompt('事件名称:');
    if (!name) return;
    const date = prompt('目标日期 (YYYY-MM-DD):');
    if (!date) return;
    const newEvent: CountdownEvent = {
      id: Date.now().toString(),
      name,
      targetDate: date,
      type: 'memorial',
      showSeconds: false,
    };
    updateEvents([...events, newEvent]);
  }, [events, updateEvents]);

  const removeEvent = useCallback(
    (id: string) => {
      updateEvents(events.filter((e) => e.id !== id));
      if (activeIdx >= events.length - 1) setActiveIdx(Math.max(0, events.length - 2));
    },
    [events, updateEvents, activeIdx]
  );

  return (
    <div
      className="w-full h-full rounded-2xl p-3 text-white flex flex-col select-none"
      style={{
        backgroundColor: 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Clock size={14} className="text-white/50" />
          <span className="text-xs font-medium text-white/60">倒计时</span>
        </div>
        <button onClick={addEvent} className="p-0.5 hover:bg-white/10 rounded transition-colors">
          <Plus size={14} className="text-white/50" />
        </button>
      </div>

      {events.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-xs text-white/25">
          点击 + 添加倒计时事件
        </div>
      ) : (
        <>
          <div className="flex gap-1 mb-2 flex-wrap">
            {events.map((ev, idx) => (
              <button
                key={ev.id}
                onClick={() => setActiveIdx(idx)}
                className={`text-[10px] px-2 py-0.5 rounded-full transition-colors flex items-center gap-1 ${
                  idx === activeIdx ? 'bg-white/20 text-white' : 'bg-white/5 text-white/40 hover:bg-white/10'
                }`}
              >
                {ev.name}
                <X
                  size={10}
                  className="hover:text-red-400"
                  onClick={(e) => { e.stopPropagation(); removeEvent(ev.id); }}
                />
              </button>
            ))}
          </div>

          {activeEvent && (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="text-[10px] text-white/35 mb-1">
                {activeEvent.name} · {display.isPast ? '已过去' : '还剩'}
              </div>
              <div className="flex items-baseline gap-0.5" style={{ fontSize }}>
                {display.days > 0 && (
                  <>
                    <span className="font-light tabular-nums">{display.days}</span>
                    <span className="text-xs text-white/30 mx-0.5">天</span>
                  </>
                )}
                <span className="font-light tabular-nums">{String(display.hours).padStart(2, '0')}</span>
                <span className="text-white/30">:</span>
                <span className="font-light tabular-nums">{String(display.minutes).padStart(2, '0')}</span>
                {activeEvent.showSeconds && (
                  <>
                    <span className="text-white/30">:</span>
                    <span className="font-light tabular-nums">{String(display.seconds).padStart(2, '0')}</span>
                  </>
                )}
              </div>
              <div className="text-[10px] text-white/25 mt-1">{activeEvent.targetDate}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
