import type { BackgroundConfig } from '../../types/background';
import type { ThemeMode } from '../../types/config';

export type SurfaceTheme = 'light' | 'dark';

const LIGHT_INK = '#f4f7ff';
const DARK_INK = '#1c2d49';
const DARK_BACKDROP_THRESHOLD = 0.22;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function channelToLinear(value: number) {
  const normalized = value / 255;
  return normalized <= 0.04045
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

function getColorChannels(color: string): [number, number, number] | null {
  const normalized = color.trim();
  const shortHex = /^#([0-9a-f]{3})$/i.exec(normalized);
  const fullHex = /^#([0-9a-f]{6})$/i.exec(normalized);
  if (!shortHex && !fullHex) return null;

  const hex = shortHex
    ? shortHex[1].split('').map((character) => character + character).join('')
    : fullHex![1];
  return [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16)) as [number, number, number];
}

function getChannelsLuminance([red, green, blue]: [number, number, number]) {
  return 0.2126 * channelToLinear(red) + 0.7152 * channelToLinear(green) + 0.0722 * channelToLinear(blue);
}

export function getColorLuminance(color: string): number | null {
  const channels = getColorChannels(color);
  return channels ? getChannelsLuminance(channels) : null;
}

export function resolveSurfaceTheme(background: BackgroundConfig, mode: ThemeMode = 'auto'): SurfaceTheme {
  if (mode === 'light' || mode === 'dark') return mode;

  if (background.type === 'color' || background.type === 'none') {
    const channels = getColorChannels(background.color);
    if (!channels) return 'light';

    const brightness = clamp(background.brightness, 0, 1);
    const maskOpacity = clamp(background.maskOpacity, 0, 1);
    const factor = brightness * (1 - maskOpacity);
    // CSS brightness and a black mask scale the sRGB channels, not linear light.
    const effectiveLuminance = getChannelsLuminance(
      channels.map((channel) => channel * factor) as [number, number, number]
    );
    return effectiveLuminance < DARK_BACKDROP_THRESHOLD ? 'dark' : 'light';
  }

  // Custom photos and videos vary too much to judge from metadata alone.
  // Keep the light theme as the automatic fallback; the appearance setting
  // lets the user choose the dark variant for a dark photo or video.
  return 'light';
}

export function ensureReadableInk(color: string, theme: SurfaceTheme): string {
  const luminance = getColorLuminance(color);
  if (luminance === null) return color;

  if (theme === 'dark' && luminance < 0.42) return LIGHT_INK;
  if (theme === 'light' && luminance > 0.72) return DARK_INK;
  return color;
}
