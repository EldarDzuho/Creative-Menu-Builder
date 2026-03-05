'use client';

import React, { useState } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { useTranslation } from '@/hooks/useTranslation';

export default function DesignPanel() {
  const project = useEditorStore((s) => s.project);
  const setActivePage = useEditorStore((s) => s.setActivePage);
  const addPage = useEditorStore((s) => s.addPage);
  const deletePage = useEditorStore((s) => s.deletePage);
  const duplicatePage = useEditorStore((s) => s.duplicatePage);
  const renamePage = useEditorStore((s) => s.renamePage);
  const reorderPage = useEditorStore((s) => s.reorderPage);

  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState('');
  const t = useTranslation();

  const startRename = (id: string, currentName: string) => {
    setRenameId(id);
    setRenameVal(currentName);
  };

  const commitRename = () => {
    if (renameId && renameVal.trim()) {
      renamePage(renameId, renameVal.trim());
    }
    setRenameId(null);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">{t('pages')}</h2>
        <div className="space-y-1.5">
          <button
            onClick={() => addPage()}
            className="w-full px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-xs font-medium transition-colors text-left"
          >
            {t('addA4Page')}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="grid grid-cols-2 gap-3">
          {project.pages.map((page, idx) => (
            <div
              key={page.id}
              onClick={() => setActivePage(page.id)}
              className={`group relative rounded-lg overflow-hidden cursor-pointer transition-all ${
                project.activePageId === page.id
                  ? 'ring-2 ring-purple-500 ring-offset-2'
                  : 'ring-1 ring-gray-200 hover:ring-gray-300'
              }`}
            >
              {/* Thumbnail */}
              <div
                className="aspect-[3/4] w-full"
                style={{
                  background:
                    page.background.type === 'color'
                      ? page.background.color
                      : page.background.type === 'gradient'
                      ? `linear-gradient(${page.background.angle}deg, ${page.background.from}, ${page.background.to})`
                      : '#ffffff',
                }}
              >
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-[9px] text-gray-400 font-medium">
                    {page.width}×{page.height}
                  </span>
                </div>
              </div>

              {/* Page name */}
              <div className="px-1.5 py-1 bg-white">
                {renameId === page.id ? (
                  <input
                    className="w-full text-[11px] text-gray-700 bg-gray-50 border border-gray-300 rounded px-1 py-0.5 outline-none focus:border-purple-400"
                    value={renameVal}
                    autoFocus
                    onChange={(e) => setRenameVal(e.target.value)}
                    onBlur={commitRename}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitRename();
                      if (e.key === 'Escape') setRenameId(null);
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <p className="text-[11px] text-gray-600 truncate">{page.name}</p>
                )}
              </div>

              {/* Hover actions */}
              <div className="absolute top-1 right-1 hidden group-hover:flex gap-0.5">
                <button
                  onClick={(e) => { e.stopPropagation(); startRename(page.id, page.name); }}
                  className="w-5 h-5 bg-white/90 hover:bg-white rounded text-[10px] flex items-center justify-center shadow-sm"
                  title={t('rename')}
                >✎</button>
                <button
                  onClick={(e) => { e.stopPropagation(); reorderPage(page.id, 'up'); }}
                  className="w-5 h-5 bg-white/90 hover:bg-white rounded text-[10px] flex items-center justify-center shadow-sm"
                  title={t('moveUp')}
                  style={{ visibility: idx > 0 ? 'visible' : 'hidden' }}
                >↑</button>
                <button
                  onClick={(e) => { e.stopPropagation(); reorderPage(page.id, 'down'); }}
                  className="w-5 h-5 bg-white/90 hover:bg-white rounded text-[10px] flex items-center justify-center shadow-sm"
                  title={t('moveDown')}
                  style={{ visibility: idx < project.pages.length - 1 ? 'visible' : 'hidden' }}
                >↓</button>
                <button
                  onClick={(e) => { e.stopPropagation(); duplicatePage(page.id); }}
                  className="w-5 h-5 bg-white/90 hover:bg-white rounded text-[10px] flex items-center justify-center shadow-sm"
                  title={t('duplicate')}
                >⧉</button>
                <button
                  onClick={(e) => { e.stopPropagation(); deletePage(page.id); }}
                  className="w-5 h-5 bg-white/90 hover:bg-red-50 rounded text-[10px] flex items-center justify-center shadow-sm text-red-500"
                  title={t('delete_')}
                >✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
