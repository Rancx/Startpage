export interface GridPosition {
  gridX: number;
  gridY: number;
  gridW: number;
  gridH: number;
}

export interface LayoutElement {
  id: string;
  type: 'search' | 'shortcut' | 'widget' | 'clock';
  position: GridPosition;
  locked: boolean;
  visible: boolean;
  opacity: number;
  zIndex: number;
}

export interface LayoutConfig {
  gridColumns: number;
  gridRows: number;
  gridSnap: boolean;
  gridVisible: boolean;
  pageMargin: number;
  topPadding: number;
}

export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  gridColumns: 48,
  gridRows: 36,
  gridSnap: true,
  gridVisible: false,
  pageMargin: 16,
  topPadding: 40,
};
