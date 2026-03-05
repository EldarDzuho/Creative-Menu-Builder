'use client';

import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import { createTextElement } from '@/lib/defaults';
import { useTranslation } from '@/hooks/useTranslation';

export default function TextPanel() {
  const addElement = useEditorStore((s) => s.addElement);
  const t = useTranslation();

  const textPresets = [
    {
      label: t('addHeading'),
      fontSize: 48,
      fontWeight: 700,
      style: 'text-2xl font-bold',
    },
    {
      label: t('addSubheading'),
      fontSize: 28,
      fontWeight: 600,
      style: 'text-lg font-semibold',
    },
    {
      label: t('addBodyText'),
      fontSize: 16,
      fontWeight: 400,
      style: 'text-sm font-normal text-gray-600',
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-4 border-b border-gray-100">
        {/* Search */}
        <div className="relative mb-3">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder={t('searchFonts')}
            className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 focus:bg-white transition-colors"
          />
        </div>

        {/* Add text box button */}
        <button
          onClick={() => addElement(createTextElement())}
          className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 4h12M12 4v16M8 20h8" />
          </svg>
          {t('addTextBox')}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <h3 className="text-xs font-semibold text-gray-500 mb-3">{t('defaultTextStyles')}</h3>
        <div className="space-y-2">
          {textPresets.map((preset, i) => (
            <button
              key={i}
              onClick={() =>
                addElement(
                  createTextElement({
                    text: preset.label,
                    fontSize: preset.fontSize,
                    fontWeight: preset.fontWeight,
                    w: preset.fontSize > 30 ? 500 : 300,
                    h: preset.fontSize > 30 ? 80 : 50,
                  }),
                )
              }
              className="w-full text-left px-4 py-3 bg-white hover:bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors"
            >
              <span className={preset.style}>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
