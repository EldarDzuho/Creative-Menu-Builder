'use client';

import React from 'react';
import type { CanvasElement, MenuElement as MenuElementType } from '@/types';

/* ────── Text ────── */
function TextRenderer({ el }: { el: CanvasElement & { type: 'text' } }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        fontSize: el.fontSize,
        fontWeight: el.fontWeight,
        color: el.color,
        textAlign: el.align,
        lineHeight: el.lineHeight,
        overflow: 'hidden',
        wordBreak: 'break-word',
        whiteSpace: 'pre-wrap',
      }}
    >
      {el.text}
    </div>
  );
}

/* ────── Image ────── */
function ImageRenderer({ el }: { el: CanvasElement & { type: 'image' } }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={el.src}
      alt=""
      draggable={false}
      style={{
        width: '100%',
        height: '100%',
        objectFit: el.objectFit,
        pointerEvents: 'none',
      }}
    />
  );
}

/* ────── Shape ────── */
function ShapeRenderer({ el }: { el: CanvasElement & { type: 'shape' } }) {
  if (el.shapeType === 'rect') {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: el.fill,
          border: el.strokeWidth ? `${el.strokeWidth}px solid ${el.stroke}` : undefined,
          borderRadius: el.cornerRadius ?? 0,
        }}
      />
    );
  }
  if (el.shapeType === 'circle') {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: el.fill,
          border: el.strokeWidth ? `${el.strokeWidth}px solid ${el.stroke}` : undefined,
          borderRadius: '50%',
        }}
      />
    );
  }
  // line
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          height: el.strokeWidth || 3,
          backgroundColor: el.stroke,
        }}
      />
    </div>
  );
}

/* ────── SVG ────── */
function SvgRenderer({ el }: { el: CanvasElement & { type: 'svg' } }) {
  return (
    <div
      style={{ width: '100%', height: '100%' }}
      dangerouslySetInnerHTML={{ __html: el.svgMarkup }}
    />
  );
}

/* ────── Menu ────── */
function MenuRenderer({ el }: { el: MenuElementType }) {
  const { menu, style: s } = el;
  // Calculate font scale based on element width (base reference: 500px)
  const scaleFactor = Math.min(
    Math.max(el.w / 500, s.fontScaleMin),
    s.fontScaleMax,
  );

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: 12 * scaleFactor,
        overflow: 'hidden',
        fontFamily: 'inherit',
      }}
    >
      {menu.categories.map((cat) => (
        <div key={cat.id} style={{ marginBottom: s.spacing * 2 * scaleFactor }}>
          <h3
            style={{
              fontSize: s.headingSize * scaleFactor,
              fontWeight: 700,
              marginBottom: s.spacing * scaleFactor,
              borderBottom: '2px solid currentColor',
              paddingBottom: 4 * scaleFactor,
            }}
          >
            {cat.name}
          </h3>
          {cat.items.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: (s.spacing / 2) * scaleFactor,
                fontSize: s.itemSize * scaleFactor,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontWeight: 500 }}>{item.name}</span>
                {s.showDots && (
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
                  fontSize: s.priceSize * scaleFactor,
                  whiteSpace: 'nowrap',
                  marginLeft: 8,
                }}
              >
                {s.currency}
                {item.price}
              </span>
            </div>
          ))}
          {/* Optional descriptions shown below items */}
        </div>
      ))}
    </div>
  );
}

/* ────── Dispatcher ────── */
export default function ElementRenderer({ element }: { element: CanvasElement }) {
  switch (element.type) {
    case 'text':
      return <TextRenderer el={element} />;
    case 'image':
      return <ImageRenderer el={element} />;
    case 'shape':
      return <ShapeRenderer el={element} />;
    case 'svg':
      return <SvgRenderer el={element} />;
    case 'menu':
      return <MenuRenderer el={element} />;
    default:
      return null;
  }
}
