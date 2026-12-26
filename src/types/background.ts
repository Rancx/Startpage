export interface BackgroundConfig {
  type: 'none' | 'image' | 'video' | 'color';
  color: string;
  imageUrl: string;
  videoUrl: string;
  fillMode: 'cover' | 'contain' | 'stretch' | 'center';
  brightness: number;
  blur: number;
  maskOpacity: number;
  videoMuted: boolean;
  videoLoop: boolean;
}

export const DEFAULT_BACKGROUND: BackgroundConfig = {
  type: 'image', color: '#eaf2fb', imageUrl: '/wallpapers/dawn.webp', videoUrl: '',
  fillMode: 'cover', brightness: 1, blur: 0, maskOpacity: 0,
  videoMuted: true, videoLoop: true,
};
