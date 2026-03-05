import { createClient } from '@/lib/supabase-browser';
import type {
  Project,
  Page,
  CanvasElement,
  Background,
  TextElement,
  ImageElement,
  ShapeElement,
  SvgElement,
  MenuElement,
  MenuCategory,
} from '@/types';

/* ─── Debounce ─── */
let saveTimer: ReturnType<typeof setTimeout> | null = null;
const DEBOUNCE_MS = 800;

/* ─── Background helpers ─── */

function bgToRow(bg: Background) {
  const row: Record<string, unknown> = { background_type: bg.type };
  if (bg.type === 'color') {
    row.bg_color = bg.color;
  } else if (bg.type === 'gradient') {
    row.bg_gradient_from = bg.from;
    row.bg_gradient_to = bg.to;
    row.bg_gradient_angle = bg.angle;
  } else if (bg.type === 'image') {
    row.bg_image_src = bg.src;
    row.bg_image_fit = bg.fit;
    row.bg_image_opacity = bg.opacity ?? 1;
  }
  return row;
}

function rowToBg(r: Record<string, unknown>): Background {
  const type = r.background_type as string;
  if (type === 'gradient') {
    return {
      type: 'gradient',
      from: r.bg_gradient_from as string,
      to: r.bg_gradient_to as string,
      angle: (r.bg_gradient_angle as number) ?? 135,
    };
  }
  if (type === 'image') {
    return {
      type: 'image',
      src: r.bg_image_src as string,
      fit: (r.bg_image_fit as 'cover' | 'contain' | 'fill') ?? 'cover',
      opacity: (r.bg_image_opacity as number) ?? 1,
    };
  }
  return { type: 'color', color: (r.bg_color as string) ?? '#ffffff' };
}

/* ─── Element → Row helpers ─── */

function elementToBaseRow(el: CanvasElement, pageId: string) {
  return {
    id: el.id,
    page_id: pageId,
    element_type: el.type,
    x: Math.round(el.x),
    y: Math.round(el.y),
    w: Math.round(el.w),
    h: Math.round(el.h),
    rotation: Math.round(el.rotation),
    z_index: el.zIndex,
    locked: el.locked ?? false,
    visible: el.visible ?? true,
  };
}

function textToRow(el: TextElement) {
  return {
    id: el.id,
    content: el.text,
    font_size: el.fontSize,
    font_weight: el.fontWeight,
    color: el.color,
    text_align: el.align,
    line_height: el.lineHeight,
  };
}

function imageToRow(el: ImageElement) {
  return { id: el.id, src: el.src, object_fit: el.objectFit };
}

function shapeToRow(el: ShapeElement) {
  return {
    id: el.id,
    shape_type: el.shapeType,
    fill: el.fill,
    stroke: el.stroke,
    stroke_width: el.strokeWidth,
    corner_radius: el.cornerRadius ?? 0,
  };
}

function svgToRow(el: SvgElement) {
  return { id: el.id, svg_markup: el.svgMarkup, fill_override: el.fillOverride ?? null };
}

function menuStyleToRow(el: MenuElement) {
  return {
    id: el.id,
    font_scale_min: el.style.fontScaleMin,
    font_scale_max: el.style.fontScaleMax,
    heading_size: el.style.headingSize,
    item_size: el.style.itemSize,
    price_size: el.style.priceSize,
    spacing: el.style.spacing,
    show_dots: el.style.showDots,
    currency: el.style.currency ?? 'KM',
  };
}

/* ─── Internal save ─── */

async function doSave(project: Project): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  // Upsert project
  await supabase.from('projects').upsert({
    id: project.id,
    user_id: user.id,
    name: project.name,
    active_page_id: project.activePageId,
    updated_at: new Date().toISOString(),
  });

  // Diff pages
  const { data: existingPages } = await supabase
    .from('pages')
    .select('id')
    .eq('project_id', project.id);
  const existingPageIds = new Set((existingPages ?? []).map((p: { id: string }) => p.id));
  const currentPageIds = new Set(project.pages.map((p) => p.id));

  const removedPageIds = [...existingPageIds].filter((id) => !currentPageIds.has(id));
  if (removedPageIds.length > 0) {
    await supabase.from('pages').delete().in('id', removedPageIds);
  }

  for (let i = 0; i < project.pages.length; i++) {
    const page = project.pages[i];

    await supabase.from('pages').upsert({
      id: page.id,
      project_id: project.id,
      name: page.name,
      width: page.width,
      height: page.height,
      sort_order: i,
      ...bgToRow(page.background),
    });

    // Diff elements
    const { data: existingEls } = await supabase
      .from('elements')
      .select('id')
      .eq('page_id', page.id);
    const existingElIds = new Set((existingEls ?? []).map((e: { id: string }) => e.id));
    const currentElIds = new Set(page.elements.map((e) => e.id));

    const removedElIds = [...existingElIds].filter((id) => !currentElIds.has(id));
    if (removedElIds.length > 0) {
      await supabase.from('elements').delete().in('id', removedElIds);
    }

    for (const el of page.elements) {
      await supabase.from('elements').upsert(elementToBaseRow(el, page.id));

      switch (el.type) {
        case 'text':
          await supabase.from('text_elements').upsert(textToRow(el));
          break;
        case 'image':
          await supabase.from('image_elements').upsert(imageToRow(el));
          break;
        case 'shape':
          await supabase.from('shape_elements').upsert(shapeToRow(el));
          break;
        case 'svg':
          await supabase.from('svg_elements').upsert(svgToRow(el));
          break;
        case 'menu': {
          await supabase.from('menu_elements').upsert(menuStyleToRow(el));
          // Replace categories + items
          await supabase.from('menu_categories').delete().eq('menu_element_id', el.id);
          for (let ci = 0; ci < el.menu.categories.length; ci++) {
            const cat = el.menu.categories[ci];
            await supabase.from('menu_categories').insert({
              id: cat.id,
              menu_element_id: el.id,
              name: cat.name,
              sort_order: ci,
            });
            if (cat.items.length > 0) {
              await supabase.from('menu_items').insert(
                cat.items.map((item, ii) => ({
                  id: item.id,
                  category_id: cat.id,
                  name: item.name,
                  description: item.description ?? null,
                  price: item.price,
                  sort_order: ii,
                })),
              );
            }
          }
          break;
        }
      }
    }
  }
}

/* ─── Public: debounced save (fire-and-forget) ─── */

export function saveProject(project: Project): void {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    doSave(project).catch((err) => console.error('Failed to save project:', err));
  }, DEBOUNCE_MS);
}

/* ─── Public: load project from database ─── */

export async function loadProject(projectId?: string): Promise<Project | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // Fetch project
  let query = supabase.from('projects').select('*').eq('user_id', user.id);
  if (projectId) {
    query = query.eq('id', projectId);
  }
  const { data: projects } = await query.order('updated_at', { ascending: false }).limit(1);
  if (!projects || projects.length === 0) return null;

  const proj = projects[0];

  // Fetch pages
  const { data: pages } = await supabase
    .from('pages')
    .select('*')
    .eq('project_id', proj.id)
    .order('sort_order');
  if (!pages || pages.length === 0) return null;

  const builtPages: Page[] = [];

  for (const pageRow of pages) {
    const { data: elements } = await supabase
      .from('elements')
      .select('*')
      .eq('page_id', pageRow.id)
      .order('z_index');

    const builtElements: CanvasElement[] = [];

    for (const elRow of elements ?? []) {
      const base = {
        id: elRow.id as string,
        x: elRow.x as number,
        y: elRow.y as number,
        w: elRow.w as number,
        h: elRow.h as number,
        rotation: elRow.rotation as number,
        zIndex: elRow.z_index as number,
        locked: elRow.locked as boolean,
        visible: elRow.visible as boolean,
      };

      switch (elRow.element_type) {
        case 'text': {
          const { data: t } = await supabase
            .from('text_elements')
            .select('*')
            .eq('id', elRow.id)
            .single();
          if (t) {
            builtElements.push({
              ...base,
              type: 'text',
              text: t.content,
              fontSize: t.font_size,
              fontWeight: t.font_weight,
              color: t.color,
              align: t.text_align,
              lineHeight: parseFloat(String(t.line_height)),
            } as TextElement);
          }
          break;
        }
        case 'image': {
          const { data: img } = await supabase
            .from('image_elements')
            .select('*')
            .eq('id', elRow.id)
            .single();
          if (img) {
            builtElements.push({
              ...base,
              type: 'image',
              src: img.src,
              objectFit: img.object_fit,
            } as ImageElement);
          }
          break;
        }
        case 'shape': {
          const { data: s } = await supabase
            .from('shape_elements')
            .select('*')
            .eq('id', elRow.id)
            .single();
          if (s) {
            builtElements.push({
              ...base,
              type: 'shape',
              shapeType: s.shape_type,
              fill: s.fill,
              stroke: s.stroke,
              strokeWidth: s.stroke_width,
              cornerRadius: s.corner_radius,
            } as ShapeElement);
          }
          break;
        }
        case 'svg': {
          const { data: svg } = await supabase
            .from('svg_elements')
            .select('*')
            .eq('id', elRow.id)
            .single();
          if (svg) {
            builtElements.push({
              ...base,
              type: 'svg',
              svgMarkup: svg.svg_markup,
              fillOverride: svg.fill_override ?? undefined,
            } as SvgElement);
          }
          break;
        }
        case 'menu': {
          const { data: m } = await supabase
            .from('menu_elements')
            .select('*')
            .eq('id', elRow.id)
            .single();
          const { data: cats } = await supabase
            .from('menu_categories')
            .select('*')
            .eq('menu_element_id', elRow.id)
            .order('sort_order');

          const categories: MenuCategory[] = [];
          for (const cat of cats ?? []) {
            const { data: items } = await supabase
              .from('menu_items')
              .select('*')
              .eq('category_id', cat.id)
              .order('sort_order');
            categories.push({
              id: cat.id,
              name: cat.name,
              items: (items ?? []).map(
                (it: { id: string; name: string; description: string | null; price: string }) => ({
                  id: it.id,
                  name: it.name,
                  description: it.description ?? undefined,
                  price: it.price,
                }),
              ),
            });
          }

          if (m) {
            builtElements.push({
              ...base,
              type: 'menu',
              menu: { categories },
              style: {
                fontScaleMin: parseFloat(String(m.font_scale_min)),
                fontScaleMax: parseFloat(String(m.font_scale_max)),
                headingSize: m.heading_size,
                itemSize: m.item_size,
                priceSize: m.price_size,
                spacing: m.spacing,
                showDots: m.show_dots,
                currency: m.currency,
              },
            } as MenuElement);
          }
          break;
        }
      }
    }

    builtPages.push({
      id: pageRow.id,
      name: pageRow.name,
      width: pageRow.width,
      height: pageRow.height,
      background: rowToBg(pageRow),
      elements: builtElements,
    });
  }

  return {
    id: proj.id,
    name: proj.name,
    pages: builtPages,
    activePageId: proj.active_page_id ?? builtPages[0].id,
    createdAt: proj.created_at,
    updatedAt: proj.updated_at,
  };
}

export function clearProject(): void {
  // No-op — project deletion handled through admin operations
}
