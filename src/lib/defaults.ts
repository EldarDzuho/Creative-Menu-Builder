import type {
  Page,
  TextElement,
  ImageElement,
  ShapeElement,
  SvgElement,
  MenuElement,
  Project,
} from '@/types';
import { genId } from './id';
import type { Language } from './i18n';

// A4 portrait at 96 DPI: 794 × 1123 px
export const A4_WIDTH = 794;
export const A4_HEIGHT = 1123;

export function createDefaultPage(name = 'Page 1', width = A4_WIDTH, height = A4_HEIGHT): Page {
  return {
    id: genId(),
    name,
    width,
    height,
    background: { type: 'color', color: '#ffffff' },
    elements: [],
  };
}

export function createDefaultProject(): Project {
  const page = createDefaultPage();
  return {
    id: genId(),
    name: 'Untitled Project',
    pages: [page],
    activePageId: page.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function createTextElement(partial?: Partial<TextElement>): TextElement {
  return {
    id: genId(),
    type: 'text',
    x: 100,
    y: 100,
    w: 300,
    h: 60,
    rotation: 0,
    zIndex: 0,
    text: 'Double-click to edit',
    fontSize: 24,
    fontWeight: 400,
    color: '#000000',
    align: 'left',
    lineHeight: 1.4,
    ...partial,
  };
}

export function createImageElement(src: string, partial?: Partial<ImageElement>): ImageElement {
  return {
    id: genId(),
    type: 'image',
    x: 100,
    y: 100,
    w: 300,
    h: 200,
    rotation: 0,
    zIndex: 0,
    src,
    objectFit: 'cover',
    ...partial,
  };
}

export function createShapeElement(
  shapeType: 'rect' | 'circle' | 'line',
  partial?: Partial<ShapeElement>,
): ShapeElement {
  return {
    id: genId(),
    type: 'shape',
    x: 100,
    y: 100,
    w: 150,
    h: shapeType === 'line' ? 4 : 150,
    rotation: 0,
    zIndex: 0,
    shapeType,
    fill: shapeType === 'line' ? 'transparent' : '#4f46e5',
    stroke: '#4f46e5',
    strokeWidth: shapeType === 'line' ? 3 : 0,
    cornerRadius: 0,
    ...partial,
  };
}

export function createSvgElement(svgMarkup: string, partial?: Partial<SvgElement>): SvgElement {
  return {
    id: genId(),
    type: 'svg',
    x: 100,
    y: 100,
    w: 150,
    h: 150,
    rotation: 0,
    zIndex: 0,
    svgMarkup,
    ...partial,
  };
}

/* ─── Data for menu presets by language ─── */
const menuPresetData = {
  restaurant: {
    en: [
      { name: 'Main Course', items: [
        { name: 'Classic Burger', description: 'Beef patty with lettuce & tomato', price: '12.99' },
        { name: 'Grilled Chicken', description: 'Herb-marinated chicken breast', price: '14.99' },
        { name: 'Caesar Salad', description: 'Romaine, croutons, parmesan', price: '9.99' },
      ]},
      { name: 'Appetizers', items: [
        { name: 'Bruschetta', description: 'Toasted bread with tomato & basil', price: '7.99' },
        { name: 'Soup of the Day', description: 'Ask your waiter', price: '5.99' },
      ]},
      { name: 'Desserts', items: [
        { name: 'Chocolate Cake', description: 'Rich dark chocolate layer cake', price: '8.99' },
        { name: 'Tiramisu', description: 'Classic Italian coffee dessert', price: '7.99' },
      ]},
    ],
    bs: [
      { name: 'Glavno jelo', items: [
        { name: 'Klasični burger', description: 'Goveđa pljeskavica sa salatom i paradajzom', price: '12.99' },
        { name: 'Pileći file na žaru', description: 'Pileća prsa marinirana začinskim biljem', price: '14.99' },
        { name: 'Cezar salata', description: 'Zelena salata, krutoni, parmezan', price: '9.99' },
      ]},
      { name: 'Predjela', items: [
        { name: 'Bruschetta', description: 'Prepečeni kruh sa paradajzom i bosiljkom', price: '7.99' },
        { name: 'Juha dana', description: 'Pitajte konobara', price: '5.99' },
      ]},
      { name: 'Deserti', items: [
        { name: 'Čokoladna torta', description: 'Bogata torta od tamne čokolade', price: '8.99' },
        { name: 'Tiramisu', description: 'Klasični italijanski desert od kafe', price: '7.99' },
      ]},
    ],
  },
  cafe: {
    en: [
      { name: 'Hot Drinks', items: [
        { name: 'Espresso', description: 'Strong Italian coffee', price: '3.50' },
        { name: 'Cappuccino', description: 'Espresso with steamed milk foam', price: '4.50' },
        { name: 'Latte', description: 'Espresso with steamed milk', price: '4.50' },
        { name: 'Hot Chocolate', description: 'Rich Belgian chocolate', price: '4.00' },
      ]},
      { name: 'Pastries', items: [
        { name: 'Croissant', description: 'Buttery French pastry', price: '3.50' },
        { name: 'Blueberry Muffin', description: 'Freshly baked daily', price: '3.99' },
        { name: 'Cheesecake', description: 'New York style', price: '5.99' },
      ]},
    ],
    bs: [
      { name: 'Topli napitci', items: [
        { name: 'Espresso', description: 'Jaka italijanska kafa', price: '3.50' },
        { name: 'Kapučino', description: 'Espresso sa mliječnom pjenom', price: '4.50' },
        { name: 'Latte', description: 'Espresso sa toplim mlijekom', price: '4.50' },
        { name: 'Topla čokolada', description: 'Bogata belgijska čokolada', price: '4.00' },
      ]},
      { name: 'Peciva', items: [
        { name: 'Kroasan', description: 'Maslačasto francusko pecivo', price: '3.50' },
        { name: 'Muffin sa borovnicama', description: 'Svježe pečeno svaki dan', price: '3.99' },
        { name: 'Cheesecake', description: 'Njujorški stil', price: '5.99' },
      ]},
    ],
  },
  bar: {
    en: [
      { name: 'Cocktails', items: [
        { name: 'Mojito', description: 'Rum, mint, lime, sugar, soda', price: '9.00' },
        { name: 'Old Fashioned', description: 'Bourbon, bitters, sugar, orange peel', price: '11.00' },
        { name: 'Margarita', description: 'Tequila, lime juice, triple sec', price: '10.00' },
      ]},
      { name: 'Beer & Wine', items: [
        { name: 'Draft Beer', description: 'Local craft lager', price: '5.00' },
        { name: 'House Red Wine', description: 'Merlot, glass', price: '7.00' },
        { name: 'House White Wine', description: 'Chardonnay, glass', price: '7.00' },
      ]},
    ],
    bs: [
      { name: 'Kokteli', items: [
        { name: 'Mojito', description: 'Rum, nana, limeta, šećer, soda', price: '9.00' },
        { name: 'Old Fashioned', description: 'Burbon, biteri, šećer, kora narandže', price: '11.00' },
        { name: 'Margarita', description: 'Tekila, sok od limete, triple sec', price: '10.00' },
      ]},
      { name: 'Pivo i vino', items: [
        { name: 'Točeno pivo', description: 'Lokalno zanatsko pivo', price: '5.00' },
        { name: 'Kućno crno vino', description: 'Merlot, čaša', price: '7.00' },
        { name: 'Kućno bijelo vino', description: 'Chardonnay, čaša', price: '7.00' },
      ]},
    ],
  },
} as const;

export type MenuPresetType = keyof typeof menuPresetData;

export function createMenuElement(
  presetType: MenuPresetType = 'restaurant',
  lang: Language = 'en',
  partial?: Partial<MenuElement>,
): MenuElement {
  const presetCategories = menuPresetData[presetType][lang];
  return {
    id: genId(),
    type: 'menu',
    x: 50,
    y: 50,
    w: 500,
    h: 600,
    rotation: 0,
    zIndex: 0,
    menu: {
      categories: presetCategories.map((cat) => ({
        id: genId(),
        name: cat.name,
        items: cat.items.map((item) => ({
          id: genId(),
          name: item.name,
          description: item.description,
          price: item.price,
        })),
      })),
    },
    style: {
      fontScaleMin: 0.6,
      fontScaleMax: 1.5,
      headingSize: 22,
      itemSize: 16,
      priceSize: 16,
      spacing: 8,
      showDots: true,
      currency: 'KM',
    },
    ...partial,
  };
}
