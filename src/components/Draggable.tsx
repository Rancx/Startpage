import React, { useRef, useCallback } from 'react';
import { GridRect } from '../modules/layout/types';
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
    isDragging: boolean;
    startX: number;
    startY: number;
    startGrid: GridRect;
  } | null>(null);

  const pixel = engine.gridToPixel(gridPos);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (locked || !editMode) return;
      if ((e.target as HTMLElement).closest('button, input, select, a, textarea')) return;
      e.preventDefault();

      const el = e.currentTarget as HTMLElement;
      dragRef.current = {
        isDragging: true,
        startX: e.clientX,
        startY: e.clientY,
        startGrid: { ...gridPos },
      };

      const handleMouseMove = (ev: MouseEvent) => {
        if (!dragRef.current?.isDragging) return;
        const dx = ev.clientX - dragRef.current.startX;
        const dy = ev.clientY - dragRef.current.startY;
        const newX = pixel.x + dx;
        const newY = pixel.y + dy;
        const snapped = engine.snapPixelToGrid(newX, newY, pixel.w, pixel.h);
        el.style.left = `${engine.gridToPixel(snapped).x}px`;
        el.style.top = `${engine.gridToPixel(snapped).y}px`;
        el.style.zIndex = '1000';
        el.style.transition = 'none';
      };

      const handleMouseUp = (ev: MouseEvent) => {
        if (!dragRef.current?.isDragging) return;
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);

        const dx = ev.clientX - dragRef.current.startX;
        const dy = ev.clientY - dragRef.current.startY;
        const newX = pixel.x + dx;
        const newY = pixel.y + dy;
        const snapped = engine.snapPixelToGrid(newX, newY, pixel.w, pixel.h);

        el.style.left = '';
        el.style.top = '';
        el.style.zIndex = '';
        el.style.transition = '';

        dragRef.current = null;
        onDragEnd(snapped);
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    },
    [locked, editMode, engine, pixel, gridPos, onDragEnd]
  );

  return (
    <div
      onMouseDown={handleMouseDown}
      className={className}
      style={{
        position: 'absolute',
        left: pixel.x,
        top: pixel.y,
        width: pixel.w,
        height: pixel.h,
        cursor: editMode && !locked ? 'grab' : 'default',
        ...(editMode && !locked ? { outline: '1px dashed rgba(255,255,255,0.25)', outlineOffset: '-1px' } : {}),
        ...style,
      }}
    >
      {children}
    </div>
  );
};
