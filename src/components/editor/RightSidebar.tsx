'use client';

import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import type { CanvasElement, TextElement, ImageElement, ShapeElement, SvgElement, MenuElement } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';
import type { TranslationKey } from '@/lib/i18n';

/* ─── Small input helpers (light theme) ─── */
function PropInput({
  label,
  type = 'text',
  value,
  onChange,
  min,
  max,
  step,
}: {
  label: string;
  type?: string;
  value: string | number;
  onChange: (v: string) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div>
      <label className="text-[10px] text-gray-400 font-medium block mb-0.5">{label}</label>
      <input
        type={type}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-400 transition-colors"
      />
    </div>
  );
}

function PropSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-[10px] text-gray-400 font-medium block mb-0.5">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-400 transition-colors"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

/* ─── Properties for each element type ─── */
function TextProps({ el }: { el: TextElement }) {
  const update = useEditorStore((s) => s.updateElement);
  const t = useTranslation();
  return (
    <div className="space-y-2.5">
      <div>
        <label className="text-[10px] text-gray-400 font-medium block mb-0.5">{t('text')}</label>
        <textarea
          value={el.text}
          onChange={(e) => update(el.id, { text: e.target.value })}
          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 outline-none resize-none h-20 focus:ring-2 focus:ring-purple-500/30 focus:border-purple-400"
        />
      </div>
      <PropInput label={t('fontSize')} type="number" value={el.fontSize} onChange={(v) => update(el.id, { fontSize: Number(v) })} min={8} max={200} />
      <PropSelect label={t('fontWeight')} value={String(el.fontWeight)} options={[
        { value: '300', label: t('light') }, { value: '400', label: t('regular') },
        { value: '500', label: t('medium') }, { value: '600', label: t('semibold') },
        { value: '700', label: t('bold') }, { value: '900', label: t('black') },
      ]} onChange={(v) => update(el.id, { fontWeight: Number(v) })} />
      <div>
        <label className="text-[10px] text-gray-400 font-medium block mb-0.5">{t('color')}</label>
        <div className="flex items-center gap-2">
          <input type="color" value={el.color} onChange={(e) => update(el.id, { color: e.target.value })}
            className="w-8 h-8 rounded-lg cursor-pointer border border-gray-200" />
          <span className="text-xs text-gray-500 font-mono">{el.color}</span>
        </div>
      </div>
      <PropSelect label={t('align')} value={el.align} options={[
        { value: 'left', label: t('left') }, { value: 'center', label: t('center') }, { value: 'right', label: t('right') },
      ]} onChange={(v) => update(el.id, { align: v as 'left' | 'center' | 'right' })} />
      <PropInput label={t('lineHeight')} type="number" value={el.lineHeight} onChange={(v) => update(el.id, { lineHeight: Number(v) })} min={0.8} max={3} step={0.1} />
    </div>
  );
}

function ImageProps({ el }: { el: ImageElement }) {
  const update = useEditorStore((s) => s.updateElement);
  const t = useTranslation();
  const handleReplace = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => update(el.id, { src: reader.result as string });
      reader.readAsDataURL(file);
    };
    input.click();
  };
  return (
    <div className="space-y-2.5">
      <button onClick={handleReplace} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-lg text-xs font-medium text-gray-600 transition-colors">
        {t('replaceImage')}
      </button>
      <PropSelect label={t('objectFit')} value={el.objectFit} options={[
        { value: 'cover', label: t('cover') }, { value: 'contain', label: t('contain') },
      ]} onChange={(v) => update(el.id, { objectFit: v as 'cover' | 'contain' })} />
    </div>
  );
}

function ShapeProps({ el }: { el: ShapeElement }) {
  const update = useEditorStore((s) => s.updateElement);
  const t = useTranslation();
  return (
    <div className="space-y-2.5">
      <PropSelect label={t('shape')} value={el.shapeType} options={[
        { value: 'rect', label: t('rectangle') }, { value: 'circle', label: t('circle') }, { value: 'line', label: t('line') },
      ]} onChange={(v) => update(el.id, { shapeType: v as 'rect' | 'circle' | 'line' })} />
      {el.shapeType !== 'line' && (
        <div>
          <label className="text-[10px] text-gray-400 font-medium block mb-0.5">{t('fill')}</label>
          <div className="flex items-center gap-2">
            <input type="color" value={el.fill} onChange={(e) => update(el.id, { fill: e.target.value })}
              className="w-8 h-8 rounded-lg cursor-pointer border border-gray-200" />
            <span className="text-xs text-gray-500 font-mono">{el.fill}</span>
          </div>
        </div>
      )}
      <div>
        <label className="text-[10px] text-gray-400 font-medium block mb-0.5">{t('stroke')}</label>
        <div className="flex items-center gap-2">
          <input type="color" value={el.stroke} onChange={(e) => update(el.id, { stroke: e.target.value })}
            className="w-8 h-8 rounded-lg cursor-pointer border border-gray-200" />
          <span className="text-xs text-gray-500 font-mono">{el.stroke}</span>
        </div>
      </div>
      <PropInput label={t('strokeWidth')} type="number" value={el.strokeWidth} onChange={(v) => update(el.id, { strokeWidth: Number(v) })} min={0} max={50} />
      {el.shapeType === 'rect' && (
        <PropInput label={t('cornerRadius')} type="number" value={el.cornerRadius ?? 0} onChange={(v) => update(el.id, { cornerRadius: Number(v) })} min={0} max={200} />
      )}
    </div>
  );
}

function SvgProps({ el }: { el: SvgElement }) {
  const update = useEditorStore((s) => s.updateElement);
  const t = useTranslation();
  return (
    <div className="space-y-2.5">
      <div>
        <label className="text-[10px] text-gray-400 font-medium block mb-0.5">{t('fillOverride')}</label>
        <div className="flex items-center gap-2">
          <input type="color" value={el.fillOverride ?? '#000000'} onChange={(e) => update(el.id, { fillOverride: e.target.value })}
            className="w-8 h-8 rounded-lg cursor-pointer border border-gray-200" />
          <span className="text-xs text-gray-500 font-mono">{el.fillOverride ?? '#000000'}</span>
        </div>
      </div>
      <div className="text-[10px] text-gray-400">{t('svgMarkup')}: {el.svgMarkup.length} {t('chars')}</div>
    </div>
  );
}

function MenuProps({ el }: { el: MenuElement }) {
  const t = useTranslation();
  return (
    <div className="space-y-2">
      <p className="text-xs text-gray-400">
        {t('useMenuPanel')}
      </p>
      <div className="text-[10px] text-gray-400">
        {el.menu.categories.length} {t('categories')}, {el.menu.categories.reduce((sum, c) => sum + c.items.length, 0)} {t('items')}
      </div>
    </div>
  );
}

/* ─── Main Right Sidebar ─── */
export default function RightSidebar() {
  const rightSidebarOpen = useEditorStore((s) => s.rightSidebarOpen);
  const selectedIds = useEditorStore((s) => s.selectedElementIds);
  const activePage = useEditorStore((s) => s.activePage)();
  const updateElement = useEditorStore((s) => s.updateElement);
  const deleteElements = useEditorStore((s) => s.deleteElements);
  const duplicateElements = useEditorStore((s) => s.duplicateElements);
  const bringForward = useEditorStore((s) => s.bringForward);
  const sendBackward = useEditorStore((s) => s.sendBackward);
  const bringToFront = useEditorStore((s) => s.bringToFront);
  const sendToBack = useEditorStore((s) => s.sendToBack);
  const t = useTranslation();

  if (!rightSidebarOpen) return null;

  // Nothing selected
  if (!activePage || selectedIds.length === 0) {
    return (
      <aside className="w-64 bg-white text-gray-700 px-4 pt-3 pb-4 overflow-y-auto shrink-0 border-l border-gray-200">
        <div className="flex flex-col items-center justify-center h-full text-center">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-gray-300 mb-3">
            <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4z"/>
          </svg>
          <p className="text-xs text-gray-400">{t('selectElement')}</p>
        </div>
      </aside>
    );
  }

  const selectedElements = activePage.elements.filter((e) => selectedIds.includes(e.id));
  const el = selectedElements[0] as CanvasElement | undefined;

  if (!el) {
    return (
      <aside className="w-64 bg-white text-gray-700 px-4 pt-3 pb-4 overflow-y-auto shrink-0 border-l border-gray-200">
        <p className="text-xs text-gray-400 text-center mt-8">{t('elementNotFound')}</p>
      </aside>
    );
  }

  return (
    <aside className="w-64 bg-white text-gray-700 px-4 pt-3 pb-4 overflow-y-auto shrink-0 border-l border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {el.type} {t('properties')}
        </h3>
        {selectedIds.length > 1 && (
          <span className="text-[10px] bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded-full font-medium">
            {selectedIds.length} {t('selected')}
          </span>
        )}
      </div>

      {/* Position / Size */}
      <div className="space-y-2 mb-4">
        <div className="grid grid-cols-2 gap-2">
          <PropInput label={t('x')} type="number" value={el.x} onChange={(v) => updateElement(el.id, { x: Number(v) })} />
          <PropInput label={t('y')} type="number" value={el.y} onChange={(v) => updateElement(el.id, { y: Number(v) })} />
          <PropInput label={t('w')} type="number" value={el.w} onChange={(v) => updateElement(el.id, { w: Math.max(20, Number(v)) })} min={20} />
          <PropInput label={t('h')} type="number" value={el.h} onChange={(v) => updateElement(el.id, { h: Math.max(20, Number(v)) })} min={20} />
        </div>
        <PropInput label={t('rotation')} type="number" value={el.rotation} onChange={(v) => updateElement(el.id, { rotation: Number(v) })} min={0} max={360} />
      </div>

      {/* Lock / Visibility */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => updateElement(el.id, { locked: !el.locked })}
          className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            el.locked
              ? 'bg-amber-50 text-amber-700 border border-amber-200'
              : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
          }`}
        >
          {el.locked ? t('locked') : t('lock')}
        </button>
        <button
          onClick={() => updateElement(el.id, { visible: el.visible === false ? true : false })}
          className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            el.visible === false
              ? 'bg-gray-100 text-gray-400 border border-gray-200'
              : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
          }`}
        >
          {el.visible === false ? t('hidden') : t('visible')}
        </button>
      </div>

      {/* Z-Index controls */}
      <div className="grid grid-cols-4 gap-1 mb-4">
        <button onClick={() => sendToBack(el.id)} className="px-1 py-1.5 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-lg text-[10px] font-medium text-gray-500 transition-colors" title={t('sendToBack')}>{t('back')}</button>
        <button onClick={() => sendBackward(el.id)} className="px-1 py-1.5 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-lg text-[10px] font-medium text-gray-500 transition-colors" title={t('sendBackward')}>{t('bwd')}</button>
        <button onClick={() => bringForward(el.id)} className="px-1 py-1.5 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-lg text-[10px] font-medium text-gray-500 transition-colors" title={t('bringForward')}>{t('fwd')}</button>
        <button onClick={() => bringToFront(el.id)} className="px-1 py-1.5 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-lg text-[10px] font-medium text-gray-500 transition-colors" title={t('bringToFront')}>{t('front')}</button>
      </div>

      {/* Duplicate / Delete */}
      <div className="flex gap-2 mb-4">
        <button onClick={() => duplicateElements(selectedIds)} className="flex-1 px-2 py-1.5 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-lg text-xs font-medium text-gray-600 transition-colors">
          {t('duplicate')}
        </button>
        <button onClick={() => deleteElements(selectedIds)} className="flex-1 px-2 py-1.5 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg text-xs font-medium text-red-600 transition-colors">
          {t('delete_')}
        </button>
      </div>

      <div className="w-full h-px bg-gray-100 mb-4" />

      {/* Type-specific properties */}
      {el.type === 'text' && <TextProps el={el as TextElement} />}
      {el.type === 'image' && <ImageProps el={el as ImageElement} />}
      {el.type === 'shape' && <ShapeProps el={el as ShapeElement} />}
      {el.type === 'svg' && <SvgProps el={el as SvgElement} />}
      {el.type === 'menu' && <MenuProps el={el as MenuElement} />}
    </aside>
  );
}
