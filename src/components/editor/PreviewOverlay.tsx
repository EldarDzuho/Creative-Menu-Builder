'use client';

import React, { useEffect, useCallback } from 'react';
import { useEditorStore } from '@/store/editorStore';
import ElementRenderer from './ElementRenderer';
import type { Page } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';

function PagePreview({ page }: { page: Page }) {
  const bgStyle = (() => {
    const bg = page.background;
    if (bg.type === 'color') return { backgroundColor: bg.color };
    if (bg.type === 'gradient')
      return { background: `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})` };
    if (bg.type === 'image')
      return {
        backgroundImage: `url(${bg.src})`,
        backgroundSize: bg.fit,
        backgroundPosition: 'center',
        opacity: bg.opacity ?? 1,
      };
    return {};
  })();

  const sorted = [...page.elements]
    .filter((e) => e.visible !== false)
    .sort((a, b) => a.zIndex - b.zIndex);

  // Scale to fit viewport width while maintaining aspect ratio
  return (
    <div className="w-full flex justify-center shrink-0" style={{ aspectRatio: `${page.width} / ${page.height}` }}>
      <div
        className="relative w-full h-full"
        style={{
          maxWidth: page.width,
          aspectRatio: `${page.width} / ${page.height}`,
          ...bgStyle,
        }}
      >
        {/* Scale factor: rendered width / original width */}
        <div
          className="absolute inset-0 origin-top-left"
          style={{ transform: `scale(var(--preview-scale, 1))` }}
        >
          {sorted.map((el) => (
            <div
              key={el.id}
              className="absolute"
              style={{
                left: el.x,
                top: el.y,
                width: el.w,
                height: el.h,
                transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                zIndex: el.zIndex,
              }}
            >
              <ElementRenderer element={el} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PreviewOverlay() {
  const project = useEditorStore((s) => s.project);
  const previewMode = useEditorStore((s) => s.previewMode);
  const setPreviewMode = useEditorStore((s) => s.setPreviewMode);
  const t = useTranslation();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewMode(false);
    },
    [setPreviewMode],
  );

  useEffect(() => {
    if (previewMode) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [previewMode, handleKeyDown]);

  // Compute scale on mount and resize
  useEffect(() => {
    if (!previewMode) return;
    const update = () => {
      const vw = window.innerWidth;
      project.pages.forEach((page) => {
        const scale = Math.min(1, vw / page.width);
        const el = document.getElementById(`preview-page-${page.id}`);
        if (el) el.style.setProperty('--preview-scale', String(scale));
      });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [previewMode, project.pages]);

  if (!previewMode) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black flex flex-col">
      {/* Close button */}
      <button
        onClick={() => setPreviewMode(false)}
        className="fixed top-4 right-4 z-[10000] w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
        title={t('exitPreview')}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Scrollable pages */}
      <div className="flex-1 overflow-y-auto snap-y snap-mandatory">
        {project.pages.map((page) => (
          <div
            key={page.id}
            id={`preview-page-${page.id}`}
            className="min-h-screen flex items-center justify-center snap-start"
          >
            <PagePreview page={page} />
          </div>
        ))}
      </div>
    </div>
  );
}
