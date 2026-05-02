import React, { useRef, useCallback, useState } from 'react';
import { GridRect, PixelRect } from '../modules/layout/types';
import { GridEngine } from '../modules/layout/gridEngine';

interface Props {
  engine: GridEngine;
  gridPos: GridRect;
  onDragEnd: (pos: GridRect) => void;
  locked?: boolean;
  editMode?: boolean;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const DRAG_THRESHOLD = 3;
const INTERACTIVE_SELECTOR = 'button, input, select, a, textarea, [role="button"]';

export const Draggable: React.FC<Props> = ({
  engine,
  gridPos,
  onDragEnd,
  locked,
  editMode,
  children,
  className,
  style,
}) => {
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startPixel: PixelRect;
    latestGrid: GridRect;
    hasMoved: boolean;
  } | null>(null);
  const [dragPreview, setDragPreview] = useState({
    active: false,
    dx: 0,
    dy: 0,
  });

  const pixel = engine.gridToPixel(gridPos);

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      dragRef.current = null;
      setDragPreview({ active: false, dx: 0, dy: 0 });

      if (drag.hasMoved) {
        onDragEnd(drag.latestGrid);
      }
    },
    [onDragEnd]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (locked || !editMode || e.button !== 0) return;
      if ((e.target as HTMLElement).closest(INTERACTIVE_SELECTOR)) return;
      e.preventDefault();

      const startPixel = engine.gridToPixel(gridPos);
      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startPixel,
        latestGrid: { ...gridPos },
        hasMoved: false,
      };

      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [locked, editMode, engine, gridPos]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;

      if (!drag.hasMoved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;

      drag.hasMoved = true;
      drag.latestGrid = engine.snapPixelToGrid(
        drag.startPixel.x + dx,
        drag.startPixel.y + dy,
        drag.startPixel.w,
        drag.startPixel.h
      );
      setDragPreview({ active: true, dx, dy });

      e.preventDefault();
    },
    [engine]
  );

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      className={className}
      style={{
        ...style,
        position: 'absolute',
        left: pixel.x,
        top: pixel.y,
        width: pixel.w,
        height: pixel.h,
        transform: dragPreview.active
          ? `translate3d(${dragPreview.dx}px, ${dragPreview.dy}px, 0)`
          : style?.transform,
        zIndex: dragPreview.active ? 1000 : style?.zIndex,
        transition: dragPreview.active ? 'none' : style?.transition,
        cursor: editMode && !locked ? (dragPreview.active ? 'grabbing' : 'grab') : style?.cursor ?? 'default',
        touchAction: editMode && !locked ? 'none' : style?.touchAction,
        willChange: dragPreview.active ? 'transform' : style?.willChange,
        ...(editMode && !locked ? { outline: '1px dashed rgba(255,255,255,0.25)', outlineOffset: '-1px' } : {}),
      }}
    >
      {children}
    </div>
  );
};
