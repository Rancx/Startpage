import { GeoResult, WeatherData, CurrentWeather, DailyForecast, weatherCodeToText } from './types';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const CACHE_DURATION = 30 * 60 * 1000;

const cache: Record<string, { data: WeatherData; timestamp: number }> = {};

export async function searchCities(query: string): Promise<GeoResult[]> {
  if (!query.trim()) return [];
  const url = `${GEO_URL}?name=${encodeURIComponent(query)}&count=10&language=zh&format=json`;
  try {
    const res = await fetch(url);
    const json = await res.json();
    return (json.results || []).map((r: Record<string, unknown>) => ({
      id: r.id as number,
      name: r.name as string,
      latitude: r.latitude as number,
      longitude: r.longitude as number,
      country: r.country as string,
      admin1: r.admin1 as string | undefined,
    }));
  } catch {
    return [];
  }
}

export async function getWeather(lat: number, lon: number, city: string): Promise<WeatherData | null> {
  const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const cached = cache[cacheKey];
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return { ...cached.data, city };
  }

  const url = `${FORECAST_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
  try {
    const res = await fetch(url);
    const json = await res.json();

    const current: CurrentWeather = {
      temperature: json.current.temperature_2m,
      windspeed: json.current.wind_speed_10m,
      humidity: json.current.relative_humidity_2m,
      weatherCode: json.current.weather_code,
      description: weatherCodeToText(json.current.weather_code),
    };

    const daily: DailyForecast[] = (json.daily.time as string[]).map((date, i) => ({
      date,
      maxTemp: json.daily.temperature_2m_max[i],
      minTemp: json.daily.temperature_2m_min[i],
      weatherCode: json.daily.weather_code[i],
    }));

    const data: WeatherData = { current, daily, city };
    cache[cacheKey] = { data, timestamp: Date.now() };
    return data;
  } catch {
    return null;
  }
}
