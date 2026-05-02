export interface GeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

export interface CurrentWeather {
  temperature: number;
  windspeed: number;
  humidity: number;
  weatherCode: number;
  description: string;
}

export interface DailyForecast {
  date: string;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
}

export interface WeatherData {
  current: CurrentWeather;
  daily: DailyForecast[];
  city: string;
}

const WEATHER_CODES: Record<number, string> = {
  0: '晴天', 1: '大部晴朗', 2: '多云', 3: '阴天',
  45: '雾', 48: '雾凇', 51: '小毛毛雨', 53: '毛毛雨', 55: '大毛毛雨',
  61: '小雨', 63: '中雨', 65: '大雨', 71: '小雪', 73: '中雪', 75: '大雪',
  80: '阵雨', 81: '中阵雨', 82: '大阵雨', 85: '小阵雪', 86: '大阵雪',
  95: '雷暴', 96: '冰雹雷暴', 99: '大冰雹雷暴',
};

export function weatherCodeToText(code: number): string {
  return WEATHER_CODES[code] || '未知';
}
