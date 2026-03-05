'use client';

import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import { createImageElement, createSvgElement } from '@/lib/defaults';
import { useTranslation } from '@/hooks/useTranslation';

export default function UploadsPanel() {
  const addElement = useEditorStore((s) => s.addElement);
  const t = useTranslation();

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        addElement(createImageElement(reader.result as string));
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleSvgUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.svg';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        addElement(createSvgElement(reader.result as string));
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-4 border-b border-gray-100">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder={t('searchKeywords')}
            className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 focus:bg-white transition-colors"
          />
        </div>
      </div>

      <div className="px-3 py-4">
        <button
          onClick={handleImageUpload}
          className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-semibold transition-colors mb-2"
        >
          {t('uploadFiles')}
        </button>
        <button
          onClick={handleSvgUpload}
          className="w-full py-2.5 bg-white hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-medium border border-gray-200 hover:border-gray-300 transition-colors"
        >
          {t('importSvg')}
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-32 h-32 mb-4 relative">
          <svg viewBox="0 0 120 120" fill="none">
            <rect x="20" y="30" width="80" height="60" rx="8" fill="#e0e7ff" stroke="#a5b4fc" strokeWidth="2"/>
            <path d="M40 85l15-20 10 12 15-25 20 33H40z" fill="#c4b5fd"/>
            <circle cx="45" cy="50" r="6" fill="#a78bfa"/>
            <path d="M55 20l5-10 5 10" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round"/>
            <path d="M85 25l7-5-2 8" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round"/>
            <path d="M30 25l-3-8 7 4" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-gray-700 mb-1">{t('uploadStoreOrganize')}</h3>
        <p className="text-xs text-gray-400 leading-relaxed">
          {t('uploadDescription')}
        </p>
      </div>
    </div>
  );
}
