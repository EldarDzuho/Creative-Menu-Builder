'use client';

import React, { useRef, useCallback, useState, useEffect } from 'react';
import { useEditorStore } from '@/store/editorStore';
import ElementRenderer from './ElementRenderer';
import { bringIntoView } from '@/lib/geometry';
import type { CanvasElement, Page } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';

type Handle = 'tl' | 'tr' | 'bl' | 'br' | 'ml' | 'mr' | 'mt' | 'mb';

const HANDLE_SIZE = 8;
const PAGE_GAP = 40;

const handleCursors: Record<Handle, string> = {
  tl: 'nwse-resize',
  tr: 'nesw-resize',
  bl: 'nesw-resize',
  br: 'nwse-resize',
  ml: 'ew-resize',
  mr: 'ew-resize',
  mt: 'ns-resize',
  mb: 'ns-resize',
};

export default function Canvas() {
  const project = useEditorStore((s) => s.project);
  const zoom = useEditorStore((s) => s.zoom);
  const selectedIds = useEditorStore((s) => s.selectedElementIds);
  const selectElement = useEditorStore((s) => s.selectElement);
  const deselectAll = useEditorStore((s) => s.deselectAll);
  const updateElement = useEditorStore((s) => s.updateElement);
  const addPage = useEditorStore((s) => s.addPage);
  const setActivePage = useEditorStore((s) => s.setActivePage);
  const scrollToPageId = useEditorStore((s) => s.scrollToPageId);
  const clearScrollToPage = useEditorStore((s) => s.clearScrollToPage);
  const t = useTranslation();

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [dragging, setDragging] = useState<{
    id: string;
    pageId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [resizing, setResizing] = useState<{
    id: string;
    pageId: string;
    handle: Handle;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  // Scroll to page when triggered from sidebar
  useEffect(() => {
    if (scrollToPageId) {
      const el = pageRefs.current.get(scrollToPageId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      clearScrollToPage();
    }
  }, [scrollToPageId, clearScrollToPage]);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).dataset.canvasBg) {
        deselectAll();
      }
    },
    [deselectAll],
  );

  const handlePageClick = useCallback(
    (pageId: string) => {
      setActivePage(pageId);
    },
    [setActivePage],
  );

  const handleElementMouseDown = useCallback(
    (e: React.MouseEvent, el: CanvasElement, pageId: string) => {
      e.stopPropagation();
      setActivePage(pageId);
      if (el.locked) {
        selectElement(el.id, e.shiftKey);
        return;
      }
      selectElement(el.id, e.shiftKey);
      setDragging({
        id: el.id,
        pageId,
        startX: e.clientX,
        startY: e.clientY,
        origX: el.x,
        origY: el.y,
      });
    },
    [selectElement, setActivePage],
  );

  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent, el: CanvasElement, handle: Handle, pageId: string) => {
      e.stopPropagation();
      e.preventDefault();
      if (el.locked) return;
      setResizing({
        id: el.id,
        pageId,
        handle,
        startX: e.clientX,
        startY: e.clientY,
        origX: el.x,
        origY: el.y,
        origW: el.w,
        origH: el.h,
      });
    },
    [],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (dragging) {
        const page = project.pages.find((p) => p.id === dragging.pageId);
        if (!page) return;
        const dx = (e.clientX - dragging.startX) / zoom;
        const dy = (e.clientY - dragging.startY) / zoom;
        let nx = dragging.origX + dx;
        let ny = dragging.origY + dy;

        const el = page.elements.find((el) => el.id === dragging.id);
        if (el) {
          const clamped = bringIntoView(nx, ny, el.w, el.h, page.width, page.height);
          nx = clamped.x;
          ny = clamped.y;
        }

        updateElement(dragging.id, { x: Math.round(nx), y: Math.round(ny) });
      }

      if (resizing) {
        const dx = (e.clientX - resizing.startX) / zoom;
        const dy = (e.clientY - resizing.startY) / zoom;
        let { origX: x, origY: y, origW: w, origH: h } = resizing;

        switch (resizing.handle) {
          case 'br': w = Math.max(20, resizing.origW + dx); h = Math.max(20, resizing.origH + dy); break;
          case 'bl': x = resizing.origX + dx; w = Math.max(20, resizing.origW - dx); h = Math.max(20, resizing.origH + dy); break;
          case 'tr': y = resizing.origY + dy; w = Math.max(20, resizing.origW + dx); h = Math.max(20, resizing.origH - dy); break;
          case 'tl': x = resizing.origX + dx; y = resizing.origY + dy; w = Math.max(20, resizing.origW - dx); h = Math.max(20, resizing.origH - dy); break;
          case 'mr': w = Math.max(20, resizing.origW + dx); break;
          case 'ml': x = resizing.origX + dx; w = Math.max(20, resizing.origW - dx); break;
          case 'mb': h = Math.max(20, resizing.origH + dy); break;
          case 'mt': y = resizing.origY + dy; h = Math.max(20, resizing.origH - dy); break;
        }

        updateElement(resizing.id, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
      }
    },
    [dragging, resizing, zoom, updateElement, project.pages],
  );

  const handleMouseUp = useCallback(() => {
    setDragging(null);
    setResizing(null);
  }, []);

  if (project.pages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center canvas-workspace text-gray-400">
        <div className="text-center">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mx-auto mb-3 text-gray-300">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          <p className="text-lg font-medium mb-1">{t('noPages')}</p>
          <p className="text-sm">{t('createFirstPage')}</p>
        </div>
      </div>
    );
  }

  const renderHandles = (el: CanvasElement, pageId: string) => {
    if (!selectedIds.includes(el.id)) return null;
    const handles: { key: Handle; style: React.CSSProperties }[] = [
      { key: 'tl', style: { top: -HANDLE_SIZE / 2, left: -HANDLE_SIZE / 2 } },
      { key: 'tr', style: { top: -HANDLE_SIZE / 2, right: -HANDLE_SIZE / 2 } },
      { key: 'bl', style: { bottom: -HANDLE_SIZE / 2, left: -HANDLE_SIZE / 2 } },
      { key: 'br', style: { bottom: -HANDLE_SIZE / 2, right: -HANDLE_SIZE / 2 } },
      { key: 'mt', style: { top: -HANDLE_SIZE / 2, left: '50%', marginLeft: -HANDLE_SIZE / 2 } },
      { key: 'mb', style: { bottom: -HANDLE_SIZE / 2, left: '50%', marginLeft: -HANDLE_SIZE / 2 } },
      { key: 'ml', style: { top: '50%', left: -HANDLE_SIZE / 2, marginTop: -HANDLE_SIZE / 2 } },
      { key: 'mr', style: { top: '50%', right: -HANDLE_SIZE / 2, marginTop: -HANDLE_SIZE / 2 } },
    ];

    return handles.map(({ key, style }) => (
      <div
        key={key}
        onMouseDown={(e) => handleResizeMouseDown(e, el, key, pageId)}
        className="absolute bg-white border-2 border-purple-500 rounded-sm z-50"
        style={{ width: HANDLE_SIZE, height: HANDLE_SIZE, cursor: handleCursors[key], ...style }}
      />
    ));
  };

  const getBgStyle = (page: Page) => {
    const bg = page.background;
    if (bg.type === 'color') return { backgroundColor: bg.color };
    if (bg.type === 'gradient') return { background: `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})` };
    if (bg.type === 'image') return { backgroundImage: `url(${bg.src})`, backgroundSize: bg.fit, backgroundPosition: 'center', opacity: bg.opacity ?? 1 };
    return {};
  };

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-auto canvas-workspace flex flex-col items-center justify-start"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="flex flex-col items-center py-10">
        {project.pages.map((page, idx) => {
          const sorted = [...page.elements].filter((e) => e.visible !== false).sort((a, b) => a.zIndex - b.zIndex);
          const isActive = page.id === project.activePageId;

          return (
            <div key={page.id} className="flex flex-col items-center" style={{ marginBottom: idx < project.pages.length - 1 ? PAGE_GAP : 0 }}>
              {/* Page label */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] text-gray-400 select-none font-medium">{page.name}</span>
              </div>

              {/* Scaled size wrapper */}
              <div
                ref={(el) => { if (el) pageRefs.current.set(page.id, el); else pageRefs.current.delete(page.id); }}
                style={{ width: page.width * zoom, height: page.height * zoom }}
              >
                {/* The actual page canvas */}
                <div
                  data-canvas-bg="true"
                  onClick={(e) => {
                    if ((e.target as HTMLElement).dataset.canvasBg) {
                      handlePageClick(page.id);
                      deselectAll();
                    }
                  }}
                  className={`relative shadow-lg rounded-sm ${isActive ? 'ring-2 ring-purple-400 ring-offset-2' : ''}`}
                  style={{
                    width: page.width,
                    height: page.height,
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top left',
                    ...getBgStyle(page),
                  }}
                >
                  {sorted.map((el) => (
                    <div
                      key={el.id}
                      onMouseDown={(e) => handleElementMouseDown(e, el, page.id)}
                      className="absolute"
                      style={{
                        left: el.x,
                        top: el.y,
                        width: el.w,
                        height: el.h,
                        transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                        zIndex: el.zIndex,
                        outline: selectedIds.includes(el.id) ? '2px solid #8b5cf6' : undefined,
                        outlineOffset: selectedIds.includes(el.id) ? '1px' : undefined,
                        cursor: el.locked ? 'default' : 'move',
                        opacity: el.visible === false ? 0.3 : 1,
                        userSelect: 'none',
                      }}
                    >
                      <ElementRenderer element={el} />
                      {renderHandles(el, page.id)}
                      {el.locked && selectedIds.includes(el.id) && (
                        <div className="absolute -top-6 left-0 text-[10px] bg-gray-700 text-white px-1.5 py-0.5 rounded flex items-center gap-1">
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3-9H9V6c0-1.66 1.34-3 3-3s3 1.34 3 3v2z"/></svg>
                          {t('locked')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {/* Add page button at bottom */}
        <div className="flex items-center gap-3 mt-6">
          <span className="text-xs text-gray-400 select-none font-medium">
            {project.pages.length} {t('pageCount')}
          </span>
          <button
            onClick={() => addPage()}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-xs text-gray-500 hover:border-gray-400 hover:text-gray-700 hover:bg-white transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            {t('addPage')}
          </button>
        </div>
      </div>
    </div>
  );
}
