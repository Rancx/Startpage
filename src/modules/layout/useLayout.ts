import { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { GridEngine } from './gridEngine';
import { GridConfig, GridRect, PixelRect } from './types';
import { useConfigStore } from '../../stores/configStore';

export function useLayout() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ w: 1920, h: 1080 });

  const layoutConfig = useConfigStore((s) => s.config.layout);

  const gridConfig: GridConfig = useMemo(
    () => ({
      columns: layoutConfig.gridColumns,
      rows: layoutConfig.gridRows,
      margin: layoutConfig.pageMargin,
      topPadding: layoutConfig.topPadding,
      snapEnabled: layoutConfig.gridSnap,
    }),
    [
      layoutConfig.gridColumns,
      layoutConfig.gridRows,
      layoutConfig.pageMargin,
      layoutConfig.topPadding,
      layoutConfig.gridSnap,
    ]
  );

  const engine = useMemo(() => {
    const nextEngine = new GridEngine(gridConfig);
    nextEngine.updateContainer(containerSize.w, containerSize.h);
    return nextEngine;
  }, [gridConfig, containerSize.w, containerSize.h]);

  const scale = useMemo(
    () => Math.min(containerSize.w / 1920, containerSize.h / 1080),
    [containerSize.h, containerSize.w]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setContainerSize({ w: width, h: height });
      }
    });

    observer.observe(el);
    setContainerSize({ w: el.clientWidth, h: el.clientHeight });

    return () => observer.disconnect();
  }, []);

  const toPixel = useCallback(
    (grid: GridRect): PixelRect => {
      return engine.gridToPixel(grid);
    },
    [engine]
  );

  const toGrid = useCallback(
    (px: number, py: number, pw: number, ph: number): GridRect => {
      return engine.snapPixelToGrid(px, py, pw, ph);
    },
    [engine]
  );

  return {
    containerRef,
    containerSize,
    scale,
    engine,
    toPixel,
    toGrid,
  };
}
