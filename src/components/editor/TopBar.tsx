'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { clamp } from '@/lib/geometry';
import { useTranslation } from '@/hooks/useTranslation';

export default function TopBar() {
  const project = useEditorStore((s) => s.project);
  const zoom = useEditorStore((s) => s.zoom);
  const past = useEditorStore((s) => s.past);
  const future = useEditorStore((s) => s.future);
  const setProjectName = useEditorStore((s) => s.setProjectName);
  const setZoom = useEditorStore((s) => s.setZoom);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const toggleRightSidebar = useEditorStore((s) => s.toggleRightSidebar);
  const setPreviewMode = useEditorStore((s) => s.setPreviewMode);
  const loadFromJSON = useEditorStore((s) => s.loadFromJSON);
  const resetProject = useEditorStore((s) => s.resetProject);
  const language = useEditorStore((s) => s.language);
  const setLanguage = useEditorStore((s) => s.setLanguage);

  const t = useTranslation();
  const importRef = useRef<HTMLInputElement>(null);
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const fileMenuRef = useRef<HTMLDivElement>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFileMenuOpen(false);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result as string);
        if (imported && imported.pages) loadFromJSON(imported);
        else alert(t('invalidProjectFile'));
      } catch { alert(t('failedToParseJson')); }
    };
    reader.readAsText(file);
    e.target.value = '';
    setFileMenuOpen(false);
  };

  // Close file menu on outside click
  const handleOutsideClick = useCallback((e: MouseEvent) => {
    if (fileMenuRef.current && !fileMenuRef.current.contains(e.target as Node)) {
      setFileMenuOpen(false);
    }
  }, []);

  useEffect(() => {
    if (fileMenuOpen) document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [fileMenuOpen, handleOutsideClick]);

  return (
    <header className="h-12 bg-white text-gray-800 flex items-center px-3 gap-1 shrink-0 z-50 border-b border-gray-200">
      {/* ─── Left section: File menu ─── */}
      <div className="relative" ref={fileMenuRef}>
        <button
          onClick={() => setFileMenuOpen((o) => !o)}
          className="px-2.5 py-1.5 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors flex items-center gap-1"
        >
          {t('file')}
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        {fileMenuOpen && (
          <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-[200]">
            <button onClick={() => { resetProject(); setFileMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center gap-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              {t('newProject')}
            </button>
            <button onClick={() => { importRef.current?.click(); }} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center gap-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              {t('importJson')}
            </button>
            <button onClick={handleExport} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center gap-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              {t('exportJson')}
            </button>
            <div className="my-1.5 h-px bg-gray-100" />
            <div className="px-4 py-1.5 text-[10px] text-gray-400 uppercase tracking-wider">{t('savedAutomatically')}</div>
          </div>
        )}
      </div>

      <div className="w-px h-5 bg-gray-200 mx-1" />

      {/* ─── Undo / Redo ─── */}
      <button onClick={undo} disabled={past.length === 0} className="p-1.5 hover:bg-gray-100 rounded-lg disabled:opacity-30 transition-colors" title={t('undoTooltip')}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 105.64-11.36L1 10"/></svg>
      </button>
      <button onClick={redo} disabled={future.length === 0} className="p-1.5 hover:bg-gray-100 rounded-lg disabled:opacity-30 transition-colors" title={t('redoTooltip')}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-5.64-11.36L23 10"/></svg>
      </button>

      {/* ─── Center section: Project name ─── */}
      <div className="flex-1 flex items-center justify-center">
        <input
          className="bg-transparent border border-transparent hover:border-gray-300 focus:border-purple-500 rounded-lg px-3 py-1 text-sm font-medium outline-none text-center max-w-[280px] transition-colors"
          value={project.name}
          onChange={(e) => setProjectName(e.target.value)}
          title={t('projectName')}
        />
      </div>

      {/* ─── Right section: Zoom + Sidebar toggle + Share ─── */}
      <div className="flex items-center gap-1">
        {/* Zoom controls */}
        <button onClick={() => setZoom(clamp(zoom - 0.1, 0.2, 2))} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" title={t('zoomOut')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
        <span className="text-xs font-medium w-10 text-center select-none text-gray-600">{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom(clamp(zoom + 0.1, 0.2, 2))} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" title={t('zoomIn')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>

        <div className="w-px h-5 bg-gray-200 mx-1" />

        {/* Right sidebar toggle */}
        <button onClick={toggleRightSidebar} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" title={t('toggleProperties')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
        </button>

        <div className="w-px h-5 bg-gray-200 mx-1" />

        {/* Preview button */}
        <button
          onClick={() => setPreviewMode(true)}
          className="px-3 py-1.5 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-600 transition-colors flex items-center gap-1.5"
          title={t('previewPresentation')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          {t('preview')}
        </button>

        <div className="w-px h-5 bg-gray-200 mx-1" />

        {/* Language switcher */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'bs' : 'en')}
          className="px-2.5 py-1.5 hover:bg-gray-100 rounded-lg text-xs font-medium text-gray-600 transition-colors"
          title={t('language')}
        >
          {language === 'en' ? 'EN' : 'BS'}
        </button>

        <div className="w-px h-5 bg-gray-200 mx-1" />

        {/* Share / Export button */}
        <button onClick={handleExport} className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
          {t('share')}
        </button>
      </div>

      {/* Hidden import input */}
      <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
    </header>
  );
}
