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
  type: 'color', color: '#1a1a2e', imageUrl: '', videoUrl: '',
  fillMode: 'cover', brightness: 0.7, blur: 0, maskOpacity: 0.3,
  videoMuted: true, videoLoop: true,
};
