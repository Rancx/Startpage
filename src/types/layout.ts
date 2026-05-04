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
  linkIconSize: number;
  linkCardWidth: number;
  linkCardHeight: number;
  folderSize: number;
  showFolderLabels: boolean;
  freeItems?: Record<string, FreeLayoutItem>;
}

export interface FreeLayoutItem {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  gridColumns: 48,
  gridRows: 36,
  gridSnap: false,
  gridVisible: false,
  pageMargin: 16,
  topPadding: 40,
  linkIconSize: 72,
  linkCardWidth: 190,
  linkCardHeight: 64,
  folderSize: 176,
  showFolderLabels: false,
  freeItems: {
    time: { x: 50, y: 29, width: 720, height: 150 },
    search: { x: 50, y: 48, width: 720, height: 96 },
  },
};
