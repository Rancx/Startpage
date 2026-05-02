export type WidgetType = 'clock' | 'search' | 'shortcuts' | 'calendar' | 'weather' | 'countdown';

export interface WidgetInstance {
  id: string;
  type: WidgetType;
  gridX: number;
  gridY: number;
  gridW: number;
  gridH: number;
  locked: boolean;
  visible: boolean;
  opacity: number;
  config: Record<string, unknown>;
}

export interface CalendarWidgetConfig {
  showLunar: boolean;
  showHoliday: boolean;
  fontSize: number;
  firstDayOfWeek: 0 | 1;
}

export interface WeatherWidgetConfig {
  city: string;
  latitude: number;
  longitude: number;
  displayMode: 'compact' | 'detailed';
  showFields: {
    temperature: boolean;
    description: boolean;
    wind: boolean;
    humidity: boolean;
  };
}

export interface CountdownEvent {
  id: string;
  name: string;
  targetDate: string;
  type: 'memorial' | 'deadline';
  showSeconds: boolean;
}

export interface CountdownWidgetConfig {
  events: CountdownEvent[];
  fontSize: number;
}

export const DEFAULT_WIDGETS: WidgetInstance[] = [
  {
    id: 'w-clock', type: 'clock',
    gridX: 19, gridY: 2, gridW: 10, gridH: 5,
    locked: false, visible: true, opacity: 1, config: {},
  },
  {
    id: 'w-search', type: 'search',
    gridX: 14, gridY: 6, gridW: 20, gridH: 5,
    locked: false, visible: true, opacity: 1, config: {},
  },
  {
    id: 'w-shortcuts', type: 'shortcuts',
    gridX: 4, gridY: 11, gridW: 22, gridH: 10,
    locked: false, visible: true, opacity: 1, config: {},
  },
  {
    id: 'w-calendar', type: 'calendar',
    gridX: 33, gridY: 3, gridW: 14, gridH: 16,
    locked: false, visible: true, opacity: 0.95,
    config: { showLunar: false, showHoliday: false, fontSize: 14, firstDayOfWeek: 1 },
  },
  {
    id: 'w-weather', type: 'weather',
    gridX: 33, gridY: 20, gridW: 14, gridH: 8,
    locked: false, visible: true, opacity: 0.95,
    config: {
      city: 'Beijing', latitude: 39.9042, longitude: 116.4074,
      displayMode: 'compact',
      showFields: { temperature: true, description: true, wind: true, humidity: true },
    },
  },
  {
    id: 'w-countdown', type: 'countdown',
    gridX: 4, gridY: 22, gridW: 14, gridH: 9,
    locked: false, visible: true, opacity: 0.95,
    config: { events: [], fontSize: 28 },
  },
];
