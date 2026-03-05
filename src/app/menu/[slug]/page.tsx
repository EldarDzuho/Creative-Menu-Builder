import React from 'react';
import { createAnonClient } from '@/lib/supabase-server';
import { notFound } from 'next/navigation';
import FullscreenButton from '@/components/menu/FullscreenButton';

/* ────── Types for fetched data ────── */
interface MenuItem {
  name: string;
  description: string | null;
  price: string;
  sort_order: number;
}

interface MenuCategory {
  id: string;
  name: string;
  sort_order: number;
  menu_items: MenuItem[];
}

interface MenuElementData {
  heading_size: number;
  item_size: number;
  price_size: number;
  spacing: number;
  show_dots: boolean;
  currency: string;
  menu_categories: MenuCategory[];
}

interface TextData {
  content: string;
  font_size: number;
  font_weight: number;
  color: string;
  text_align: string;
  line_height: number;
}

interface ImageData {
  src: string;
  object_fit: string;
}

interface ShapeData {
  shape_type: string;
  fill: string;
  stroke: string;
  stroke_width: number;
  corner_radius: number;
}

interface SvgData {
  svg_markup: string;
  fill_override: string | null;
}

interface ElementRow {
  id: string;
  element_type: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  z_index: number;
  visible: boolean;
  text_elements: TextData[] | null;
  image_elements: ImageData[] | null;
  shape_elements: ShapeData[] | null;
  svg_elements: SvgData[] | null;
  menu_elements: MenuElementData[] | null;
}

interface PageRow {
  id: string;
  name: string;
  width: number;
  height: number;
  sort_order: number;
  background_type: string;
  bg_color: string | null;
  bg_gradient_from: string | null;
  bg_gradient_to: string | null;
  bg_gradient_angle: number | null;
  bg_image_src: string | null;
  bg_image_fit: string | null;
  bg_image_opacity: number | null;
  elements: ElementRow[];
}

/* ────── Element renderers (server components) ────── */

function TextElement({ data, w }: { data: TextData; w: number }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        fontSize: data.font_size,
        fontWeight: data.font_weight,
        color: data.color,
        textAlign: data.text_align as React.CSSProperties['textAlign'],
        lineHeight: data.line_height,
        overflow: 'hidden',
        wordBreak: 'break-word',
        whiteSpace: 'pre-wrap',
      }}
    >
      {data.content}
    </div>
  );
}

function ImageElement({ data }: { data: ImageData }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={data.src}
      alt=""
      draggable={false}
      style={{
        width: '100%',
        height: '100%',
        objectFit: data.object_fit as React.CSSProperties['objectFit'],
        pointerEvents: 'none',
      }}
    />
  );
}

function ShapeElement({ data }: { data: ShapeData }) {
  if (data.shape_type === 'circle') {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: data.fill,
          border: data.stroke_width ? `${data.stroke_width}px solid ${data.stroke}` : undefined,
          borderRadius: '50%',
        }}
      />
    );
  }
  if (data.shape_type === 'line') {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center' }}>
        <div style={{ width: '100%', height: data.stroke_width || 3, backgroundColor: data.stroke }} />
      </div>
    );
  }
  // rect
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: data.fill,
        border: data.stroke_width ? `${data.stroke_width}px solid ${data.stroke}` : undefined,
        borderRadius: data.corner_radius ?? 0,
      }}
    />
  );
}

function SvgElement({ data }: { data: SvgData }) {
  // Sanitize SVG: only allow actual SVG content
  const markup = data.svg_markup;
  if (!markup || !markup.trim().startsWith('<svg') && !markup.trim().startsWith('<SVG')) {
    return null;
  }
  return (
    <div
      style={{ width: '100%', height: '100%' }}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

function MenuElement({ data, w }: { data: MenuElementData; w: number }) {
  const s = data;
  const scaleFactor = Math.min(Math.max(w / 500, 0.6), 1.5);

  const sortedCategories = [...(s.menu_categories || [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  return (
    <div style={{ width: '100%', height: '100%', padding: 12 * scaleFactor, overflow: 'hidden' }}>
      {sortedCategories.map((cat) => {
        const sortedItems = [...cat.menu_items].sort((a, b) => a.sort_order - b.sort_order);
        return (
          <div key={cat.id} style={{ marginBottom: s.spacing * 2 * scaleFactor }}>
            <h3
              style={{
                fontSize: s.heading_size * scaleFactor,
                fontWeight: 700,
                marginBottom: s.spacing * scaleFactor,
                borderBottom: '2px solid currentColor',
                paddingBottom: 4 * scaleFactor,
                margin: 0,
                marginBlockEnd: s.spacing * scaleFactor,
              }}
            >
              {cat.name}
            </h3>
            {sortedItems.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: (s.spacing / 2) * scaleFactor,
                  fontSize: s.item_size * scaleFactor,
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontWeight: 500 }}>{item.name}</span>
                  {s.show_dots && (
                    <span
                      style={{
                        flex: 1,
                        borderBottom: '1px dotted currentColor',
                        margin: '0 4px',
                        display: 'inline-block',
                        verticalAlign: 'middle',
                        minWidth: 20,
                      }}
                    />
                  )}
                </div>
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: s.price_size * scaleFactor,
                    whiteSpace: 'nowrap',
                    marginLeft: 8,
                  }}
                >
                  {s.currency}
                  {item.price}
                </span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function RenderElement({ el }: { el: ElementRow }) {
  if (!el.visible) return null;

  const inner = (() => {
    switch (el.element_type) {
      case 'text': {
        const d = el.text_elements?.[0];
        return d ? <TextElement data={d} w={el.w} /> : null;
      }
      case 'image': {
        const d = el.image_elements?.[0];
        return d ? <ImageElement data={d} /> : null;
      }
      case 'shape': {
        const d = el.shape_elements?.[0];
        return d ? <ShapeElement data={d} /> : null;
      }
      case 'svg': {
        const d = el.svg_elements?.[0];
        return d ? <SvgElement data={d} /> : null;
      }
      case 'menu': {
        const d = el.menu_elements?.[0];
        return d ? <MenuElement data={d} w={el.w} /> : null;
      }
      default:
        return null;
    }
  })();

  if (!inner) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: el.x,
        top: el.y,
        width: el.w,
        height: el.h,
        transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
        zIndex: el.z_index,
        overflow: 'hidden',
      }}
    >
      {inner}
    </div>
  );
}

function pageBackground(page: PageRow): React.CSSProperties {
  if (page.background_type === 'gradient' && page.bg_gradient_from && page.bg_gradient_to) {
    return {
      background: `linear-gradient(${page.bg_gradient_angle ?? 135}deg, ${page.bg_gradient_from}, ${page.bg_gradient_to})`,
    };
  }
  if (page.background_type === 'image' && page.bg_image_src) {
    return {
      backgroundImage: `url(${page.bg_image_src})`,
      backgroundSize: (page.bg_image_fit as React.CSSProperties['backgroundSize']) ?? 'cover',
      backgroundPosition: 'center',
      opacity: page.bg_image_opacity ?? 1,
    };
  }
  return { backgroundColor: page.bg_color ?? '#ffffff' };
}

/* ────── Main page ────── */

export default async function PublicMenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let supabase;
  try {
    supabase = createAnonClient();
  } catch {
    return (
      <div style={{ padding: 40, textAlign: 'center', fontFamily: 'system-ui' }}>
        <h1 style={{ fontSize: 24, marginBottom: 8 }}>Configuration Required</h1>
        <p style={{ color: '#666' }}>
          Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> environment variables.
        </p>
      </div>
    );
  }

  // 1. Look up menu assignment by slug
  const { data: assignment, error: assignErr } = await supabase
    .from('menu_assignments')
    .select('id, menu_name, project_id')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (assignErr || !assignment?.project_id) {
    notFound();
  }

  // 2. Fetch pages with all elements and nested type data
  const { data: pages, error: pagesErr } = await supabase
    .from('pages')
    .select(
      `
      id, name, width, height, sort_order,
      background_type, bg_color, bg_gradient_from, bg_gradient_to, bg_gradient_angle,
      bg_image_src, bg_image_fit, bg_image_opacity,
      elements (
        id, element_type, x, y, w, h, rotation, z_index, visible,
        text_elements (content, font_size, font_weight, color, text_align, line_height),
        image_elements (src, object_fit),
        shape_elements (shape_type, fill, stroke, stroke_width, corner_radius),
        svg_elements (svg_markup, fill_override),
        menu_elements (
          heading_size, item_size, price_size, spacing, show_dots, currency,
          menu_categories (
            id, name, sort_order,
            menu_items (name, description, price, sort_order)
          )
        )
      )
    `,
    )
    .eq('project_id', assignment.project_id)
    .order('sort_order', { ascending: true });

  if (pagesErr || !pages) {
    notFound();
  }

  const sortedPages = (pages as unknown as PageRow[]).map((page) => ({
    ...page,
    elements: [...(page.elements || [])].sort((a, b) => a.z_index - b.z_index),
  }));

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f3f4f6',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '24px 16px',
        gap: 24,
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Menu title */}
      <h1
        style={{
          fontSize: 14,
          fontWeight: 500,
          color: '#9ca3af',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          margin: 0,
        }}
      >
        {assignment.menu_name}
      </h1>

      {/* Pages */}
      {sortedPages.map((page) => (
        <div
          key={page.id}
          style={{
            width: page.width,
            height: page.height,
            position: 'relative',
            boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
            maxWidth: '100%',
            ...pageBackground(page),
          }}
        >
          {page.elements.map((el) => (
            <RenderElement key={el.id} el={el} />
          ))}
        </div>
      ))}

      <FullscreenButton />
    </div>
  );
}
