'use client';

import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import {
  createShapeElement,
  createSvgElement,
  createImageElement,
} from '@/lib/defaults';
import { useTranslation } from '@/hooks/useTranslation';

export default function ElementsPanel() {
  const addElement = useEditorStore((s) => s.addElement);
  const t = useTranslation();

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

  const shapes = [
    { label: t('rectangle'), type: 'rect' as const, preview: (
      <div className="w-12 h-10 bg-purple-100 border-2 border-purple-300 rounded" />
    )},
    { label: t('circle'), type: 'circle' as const, preview: (
      <div className="w-11 h-11 bg-blue-100 border-2 border-blue-300 rounded-full" />
    )},
    { label: t('line'), type: 'line' as const, preview: (
      <div className="w-12 h-0.5 bg-gray-400 my-5" />
    )},
    { label: t('roundedRect'), type: 'rect' as const, rounded: true, preview: (
      <div className="w-12 h-10 bg-green-100 border-2 border-green-300 rounded-xl" />
    )},
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Search */}
      <div className="px-3 py-4 border-b border-gray-100">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder={t('searchElements')}
            className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Quick shape buttons (like Canva's Line, Frame, Circle, Square) */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex gap-2">
          {[{ label: t('line'), shape: 'Line' }, { label: t('circle'), shape: 'Circle' }, { label: t('square'), shape: 'Square' }].map(({ label, shape }) => (
            <button
              key={shape}
              onClick={() => {
                const type = shape === 'Circle' ? 'circle' : shape === 'Line' ? 'line' : 'rect';
                addElement(createShapeElement(type));
              }}
              className="px-3 py-1.5 border border-gray-200 rounded-full text-xs font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {/* Shapes */}
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{t('shapes')}</h3>
        <div className="grid grid-cols-3 gap-2 mb-6">
          {shapes.map((shape, i) => (
            <button
              key={i}
              onClick={() => addElement(createShapeElement(shape.type, shape.rounded ? { cornerRadius: 20 } : {}))}
              className="aspect-square flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors border border-transparent hover:border-gray-200"
              title={shape.label}
            >
              {shape.preview}
              <span className="text-[10px] text-gray-500 mt-1">{shape.label}</span>
            </button>
          ))}
        </div>

        {/* Upload SVG / Image */}
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{t('upload')}</h3>
        <div className="space-y-2">
          <button
            onClick={handleImageUpload}
            className="w-full flex items-center gap-3 px-3 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors border border-gray-200 hover:border-gray-300"
          >
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b3dff" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
            </div>
            <div className="text-left">
              <p className="text-xs font-medium text-gray-700">{t('photo')}</p>
              <p className="text-[10px] text-gray-400">{t('uploadAnImage')}</p>
            </div>
          </button>

          <button
            onClick={handleSvgUpload}
            className="w-full flex items-center gap-3 px-3 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors border border-gray-200 hover:border-gray-300"
          >
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.5">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div className="text-left">
              <p className="text-xs font-medium text-gray-700">{t('svg')}</p>
              <p className="text-[10px] text-gray-400">{t('importSvgFile')}</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
