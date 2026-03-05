'use client';

import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import { useTranslation } from '@/hooks/useTranslation';

export default function PagesPanel() {
  const project = useEditorStore((s) => s.project);
  const activePage = useEditorStore((s) => s.activePage)();
  const setActivePage = useEditorStore((s) => s.setActivePage);
  const addPage = useEditorStore((s) => s.addPage);
  const deletePage = useEditorStore((s) => s.deletePage);
  const duplicatePage = useEditorStore((s) => s.duplicatePage);
  const t = useTranslation();

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900">{t('pages')}</h2>
        <p className="text-xs text-gray-400 mt-0.5">
          {project.pages.length} {t('pageCount')}
          {activePage && ` · ${t('current')}: ${activePage.width}×${activePage.height}`}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2">
        {project.pages.map((page, idx) => (
          <div
            key={page.id}
            onClick={() => setActivePage(page.id)}
            className={`group flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all ${
              project.activePageId === page.id
                ? 'bg-purple-50 ring-1 ring-purple-200'
                : 'hover:bg-gray-50'
            }`}
          >
            {/* Page number */}
            <div className="w-6 h-6 bg-gray-100 rounded text-[11px] font-semibold text-gray-500 flex items-center justify-center shrink-0">
              {idx + 1}
            </div>

            {/* Thumbnail */}
            <div
              className="w-12 h-16 rounded border border-gray-200 shrink-0"
              style={{
                background:
                  page.background.type === 'color'
                    ? page.background.color
                    : page.background.type === 'gradient'
                    ? `linear-gradient(${page.background.angle}deg, ${page.background.from}, ${page.background.to})`
                    : '#fff',
              }}
            />

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-700 truncate">{page.name}</p>
              <p className="text-[10px] text-gray-400">{page.width}×{page.height}</p>
            </div>

            {/* Actions */}
            <div className="hidden group-hover:flex gap-1 shrink-0">
              <button
                onClick={(e) => { e.stopPropagation(); duplicatePage(page.id); }}
                className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded flex items-center justify-center text-[10px] text-gray-500"
                title={t('duplicate')}
              >⧉</button>
              <button
                onClick={(e) => { e.stopPropagation(); deletePage(page.id); }}
                className="w-6 h-6 bg-gray-100 hover:bg-red-100 rounded flex items-center justify-center text-[10px] text-red-500"
                title={t('delete_')}
              >✕</button>
            </div>
          </div>
        ))}
      </div>

      <div className="px-3 py-4 border-t border-gray-100 space-y-1.5">
        <button
          onClick={() => addPage()}
          className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-600 transition-colors"
        >
          {t('addPageButton')}
        </button>
      </div>
    </div>
  );
}
