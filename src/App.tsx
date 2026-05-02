import { useEffect, useCallback } from 'react';
import { useConfigStore } from './stores/configStore';
import { useLayout } from './modules/layout/useLayout';
import { BackgroundLayer } from './components/BackgroundLayer';
import { Draggable } from './components/Draggable';
import { Clock } from './modules/clock/Clock';
import { SearchBar } from './modules/search/SearchBar';
import { ShortcutGrid } from './modules/shortcuts/ShortcutGrid';
import { CalendarWidget } from './modules/widgets/calendar/CalendarWidget';
import { WeatherWidget } from './modules/widgets/weather/WeatherWidget';
import { CountdownWidget } from './modules/widgets/countdown/CountdownWidget';
import { GridRect } from './modules/layout/types';

const widgetComponents: Record<string, React.FC> = {
  clock: Clock,
  search: SearchBar,
  shortcuts: ShortcutGrid,
  calendar: CalendarWidget,
  weather: WeatherWidget,
  countdown: CountdownWidget,
};

export default function App() {
  const loaded = useConfigStore((s) => s.loaded);
  const load = useConfigStore((s) => s.load);
  const config = useConfigStore((s) => s.config);
  const updateConfig = useConfigStore((s) => s.updateConfig);
  const { containerRef, engine } = useLayout();

  useEffect(() => { load(); }, [load]);

  const handleDragEnd = useCallback(
    (widgetId: string) => (pos: GridRect) => {
      const widgets = config.widgets.map((w) =>
        w.id === widgetId
          ? { ...w, gridX: pos.gridX, gridY: pos.gridY, gridW: pos.gridW, gridH: pos.gridH }
          : w
      );
      updateConfig({ widgets });
    },
    [config.widgets, updateConfig]
  );

  if (!loaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
        <p className="text-lg opacity-60">Loading...</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative overflow-hidden"
      style={{ userSelect: 'none' }}
    >
      <BackgroundLayer />

      {config.widgets
        .filter((w) => w.visible !== false)
        .map((widget) => {
          const Component = widgetComponents[widget.type];
          if (!Component) return null;
          return (
            <Draggable
              key={widget.id}
              engine={engine}
              gridPos={{
                gridX: widget.gridX,
                gridY: widget.gridY,
                gridW: widget.gridW,
                gridH: widget.gridH,
              }}
              onDragEnd={handleDragEnd(widget.id)}
              locked={widget.locked}
              editMode={config.app.editMode}
            >
              <Component />
            </Draggable>
          );
        })}
    </div>
  );
}
