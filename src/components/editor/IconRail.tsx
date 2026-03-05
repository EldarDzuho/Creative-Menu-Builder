'use client';

import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import type { SidebarPanel } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';
import type { TranslationKey } from '@/lib/i18n';

interface NavItem {
  id: SidebarPanel;
  labelKey: TranslationKey;
  icon: React.ReactNode;
}

/* ─── SVG Icons (Canva-style) ─── */
const DesignIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const ElementsIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="8" r="4" />
    <rect x="4" y="14" width="7" height="7" rx="1" />
    <polygon points="17,14 21,21 13,21" />
  </svg>
);

const TextIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 4h12" />
    <path d="M12 4v16" />
    <path d="M8 20h8" />
  </svg>
);

const UploadsIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M12 16V4m0 0l-4 4m4-4l4 4" />
    <path d="M4 14v4a2 2 0 002 2h12a2 2 0 002-2v-4" />
  </svg>
);

const PagesIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="3" y="3" width="14" height="18" rx="2" />
    <path d="M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2" />
  </svg>
);

const BackgroundIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3v18" />
    <path d="M3 12h18" />
    <path d="M5.6 5.6l12.8 12.8" />
  </svg>
);

const MenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M4 6h16M4 10h16M4 14h10M4 18h12" />
    <circle cx="19" cy="14" r="1" fill="currentColor" />
    <circle cx="19" cy="18" r="1" fill="currentColor" />
  </svg>
);

const TemplatesIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="3" y="3" width="8" height="10" rx="1" />
    <rect x="13" y="3" width="8" height="6" rx="1" />
    <rect x="3" y="15" width="8" height="6" rx="1" />
    <rect x="13" y="11" width="8" height="10" rx="1" />
  </svg>
);

const navItems: NavItem[] = [
  { id: 'design', labelKey: 'design', icon: <DesignIcon /> },
  { id: 'elements', labelKey: 'elements', icon: <ElementsIcon /> },
  { id: 'text', labelKey: 'textNav', icon: <TextIcon /> },
  { id: 'uploads', labelKey: 'uploads', icon: <UploadsIcon /> },
  { id: 'background', labelKey: 'background', icon: <BackgroundIcon /> },
  { id: 'pages', labelKey: 'pages', icon: <PagesIcon /> },
  { id: 'menu', labelKey: 'menu', icon: <MenuIcon /> },
  { id: 'templates', labelKey: 'templates', icon: <TemplatesIcon /> },
];

export default function IconRail() {
  const activePanel = useEditorStore((s) => s.activePanel);
  const setActivePanel = useEditorStore((s) => s.setActivePanel);
  const t = useTranslation();

  return (
    <nav className="w-[72px] bg-white border-r border-gray-200 flex flex-col items-center py-1 shrink-0 z-40">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActivePanel(item.id)}
          className={`icon-rail-btn ${activePanel === item.id ? 'active' : ''}`}
        >
          {item.icon}
          <span className="text-[10px] leading-tight mt-0.5">{t(item.labelKey)}</span>
        </button>
      ))}
    </nav>
  );
}
