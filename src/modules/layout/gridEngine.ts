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

  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(value, max));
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
    const rawW = pw / this.cellW;
    const rawH = ph / this.cellH;

    if (!this.config.snapEnabled) {
      const gridW = this.clamp(rawW, 1, this.config.columns);
      const gridH = this.clamp(rawH, 1, this.config.rows);
      const maxX = Math.max(0, this.config.columns - gridW);
      const maxY = Math.max(0, this.config.rows - gridH);

      return {
        gridX: this.clamp((px - this.originX) / this.cellW, 0, maxX),
        gridY: this.clamp((py - this.originY) / this.cellH, 0, maxY),
        gridW,
        gridH,
      };
    }

    const w = this.clamp(Math.round(rawW), 1, this.config.columns);
    const h = this.clamp(Math.round(rawH), 1, this.config.rows);
    const maxCol = Math.max(0, this.config.columns - w);
    const maxRow = Math.max(0, this.config.rows - h);
    const col = this.clamp(Math.round((px - this.originX) / this.cellW), 0, maxCol);
    const row = this.clamp(Math.round((py - this.originY) / this.cellH), 0, maxRow);

    return {
      gridX: col,
      gridY: row,
      gridW: w,
      gridH: h,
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
