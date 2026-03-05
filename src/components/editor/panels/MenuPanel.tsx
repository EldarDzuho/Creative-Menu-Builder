'use client';

import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import { createMenuElement } from '@/lib/defaults';
import type { MenuElement, MenuData, MenuStyle, MenuCategory, MenuItem } from '@/types';
import type { MenuPresetType } from '@/lib/defaults';
import { genId } from '@/lib/id';
import { useTranslation } from '@/hooks/useTranslation';

export default function MenuPanel() {
  const addElement = useEditorStore((s) => s.addElement);
  const selectedIds = useEditorStore((s) => s.selectedElementIds);
  const activePage = useEditorStore((s) => s.activePage)();
  const updateMenuElement = useEditorStore((s) => s.updateMenuElement);
  const language = useEditorStore((s) => s.language);
  const t = useTranslation();

  // Find selected menu element
  const selectedMenuEl = activePage?.elements.find(
    (e) => selectedIds.includes(e.id) && e.type === 'menu',
  ) as MenuElement | undefined;

  if (selectedMenuEl) {
    return <MenuContentEditor element={selectedMenuEl} />;
  }

  // Menu presets
  const presets: { name: string; type: MenuPresetType; style: string }[] = [
    { name: t('restaurantMenu'), type: 'restaurant', style: t('restaurantMenuDetail') },
    { name: t('cafeMenu'), type: 'cafe', style: t('cafeMenuDetail') },
    { name: t('barMenu'), type: 'bar', style: t('barMenuDetail') },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900">{t('menuComponent')}</h2>
        <p className="text-xs text-gray-400 mt-0.5">
          {t('addStructuredMenus')}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <button
          onClick={() => addElement(createMenuElement('restaurant', language))}
          className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-semibold transition-colors mb-4"
        >
          {t('addMenuComponent')}
        </button>

        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{t('presets')}</h3>
        <div className="space-y-2">
          {presets.map((preset, i) => (
            <button
              key={i}
              onClick={() => addElement(createMenuElement(preset.type, language))}
              className="w-full flex items-center gap-3 px-3 py-3 bg-white hover:bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors"
            >
              <div className="w-12 h-14 bg-gray-100 rounded-lg flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5">
                  <path d="M4 6h16M4 10h16M4 14h10M4 18h12" />
                </svg>
              </div>
              <div className="text-left">
                <p className="text-xs font-medium text-gray-700">{preset.name}</p>
                <p className="text-[10px] text-gray-400">{preset.style}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-6 p-3 bg-purple-50 rounded-xl">
          <p className="text-[11px] text-purple-700">
            {t('menuTip')}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── Menu Content Editor (shown when a menu element is selected) ─── */
function MenuContentEditor({ element }: { element: MenuElement }) {
  const updateMenuElement = useEditorStore((s) => s.updateMenuElement);
  const t = useTranslation();
  const menu = element.menu;
  const style = element.style;

  const setMenu = (m: MenuData) => updateMenuElement(element.id, { menu: m });
  const setStyle = (s: MenuStyle) => updateMenuElement(element.id, { style: s });

  const addCategory = () => {
    setMenu({
      categories: [
        ...menu.categories,
        { id: genId(), name: t('newCategory'), items: [] },
      ],
    });
  };

  const updateCategory = (catId: string, patch: Partial<MenuCategory>) => {
    setMenu({
      categories: menu.categories.map((c) =>
        c.id === catId ? { ...c, ...patch } : c,
      ),
    });
  };

  const deleteCategory = (catId: string) => {
    setMenu({ categories: menu.categories.filter((c) => c.id !== catId) });
  };

  const moveCategoryUp = (idx: number) => {
    if (idx <= 0) return;
    const cats = [...menu.categories];
    [cats[idx], cats[idx - 1]] = [cats[idx - 1], cats[idx]];
    setMenu({ categories: cats });
  };

  const moveCategoryDown = (idx: number) => {
    if (idx >= menu.categories.length - 1) return;
    const cats = [...menu.categories];
    [cats[idx], cats[idx + 1]] = [cats[idx + 1], cats[idx]];
    setMenu({ categories: cats });
  };

  const addItem = (catId: string) => {
    updateCategory(catId, {
      items: [
        ...menu.categories.find((c) => c.id === catId)!.items,
        { id: genId(), name: t('newItem'), price: '0.00' },
      ],
    });
  };

  const updateItem = (catId: string, itemId: string, patch: Partial<MenuItem>) => {
    const cat = menu.categories.find((c) => c.id === catId);
    if (!cat) return;
    updateCategory(catId, {
      items: cat.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)),
    });
  };

  const deleteItem = (catId: string, itemId: string) => {
    const cat = menu.categories.find((c) => c.id === catId);
    if (!cat) return;
    updateCategory(catId, {
      items: cat.items.filter((i) => i.id !== itemId),
    });
  };

  const moveItemUp = (catId: string, idx: number) => {
    const cat = menu.categories.find((c) => c.id === catId);
    if (!cat || idx <= 0) return;
    const items = [...cat.items];
    [items[idx], items[idx - 1]] = [items[idx - 1], items[idx]];
    updateCategory(catId, { items });
  };

  const moveItemDown = (catId: string, idx: number) => {
    const cat = menu.categories.find((c) => c.id === catId);
    if (!cat || idx >= cat.items.length - 1) return;
    const items = [...cat.items];
    [items[idx], items[idx + 1]] = [items[idx + 1], items[idx]];
    updateCategory(catId, { items });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900">{t('editMenu')}</h2>
        <p className="text-xs text-gray-400 mt-0.5">
          {t('editingSelectedMenu')}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {/* Style controls */}
        <details className="group" open>
          <summary className="text-xs font-semibold text-gray-600 cursor-pointer flex items-center gap-1 mb-2">
            <svg className="w-3 h-3 transition-transform group-open:rotate-90" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6 6l4 4 4-4" />
            </svg>
            {t('styleSettings')}
          </summary>
          <div className="space-y-2.5 pl-1">
            <div>
              <label className="text-[11px] text-gray-500 block mb-1">{t('currencySymbol')}</label>
              <input
                type="text"
                value={style.currency ?? '$'}
                onChange={(e) => setStyle({ ...style, currency: e.target.value })}
                className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:border-purple-400"
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-500 block mb-1">{t('headingSize')}: {style.headingSize}px</label>
              <input
                type="range" min={12} max={48} value={style.headingSize}
                onChange={(e) => setStyle({ ...style, headingSize: Number(e.target.value) })}
                className="w-full accent-purple-500"
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-500 block mb-1">{t('itemSize')}: {style.itemSize}px</label>
              <input
                type="range" min={10} max={36} value={style.itemSize}
                onChange={(e) => setStyle({ ...style, itemSize: Number(e.target.value) })}
                className="w-full accent-purple-500"
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-500 block mb-1">{t('spacing')}: {style.spacing}px</label>
              <input
                type="range" min={2} max={24} value={style.spacing}
                onChange={(e) => setStyle({ ...style, spacing: Number(e.target.value) })}
                className="w-full accent-purple-500"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={style.showDots}
                onChange={(e) => setStyle({ ...style, showDots: e.target.checked })}
                className="rounded accent-purple-500"
              />
              {t('dottedLeaders')}
            </label>
          </div>
        </details>

        {/* Categories */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-600">{t('categories')}</h3>
          {menu.categories.map((cat, catIdx) => (
            <div key={cat.id} className="bg-gray-50 rounded-xl p-3 space-y-2">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={cat.name}
                  onChange={(e) => updateCategory(cat.id, { name: e.target.value })}
                  className="flex-1 px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold outline-none focus:border-purple-400"
                />
                <button onClick={() => moveCategoryUp(catIdx)} disabled={catIdx === 0}
                  className="w-6 h-6 bg-white border border-gray-200 hover:bg-gray-100 rounded-md text-[10px] flex items-center justify-center disabled:opacity-30">↑</button>
                <button onClick={() => moveCategoryDown(catIdx)} disabled={catIdx === menu.categories.length - 1}
                  className="w-6 h-6 bg-white border border-gray-200 hover:bg-gray-100 rounded-md text-[10px] flex items-center justify-center disabled:opacity-30">↓</button>
                <button onClick={() => deleteCategory(cat.id)}
                  className="w-6 h-6 bg-white border border-gray-200 hover:bg-red-50 rounded-md text-[10px] flex items-center justify-center text-red-500">✕</button>
              </div>

              {/* Items */}
              <div className="space-y-1.5">
                {cat.items.map((item, itemIdx) => (
                  <div key={item.id} className="bg-white rounded-lg p-2 border border-gray-100 space-y-1">
                    <div className="flex items-center gap-1">
                      <input
                        type="text" value={item.name}
                        onChange={(e) => updateItem(cat.id, item.id, { name: e.target.value })}
                        placeholder={t('itemName')}
                        className="flex-1 px-2 py-1 bg-gray-50 border border-gray-200 rounded text-[11px] outline-none focus:border-purple-400"
                      />
                      <input
                        type="text" value={item.price}
                        onChange={(e) => updateItem(cat.id, item.id, { price: e.target.value })}
                        placeholder="0.00"
                        className="w-16 px-2 py-1 bg-gray-50 border border-gray-200 rounded text-[11px] outline-none focus:border-purple-400 text-right"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <input
                        type="text" value={item.description ?? ''}
                        onChange={(e) => updateItem(cat.id, item.id, { description: e.target.value || undefined })}
                        placeholder={t('descriptionOptional')}
                        className="flex-1 px-2 py-1 bg-gray-50/50 border border-gray-100 rounded text-[10px] text-gray-500 outline-none focus:border-purple-400"
                      />
                      <button onClick={() => moveItemUp(cat.id, itemIdx)} disabled={itemIdx === 0}
                        className="w-5 h-5 hover:bg-gray-100 rounded text-[9px] flex items-center justify-center disabled:opacity-30">↑</button>
                      <button onClick={() => moveItemDown(cat.id, itemIdx)} disabled={itemIdx === cat.items.length - 1}
                        className="w-5 h-5 hover:bg-gray-100 rounded text-[9px] flex items-center justify-center disabled:opacity-30">↓</button>
                      <button onClick={() => deleteItem(cat.id, item.id)}
                        className="w-5 h-5 hover:bg-red-50 rounded text-[9px] flex items-center justify-center text-red-500">✕</button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => addItem(cat.id)}
                className="w-full py-1.5 text-[11px] text-purple-600 hover:text-purple-700 hover:bg-purple-50 border border-dashed border-purple-200 rounded-lg transition-colors"
              >
                {t('addItem')}
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={addCategory}
          className="w-full py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-xs font-medium transition-colors"
        >
          {t('addCategory')}
        </button>
      </div>
    </div>
  );
}
