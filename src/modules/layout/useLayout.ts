import { useRef, useState, useCallback, useEffect } from 'react';
import { GridEngine } from './gridEngine';
import { GridConfig, GridRect, PixelRect } from './types';
import { useConfigStore } from '../../stores/configStore';

export function useLayout() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ w: 1920, h: 1080 });
  const [scale, setScale] = useState(1);
  const engineRef = useRef<GridEngine | null>(null);

  const layoutConfig = useConfigStore((s) => s.config.layout);

  const gridConfig: GridConfig = {
    columns: layoutConfig.gridColumns,
    rows: layoutConfig.gridRows,
    margin: layoutConfig.pageMargin,
    topPadding: layoutConfig.topPadding,
    snapEnabled: layoutConfig.gridSnap,
  };

  if (!engineRef.current) {
    engineRef.current = new GridEngine(gridConfig);
  }
  const engine = engineRef.current;

  useEffect(() => {
    engineRef.current = new GridEngine(gridConfig);
  }, [layoutConfig.gridColumns, layoutConfig.gridRows, layoutConfig.pageMargin, layoutConfig.topPadding]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setContainerSize({ w: width, h: height });
        const eng = engineRef.current;
        if (eng) {
          eng.updateContainer(width, height);
          setScale(Math.min(width / 1920, height / 1080));
        }
      }
    });

    observer.observe(el);
    const eng = engineRef.current;
    if (eng) {
      eng.updateContainer(el.clientWidth, el.clientHeight);
      setContainerSize({ w: el.clientWidth, h: el.clientHeight });
    }

    return () => observer.disconnect();
  }, []);

  const toPixel = useCallback(
    (grid: GridRect): PixelRect => {
      const eng = engineRef.current!;
      return eng.gridToPixel(grid);
    },
    [containerSize]
  );

  const toGrid = useCallback(
    (px: number, py: number, pw: number, ph: number): GridRect => {
      const eng = engineRef.current!;
      return eng.snapPixelToGrid(px, py, pw, ph);
    },
    [containerSize]
  );

  return {
    containerRef,
    containerSize,
    scale,
    engine: engineRef.current!,
    toPixel,
    toGrid,
  };
}
