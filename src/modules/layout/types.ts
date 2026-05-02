export interface GridCell {
  col: number;
  row: number;
}

export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GridRect {
  gridX: number;
  gridY: number;
  gridW: number;
  gridH: number;
}

export interface GridConfig {
  columns: number;
  rows: number;
  margin: number;
  topPadding: number;
  snapEnabled: boolean;
}
