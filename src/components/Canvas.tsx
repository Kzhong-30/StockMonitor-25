import React, { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAppStore } from '../store';
import { ElementRenderer } from './ElementRenderer';
import type { CanvasElement } from '../types';

gsap.registerPlugin(ScrollTrigger);

export const Canvas: React.FC = () => {
  const {
    project,
    selectedElementId,
    setSelectedElementId,
    updateElement,
    deleteElement,
    duplicateElement,
    isPreviewMode,
  } = useAppStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeInfo, setResizeInfo] = useState<{ id: string; handle: string; startX: number; startY: number; startW: number; startH: number } | null>(null);

  useEffect(() => {
    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill());
    };
  }, []);

  const handleCanvasClick = () => {
    if (!isPreviewMode) {
      setSelectedElementId(null);
    }
  };

  const handleElementMouseDown = (e: React.MouseEvent, element: CanvasElement) => {
    if (isPreviewMode) return;
    e.stopPropagation();
    setSelectedElementId(element.id);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return;
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top + (containerRef.current?.scrollTop || 0),
    });
    setDragging(element.id);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();

    if (dragging) {
      const newX = e.clientX - containerRect.left - dragOffset.x;
      const newY = e.clientY - containerRect.top - dragOffset.y + (containerRef.current.scrollTop || 0);
      updateElement(dragging, {
        x: Math.max(0, Math.round(newX)),
        y: Math.max(0, Math.round(newY)),
      });
    }

    if (resizeInfo) {
      const dx = e.clientX - resizeInfo.startX;
      const dy = e.clientY - resizeInfo.startY;
      let newW = resizeInfo.startW;
      let newH = resizeInfo.startH;

      if (resizeInfo.handle.includes('e')) newW = Math.max(50, resizeInfo.startW + dx);
      if (resizeInfo.handle.includes('w')) newW = Math.max(50, resizeInfo.startW - dx);
      if (resizeInfo.handle.includes('s')) newH = Math.max(30, resizeInfo.startH + dy);
      if (resizeInfo.handle.includes('n')) newH = Math.max(30, resizeInfo.startH - dy);

      updateElement(resizeInfo.id, {
        width: Math.round(newW),
        height: Math.round(newH),
      });
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
    setResizeInfo(null);
  };

  const handleResizeStart = (e: React.MouseEvent, element: CanvasElement, handle: string) => {
    if (isPreviewMode) return;
    e.stopPropagation();
    setResizeInfo({
      id: element.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startW: element.width,
      startH: element.height,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isPreviewMode || !selectedElementId) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      deleteElement(selectedElementId);
    }
    if (e.key === 'd' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      duplicateElement(selectedElementId);
    }
  };

  const renderResizeHandles = (element: CanvasElement) => {
    if (!isSelected(element.id) || isPreviewMode) return null;
    const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
    const positions: Record<string, React.CSSProperties> = {
      nw: { top: -6, left: -6, cursor: 'nw-resize' },
      n: { top: -6, left: '50%', transform: 'translateX(-50%)', cursor: 'n-resize' },
      ne: { top: -6, right: -6, cursor: 'ne-resize' },
      e: { top: '50%', right: -6, transform: 'translateY(-50%)', cursor: 'e-resize' },
      se: { bottom: -6, right: -6, cursor: 'se-resize' },
      s: { bottom: -6, left: '50%', transform: 'translateX(-50%)', cursor: 's-resize' },
      sw: { bottom: -6, left: -6, cursor: 'sw-resize' },
      w: { top: '50%', left: -6, transform: 'translateY(-50%)', cursor: 'w-resize' },
    };
    return (
      <>
        {handles.map((h) => (
          <div
            key={h}
            onMouseDown={(e) => handleResizeStart(e, element, h)}
            style={{
              position: 'absolute',
              width: 10,
              height: 10,
              background: '#3b82f6',
              border: '2px solid white',
              borderRadius: 2,
              ...positions[h],
              zIndex: 100,
            }}
          />
        ))}
      </>
    );
  };

  const isSelected = (id: string) => selectedElementId === id;

  return (
    <div
      ref={containerRef}
      className="canvas-container"
      onClick={handleCanvasClick}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      style={{
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        background: isPreviewMode
          ? 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)'
          : `
            repeating-linear-gradient(
              0deg,
              #f1f5f9,
              #f1f5f9 1px,
              transparent 1px,
              transparent 20px
            ),
            repeating-linear-gradient(
              90deg,
              #f1f5f9,
              #f1f5f9 1px,
              transparent 1px,
              transparent 20px
            )
          `,
        position: 'relative',
        outline: 'none',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 1200,
          height: project.canvasHeight,
          margin: '0 auto',
          background: isPreviewMode ? 'transparent' : 'white',
          boxShadow: isPreviewMode ? 'none' : '0 0 0 1px #e2e8f0',
        }}
      >
        {project.elements.map((element) => (
          <div
            key={element.id}
            style={{
              position: 'absolute',
              left: element.x,
              top: element.y,
              width: element.width,
              height: element.height,
            }}
            onMouseDown={(e) => handleElementMouseDown(e, element)}
          >
            <ElementRenderer element={element} isPreview={isPreviewMode} />
            {renderResizeHandles(element)}
            {isSelected(element.id) && !isPreviewMode && (
              <div
                style={{
                  position: 'absolute',
                  top: -32,
                  right: 0,
                  display: 'flex',
                  gap: 4,
                  zIndex: 101,
                }}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); duplicateElement(element.id); }}
                  style={buttonStyle('#3b82f6')}
                  title="复制 (Ctrl/⌘ + D)"
                >
                  📋
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteElement(element.id); }}
                  style={buttonStyle('#ef4444')}
                  title="删除 (Delete)"
                >
                  🗑️
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const buttonStyle = (color: string): React.CSSProperties => ({
  width: 28,
  height: 28,
  border: 'none',
  borderRadius: 6,
  background: color,
  color: 'white',
  cursor: 'pointer',
  fontSize: 14,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
});
