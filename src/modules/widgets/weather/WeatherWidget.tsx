import React, { useEffect, useState, useCallback } from 'react';
import { useConfigStore } from '../../../stores/configStore';
import { getWeather } from '../../../services/weather/weatherService';
import { WeatherData, weatherCodeToText } from '../../../services/weather/types';
import { Cloud, Wind, Droplets, Thermometer, RefreshCw } from 'lucide-react';

export const WeatherWidget: React.FC = () => {
  const widgetConfig = useConfigStore((s) => {
    const w = s.config.widgets.find((w) => w.type === 'weather');
    return w?.config as {
      city: string; latitude: number; longitude: number;
      displayMode: string; showFields: Record<string, boolean>;
    } | undefined;
  });

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWeather = useCallback(async (lat: number, lon: number, city: string) => {
    setLoading(true);
    setError('');
    const data = await getWeather(lat, lon, city);
    if (data) setWeather(data);
    else setError('获取天气失败');
    setLoading(false);
  }, []);

  useEffect(() => {
    if (widgetConfig?.latitude && widgetConfig?.longitude) {
      fetchWeather(widgetConfig.latitude, widgetConfig.longitude, widgetConfig.city || '');
    }
  }, [widgetConfig?.latitude, widgetConfig?.longitude, fetchWeather]);

  const handleRefresh = () => {
    if (widgetConfig?.latitude && widgetConfig?.longitude) {
      fetchWeather(widgetConfig.latitude, widgetConfig.longitude, widgetConfig.city || '');
    }
  };

  const showFields = widgetConfig?.showFields || { temperature: true, description: true, wind: true, humidity: true };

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
          <Cloud size={14} className="text-white/50" />
          <span className="text-xs font-medium text-white/60">
            {weather?.city || widgetConfig?.city || '天气'}
          </span>
        </div>
        <button onClick={handleRefresh} className="p-0.5 hover:bg-white/10 rounded transition-colors">
          <RefreshCw size={12} className="text-white/40" />
        </button>
      </div>

      {loading && (
        <div className="flex-1 flex items-center justify-center text-xs text-white/30">加载中...</div>
      )}

      {error && !loading && (
        <div className="flex-1 flex items-center justify-center text-xs text-white/30">{error}</div>
      )}

      {weather && !loading && (
        <div className="flex-1 flex flex-col justify-center gap-1">
          {showFields.temperature && (
            <div className="flex items-center gap-2">
              <Thermometer size={16} className="text-white/40" />
              <span className="text-2xl font-light">{Math.round(weather.current.temperature)}°C</span>
            </div>
          )}
          {showFields.description && (
            <div className="text-xs text-white/50">{weather.current.description}</div>
          )}
          {showFields.wind && (
            <div className="flex items-center gap-1.5 text-[11px] text-white/35">
              <Wind size={10} />
              <span>{weather.current.windspeed} km/h</span>
            </div>
          )}
          {showFields.humidity && (
            <div className="flex items-center gap-1.5 text-[11px] text-white/35">
              <Droplets size={10} />
              <span>{weather.current.humidity}%</span>
            </div>
          )}

          {widgetConfig?.displayMode === 'detailed' && weather.daily.length > 0 && (
            <div className="mt-2 pt-2 border-t border-white/8">
              <div className="text-[10px] text-white/30 mb-1">5日预报</div>
              <div className="flex gap-1">
                {weather.daily.slice(0, 5).map((d) => (
                  <div key={d.date} className="flex-1 text-center text-[10px]">
                    <div className="text-white/30">{d.date.slice(5)}</div>
                    <div className="text-white/60">{weatherCodeToText(d.weatherCode)}</div>
                    <div className="text-white/50">{Math.round(d.maxTemp)}°</div>
                    <div className="text-white/25">{Math.round(d.minTemp)}°</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
