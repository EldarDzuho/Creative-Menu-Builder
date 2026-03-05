'use client';

import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import { useTranslation } from '@/hooks/useTranslation';
import DesignPanel from './panels/DesignPanel';
import ElementsPanel from './panels/ElementsPanel';
import TextPanel from './panels/TextPanel';
import UploadsPanel from './panels/UploadsPanel';
import BackgroundPanel from './panels/BackgroundPanel';
import PagesPanel from './panels/PagesPanel';
import MenuPanel from './panels/MenuPanel';
import TemplatesPanel from './panels/TemplatesPanel';

export default function SidePanel() {
  const activePanel = useEditorStore((s) => s.activePanel);
  const setActivePanel = useEditorStore((s) => s.setActivePanel);
  const t = useTranslation();

  if (!activePanel) return null;

  const panelContent = (() => {
    switch (activePanel) {
      case 'design': return <DesignPanel />;
      case 'elements': return <ElementsPanel />;
      case 'text': return <TextPanel />;
      case 'uploads': return <UploadsPanel />;
      case 'background': return <BackgroundPanel />;
      case 'pages': return <PagesPanel />;
      case 'menu': return <MenuPanel />;
      case 'templates': return <TemplatesPanel />;
      default: return null;
    }
  })();

  return (
    <div className="w-[300px] bg-white border-r border-gray-200 flex flex-col shrink-0 relative panel-enter">
      {/* Panel content */}
      <div className="flex-1 overflow-hidden flex flex-col pr-3">
        {panelContent}
      </div>

      {/* Collapse button (chevron on the right edge, like Canva) */}
      <button
        onClick={() => setActivePanel(null)}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-12 bg-white border border-gray-200 rounded-r-lg flex items-center justify-center shadow-sm hover:bg-gray-50 z-10 transition-colors"
        title={t('closePanel')}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
    </div>
  );
}
