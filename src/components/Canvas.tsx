import { useRef, useEffect, useState } from 'react';
import type { FC, MouseEvent as ReactMouseEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAppStore } from '../store';
import { ElementRenderer } from './ElementRenderer';
import type { CanvasElement } from '../types';
import styles from './Canvas.module.css';

gsap.registerPlugin(ScrollTrigger);

const isEditableElement = (el: HTMLElement | null): boolean => {
  let current = el;
  while (current) {
    const tag = current.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || current.isContentEditable) {
      return true;
    }
    current = current.parentElement as HTMLElement | null;
  }
  return false;
};

const CANVAS_WIDTH = 1200;

export const Canvas: FC = () => {
  const {
    project,
    selectedElementId,
    setSelectedElementId,
    updateElement,
    deleteElement,
    duplicateElement,
    isPreviewMode,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useAppStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeInfo, setResizeInfo] = useState<{ id: string; handle: string; startX: number; startY: number; startW: number; startH: number; elementX: number; elementY: number } | null>(null);

  useEffect(() => {
    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill());
    };
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (isPreviewMode) return;

      const active = document.activeElement as HTMLElement | null;
      if (isEditableElement(active)) return;

      const isCtrl = e.ctrlKey || e.metaKey;

      if (isCtrl && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
        return;
      }

      if (isCtrl && e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        redo();
        return;
      }

      if (isCtrl && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isPreviewMode, undo, redo]);

  const handleCanvasClick = () => {
    if (!isPreviewMode) {
      setSelectedElementId(null);
    }
  };

  const handleElementMouseDown = (e: ReactMouseEvent, element: CanvasElement) => {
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

  const handleMouseMove = (e: ReactMouseEvent) => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();

    if (dragging) {
      const element = project.elements.find((el) => el.id === dragging);
      if (!element) return;

      const rawX = e.clientX - containerRect.left - dragOffset.x;
      const rawY = e.clientY - containerRect.top - dragOffset.y + (containerRef.current.scrollTop || 0);

      const maxX = CANVAS_WIDTH - element.width;
      const maxY = project.canvasHeight - element.height;

      const newX = Math.max(0, Math.min(maxX, Math.round(rawX)));
      const newY = Math.max(0, Math.min(maxY, Math.round(rawY)));

      updateElement(dragging, {
        x: newX,
        y: newY,
      });
    }

    if (resizeInfo) {
      const dx = e.clientX - resizeInfo.startX;
      const dy = e.clientY - resizeInfo.startY;
      let newW = resizeInfo.startW;
      let newH = resizeInfo.startH;
      let newX = resizeInfo.elementX;
      let newY = resizeInfo.elementY;

      if (resizeInfo.handle.includes('e')) {
        newW = Math.max(50, Math.min(CANVAS_WIDTH - resizeInfo.elementX, resizeInfo.startW + dx));
      }
      if (resizeInfo.handle.includes('w')) {
        newW = Math.max(50, Math.min(resizeInfo.startW + resizeInfo.elementX, resizeInfo.startW - dx));
        newX = resizeInfo.elementX + (resizeInfo.startW - newW);
      }
      if (resizeInfo.handle.includes('s')) {
        newH = Math.max(30, Math.min(project.canvasHeight - resizeInfo.elementY, resizeInfo.startH + dy));
      }
      if (resizeInfo.handle.includes('n')) {
        newH = Math.max(30, Math.min(resizeInfo.startH + resizeInfo.elementY, resizeInfo.startH - dy));
        newY = resizeInfo.elementY + (resizeInfo.startH - newH);
      }

      updateElement(resizeInfo.id, {
        width: Math.round(newW),
        height: Math.round(newH),
        x: Math.round(newX),
        y: Math.round(newY),
      });
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
    setResizeInfo(null);
  };

  const handleResizeStart = (e: ReactMouseEvent, element: CanvasElement, handle: string) => {
    if (isPreviewMode) return;
    e.stopPropagation();
    setResizeInfo({
      id: element.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startW: element.width,
      startH: element.height,
      elementX: element.x,
      elementY: element.y,
    });
  };

  const handleKeyDown = (e: ReactKeyboardEvent) => {
    if (isPreviewMode) return;

    const isCtrl = e.ctrlKey || e.metaKey;

    if (!selectedElementId) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      deleteElement(selectedElementId);
    }
    if (e.key === 'd' && isCtrl) {
      e.preventDefault();
      duplicateElement(selectedElementId);
    }
  };

  const renderResizeHandles = (element: CanvasElement) => {
    if (!isSelected(element.id) || isPreviewMode) return null;
    const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
    const handleClasses: Record<string, string> = {
      nw: styles.resizeHandleNw,
      n: styles.resizeHandleN,
      ne: styles.resizeHandleNe,
      e: styles.resizeHandleE,
      se: styles.resizeHandleSe,
      s: styles.resizeHandleS,
      sw: styles.resizeHandleSw,
      w: styles.resizeHandleW,
    };
    return (
      <>
        {handles.map((h) => (
          <div
            key={h}
            className={`${styles.resizeHandle} ${handleClasses[h]}`}
            onMouseDown={(e) => handleResizeStart(e, element, h)}
          />
        ))}
      </>
    );
  };

  const isSelected = (id: string) => selectedElementId === id;

  const containerClasses = `${styles.canvasContainer} ${isPreviewMode ? styles.canvasContainerPreview : styles.canvasContainerEdit}`;
  const stageClasses = `${styles.canvasStage} ${isPreviewMode ? styles.canvasStagePreview : styles.canvasStageEdit}`;

  return (
    <div
      ref={containerRef}
      className={containerClasses}
      onClick={handleCanvasClick}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {!isPreviewMode && (
        <div className={styles.historyIndicator}>
          <span className={styles.historyItem}>
            <span className={`${styles.historyDot} ${canUndo ? styles.historyDotActive : styles.historyDotInactive}`} />
            撤销
            <span className={styles.historyHint}>
              Ctrl/⌘+Z
            </span>
          </span>
          <span className={styles.historyDivider}>|</span>
          <span className={styles.historyItem}>
            <span className={`${styles.historyDot} ${canRedo ? styles.historyDotActive : styles.historyDotInactive}`} />
            重做
            <span className={styles.historyHint}>
              Ctrl/⌘+⇧+Z / Ctrl/⌘+Y
            </span>
          </span>
        </div>
      )}
      <div
        className={stageClasses}
        style={{
          height: project.canvasHeight,
        }}
      >
        {project.elements.map((element) => (
          <div
            key={element.id}
            className={styles.elementWrapper}
            style={{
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
              <div className={styles.actionToolbar}>
                <button
                  className={`${styles.actionBtn} ${styles.actionBtnCopy}`}
                  onClick={(e) => { e.stopPropagation(); duplicateElement(element.id); }}
                  title="复制 (Ctrl/⌘ + D)"
                >
                  📋
                </button>
                <button
                  className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
                  onClick={(e) => { e.stopPropagation(); deleteElement(element.id); }}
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
