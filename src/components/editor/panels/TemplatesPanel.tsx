'use client';

import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import { useTranslation } from '@/hooks/useTranslation';
import { genId } from '@/lib/id';
import { A4_WIDTH, A4_HEIGHT, createMenuElement, createTextElement } from '@/lib/defaults';
import type { Project, Page, CanvasElement } from '@/types';
import type { Language } from '@/lib/i18n';
import type { MenuPresetType } from '@/lib/defaults';

/* ─── Template builder helpers ─── */
function buildTemplatePage(
  name: string,
  bg: Page['background'],
  menuPreset: MenuPresetType,
  lang: Language,
  titleText: string,
  titleColor: string,
  subtitleText?: string,
): Page {
  const pageId = genId();
  const elements: CanvasElement[] = [
    createTextElement({
      text: titleText,
      fontSize: 42,
      fontWeight: 700,
      color: titleColor,
      align: 'center',
      x: 97,
      y: 40,
      w: 600,
      h: 60,
    }),
  ];

  if (subtitleText) {
    elements.push(
      createTextElement({
        text: subtitleText,
        fontSize: 16,
        fontWeight: 400,
        color: titleColor + 'cc',
        align: 'center',
        x: 197,
        y: 105,
        w: 400,
        h: 30,
      }),
    );
  }

  elements.push(
    createMenuElement(menuPreset, lang, {
      x: 47,
      y: subtitleText ? 160 : 120,
      w: 700,
      h: 900,
    }),
  );

  return {
    id: pageId,
    name,
    width: A4_WIDTH,
    height: A4_HEIGHT,
    background: bg,
    elements,
  };
}

function buildTemplateProject(
  name: string,
  pages: Page[],
): Project {
  return {
    id: genId(),
    name,
    pages,
    activePageId: pages[0].id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/* ─── Template definitions ─── */
interface TemplateDefinition {
  nameKey: string;
  descKey: string;
  category: 'restaurant' | 'cafe' | 'bar';
  previewGradient: string;
  previewAccent: string;
  build: (lang: Language) => Project;
}

const templateDefs: TemplateDefinition[] = [
  // ── Restaurant ──
  {
    nameKey: 'classicBistro',
    descKey: 'classicBistroDesc',
    category: 'restaurant',
    previewGradient: 'from-amber-50 to-orange-50',
    previewAccent: '#92400e',
    build: (lang) => {
      const title = lang === 'bs' ? 'Klasični Bistro' : 'Classic Bistro';
      const sub = lang === 'bs' ? 'Fino jelo od 1998.' : 'Fine Dining Since 1998';
      return buildTemplateProject(title, [
        buildTemplatePage('Menu', { type: 'color', color: '#fef3c7' }, 'restaurant', lang, title, '#92400e', sub),
      ]);
    },
  },
  {
    nameKey: 'modernGrill',
    descKey: 'modernGrillDesc',
    category: 'restaurant',
    previewGradient: 'from-gray-900 to-gray-800',
    previewAccent: '#f59e0b',
    build: (lang) => {
      const title = lang === 'bs' ? 'Moderni Roštilj' : 'Modern Grill';
      const sub = lang === 'bs' ? 'Roštilj & Dimljeno meso' : 'Grill & Smoked Meats';
      return buildTemplateProject(title, [
        buildTemplatePage('Menu', { type: 'color', color: '#1f2937' }, 'restaurant', lang, title, '#f59e0b', sub),
      ]);
    },
  },
  {
    nameKey: 'italianTrattoria',
    descKey: 'italianTrattoriaDesc',
    category: 'restaurant',
    previewGradient: 'from-red-50 to-green-50',
    previewAccent: '#991b1b',
    build: (lang) => {
      const title = lang === 'bs' ? 'Italijanska Trattoria' : 'Italian Trattoria';
      const sub = lang === 'bs' ? 'Autentična italijanska kuhinja' : 'Authentic Italian Cuisine';
      return buildTemplateProject(title, [
        buildTemplatePage('Menu', { type: 'gradient', from: '#fef2f2', to: '#f0fdf4', angle: 135 }, 'restaurant', lang, title, '#991b1b', sub),
      ]);
    },
  },
  // ── Cafe ──
  {
    nameKey: 'coffeehouse',
    descKey: 'coffeehouseDesc',
    category: 'cafe',
    previewGradient: 'from-amber-800 to-yellow-700',
    previewAccent: '#fef3c7',
    build: (lang) => {
      const title = lang === 'bs' ? 'Kafana' : 'Coffeehouse';
      const sub = lang === 'bs' ? 'Kafa & Peciva' : 'Coffee & Pastries';
      return buildTemplateProject(title, [
        buildTemplatePage('Menu', { type: 'gradient', from: '#78350f', to: '#a16207', angle: 160 }, 'cafe', lang, title, '#fef3c7', sub),
      ]);
    },
  },
  {
    nameKey: 'modernCafe',
    descKey: 'modernCafeDesc',
    category: 'cafe',
    previewGradient: 'from-white to-gray-50',
    previewAccent: '#111827',
    build: (lang) => {
      const title = lang === 'bs' ? 'Moderni Kafić' : 'Modern Café';
      const sub = lang === 'bs' ? 'Specijaliteti od kafe' : 'Specialty Coffee';
      return buildTemplateProject(title, [
        buildTemplatePage('Menu', { type: 'color', color: '#ffffff' }, 'cafe', lang, title, '#111827', sub),
      ]);
    },
  },
  // ── Bar ──
  {
    nameKey: 'cocktailBar',
    descKey: 'cocktailBarDesc',
    category: 'bar',
    previewGradient: 'from-purple-900 to-indigo-900',
    previewAccent: '#e9d5ff',
    build: (lang) => {
      const title = lang === 'bs' ? 'Koktel Bar' : 'Cocktail Bar';
      const sub = lang === 'bs' ? 'Ručno pravljeni kokteli' : 'Handcrafted Cocktails';
      return buildTemplateProject(title, [
        buildTemplatePage('Menu', { type: 'gradient', from: '#581c87', to: '#312e81', angle: 135 }, 'bar', lang, title, '#e9d5ff', sub),
      ]);
    },
  },
  {
    nameKey: 'wineBar',
    descKey: 'wineBarDesc',
    category: 'bar',
    previewGradient: 'from-rose-900 to-rose-800',
    previewAccent: '#ffe4e6',
    build: (lang) => {
      const title = lang === 'bs' ? 'Vinski Bar' : 'Wine Bar';
      const sub = lang === 'bs' ? 'Kolekcija finih vina' : 'Fine Wine Collection';
      return buildTemplateProject(title, [
        buildTemplatePage('Menu', { type: 'gradient', from: '#881337', to: '#9f1239', angle: 150 }, 'bar', lang, title, '#ffe4e6', sub),
      ]);
    },
  },
];

/* ─── Panel Component ─── */
export default function TemplatesPanel() {
  const loadFromJSON = useEditorStore((s) => s.loadFromJSON);
  const language = useEditorStore((s) => s.language);
  const t = useTranslation();

  const categories = [
    { key: 'restaurant' as const, label: t('restaurantTemplates') },
    { key: 'cafe' as const, label: t('cafeTemplates') },
    { key: 'bar' as const, label: t('barTemplates') },
  ];

  const handleUseTemplate = (def: TemplateDefinition) => {
    const project = def.build(language);
    loadFromJSON(project);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900">{t('templates')}</h2>
        <p className="text-xs text-gray-400 mt-0.5">{t('templatesDescription')}</p>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {categories.map((cat) => {
          const templates = templateDefs.filter((d) => d.category === cat.key);
          return (
            <div key={cat.key}>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {cat.label}
              </h3>
              <div className="space-y-2.5">
                {templates.map((def) => (
                  <button
                    key={def.nameKey}
                    onClick={() => handleUseTemplate(def)}
                    className="w-full flex items-center gap-3 px-3 py-3 bg-white hover:bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors group"
                  >
                    {/* Color preview swatch */}
                    <div
                      className={`w-14 h-18 rounded-lg bg-gradient-to-br ${def.previewGradient} flex items-center justify-center shrink-0 border border-gray-200/50`}
                      style={{ minHeight: 64 }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={def.previewAccent} strokeWidth="1.5">
                        <path d="M4 6h16M4 10h16M4 14h10M4 18h12" />
                      </svg>
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-xs font-medium text-gray-700 truncate">
                        {t(def.nameKey as Parameters<typeof t>[0])}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-2">
                        {t(def.descKey as Parameters<typeof t>[0])}
                      </p>
                      <span className="inline-block mt-1.5 text-[10px] font-medium text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        {t('useTemplate')} →
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
