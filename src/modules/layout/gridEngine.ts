import { GridRect, PixelRect, GridConfig } from './types';

export class GridEngine {
  private config: GridConfig;
  private containerW = 1920;
  private containerH = 1080;

  constructor(config: GridConfig) {
    this.config = config;
  }

  updateContainer(w: number, h: number): void {
    this.containerW = w;
    this.containerH = h;
  }

  get cellW(): number {
    return (this.containerW - this.config.margin * 2) / this.config.columns;
  }

  get cellH(): number {
    const availH = this.containerH - this.config.margin * 2 - this.config.topPadding;
    return availH / this.config.rows;
  }

  get originX(): number {
    return this.config.margin;
  }

  get originY(): number {
    return this.config.margin + this.config.topPadding;
  }

  gridToPixel(grid: GridRect): PixelRect {
    const x = this.originX + grid.gridX * this.cellW;
    const y = this.originY + grid.gridY * this.cellH;
    const w = grid.gridW * this.cellW;
    const h = grid.gridH * this.cellH;
    return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
  }

  pixelToGrid(px: number, py: number): { col: number; row: number } {
    const col = Math.round((px - this.originX) / this.cellW);
    const row = Math.round((py - this.originY) / this.cellH);
    return {
      col: Math.max(0, Math.min(col, this.config.columns - 1)),
      row: Math.max(0, Math.min(row, this.config.rows - 1)),
    };
  }

  snapPixelToGrid(px: number, py: number, pw: number, ph: number): GridRect {
    if (!this.config.snapEnabled) {
      return {
        gridX: (px - this.originX) / this.cellW,
        gridY: (py - this.originY) / this.cellH,
        gridW: pw / this.cellW,
        gridH: ph / this.cellH,
      };
    }
    const { col, row } = this.pixelToGrid(px, py);
    const w = Math.round(pw / this.cellW);
    const h = Math.round(ph / this.cellH);
    return {
      gridX: col,
      gridY: row,
      gridW: Math.max(1, w),
      gridH: Math.max(1, h),
    };
  }

  getSnapGuides(px: number, py: number, pw: number, ph: number): { x: number[]; y: number[] } {
    const snapThreshold = this.cellW * 0.25;
    const guidesX: number[] = [];
    const guidesY: number[] = [];

    for (let c = 0; c <= this.config.columns; c++) {
      const lineX = this.originX + c * this.cellW;
      if (Math.abs(px - lineX) < snapThreshold) guidesX.push(lineX);
      if (Math.abs(px + pw - lineX) < snapThreshold) guidesX.push(lineX);
    }
    for (let r = 0; r <= this.config.rows; r++) {
      const lineY = this.originY + r * this.cellH;
      if (Math.abs(py - lineY) < snapThreshold) guidesY.push(lineY);
      if (Math.abs(py + ph - lineY) < snapThreshold) guidesY.push(lineY);
    }

    return { x: guidesX, y: guidesY };
  }
}
