'use client';

import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import type { Background } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';

export default function BackgroundPanel() {
  const activePage = useEditorStore((s) => s.activePage)();
  const setBackground = useEditorStore((s) => s.setBackground);

  if (!activePage) return null;
  const bg = activePage.background;
  const t = useTranslation();

  const update = (patch: Background) => {
    setBackground(activePage.id, patch);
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
        update({
          type: 'image',
          src: reader.result as string,
          fit: 'cover',
          opacity: 1,
        });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const presetColors = [
    '#ffffff', '#f3f4f6', '#000000', '#1f2937',
    '#ef4444', '#f97316', '#eab308', '#22c55e',
    '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4',
  ];

  const presetGradients = [
    { from: '#667eea', to: '#764ba2', angle: 135 },
    { from: '#f093fb', to: '#f5576c', angle: 135 },
    { from: '#4facfe', to: '#00f2fe', angle: 135 },
    { from: '#43e97b', to: '#38f9d7', angle: 135 },
    { from: '#fa709a', to: '#fee140', angle: 135 },
    { from: '#a18cd1', to: '#fbc2eb', angle: 135 },
  ];

  return (
    <div className="h-full flex flex-col overflow-y-auto">
      <div className="px-3 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900">{t('pageBackground')}</h2>
        <p className="text-xs text-gray-400 mt-0.5">{activePage.width}×{activePage.height}</p>
      </div>

      <div className="px-3 py-4 space-y-5">
        {/* Type tabs */}
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {(['color', 'gradient', 'image'] as const).map((tabType) => (
            <button
              key={tabType}
              onClick={() => {
                if (tabType === 'color') update({ type: 'color', color: '#ffffff' });
                if (tabType === 'gradient') update({ type: 'gradient', from: '#667eea', to: '#764ba2', angle: 135 });
                if (tabType === 'image') handleImageUpload();
              }}
              className={`flex-1 py-2 rounded-md text-xs font-medium capitalize transition-all ${
                bg.type === tabType
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t(tabType === 'color' ? 'colorTab' : tabType === 'gradient' ? 'gradientTab' : 'imageTab')}
            </button>
          ))}
        </div>

        {/* Solid Color */}
        {bg.type === 'color' && (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-2">{t('color')}</label>
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer"
                  style={{ backgroundColor: bg.color }}
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'color';
                    input.value = bg.color;
                    input.onchange = (e) => update({ ...bg, color: (e.target as HTMLInputElement).value });
                    input.click();
                  }}
                />
                <input
                  type="text"
                  value={bg.color}
                  onChange={(e) => update({ ...bg, color: e.target.value })}
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-mono outline-none focus:border-purple-400"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 block mb-2">Presets</label>
              <div className="grid grid-cols-6 gap-1.5">
                {presetColors.map((c) => (
                  <button
                    key={c}
                    onClick={() => update({ type: 'color', color: c })}
                    className={`aspect-square rounded-lg border-2 transition-all hover:scale-110 ${
                      bg.color === c ? 'border-purple-500 shadow-md' : 'border-gray-200'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Gradient */}
        {bg.type === 'gradient' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="text-[11px] text-gray-500 block mb-1">{t('from')}</label>
                <div className="flex items-center gap-1">
                  <input
                    type="color"
                    value={bg.from}
                    onChange={(e) => update({ ...bg, from: e.target.value })}
                    className="w-8 h-8 rounded border border-gray-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={bg.from}
                    onChange={(e) => update({ ...bg, from: e.target.value })}
                    className="flex-1 px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-[11px] font-mono outline-none"
                  />
                </div>
              </div>
              <div className="flex-1">
                <label className="text-[11px] text-gray-500 block mb-1">{t('to')}</label>
                <div className="flex items-center gap-1">
                  <input
                    type="color"
                    value={bg.to}
                    onChange={(e) => update({ ...bg, to: e.target.value })}
                    className="w-8 h-8 rounded border border-gray-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={bg.to}
                    onChange={(e) => update({ ...bg, to: e.target.value })}
                    className="flex-1 px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-[11px] font-mono outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-500 block mb-1">{t('angle')}: {bg.angle}°</label>
              <input
                type="range"
                min={0}
                max={360}
                value={bg.angle}
                onChange={(e) => update({ ...bg, angle: Number(e.target.value) })}
                className="w-full accent-purple-500"
              />
            </div>

            {/* Preview */}
            <div
              className="h-16 rounded-xl border border-gray-200"
              style={{ background: `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})` }}
            />

            {/* Gradient presets */}
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-2">{t('presets')}</label>
              <div className="grid grid-cols-3 gap-1.5">
                {presetGradients.map((g, i) => (
                  <button
                    key={i}
                    onClick={() => update({ type: 'gradient', ...g })}
                    className="aspect-video rounded-lg border-2 border-gray-200 hover:border-purple-400 transition-all hover:scale-105"
                    style={{
                      background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Image */}
        {bg.type === 'image' && (
          <div className="space-y-3">
            <button
              onClick={handleImageUpload}
              className="w-full py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-xs font-medium transition-colors"
            >
              {t('changeImage')}
            </button>
            <div>
              <label className="text-xs text-gray-500 block mb-1">{t('fit')}</label>
              <select
                value={bg.fit}
                onChange={(e) => update({ ...bg, fit: e.target.value as 'cover' | 'contain' | 'fill' })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:border-purple-400"
              >
                <option value="cover">{t('cover')}</option>
                <option value="contain">{t('contain')}</option>
                <option value="fill">{t('fillOption')}</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">
                {t('opacity')}: {Math.round((bg.opacity ?? 1) * 100)}%
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round((bg.opacity ?? 1) * 100)}
                onChange={(e) => update({ ...bg, opacity: Number(e.target.value) / 100 })}
                className="w-full accent-purple-500"
              />
            </div>
            {bg.src && (
              <div className="rounded-xl overflow-hidden border border-gray-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bg.src} alt={t('backgroundPreview')} className="w-full h-24 object-cover" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
