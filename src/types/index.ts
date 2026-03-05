/* ───────────────────────── Data Model Types ───────────────────────── */

// ---- Background ----
export type BackgroundColor = { type: 'color'; color: string };
export type BackgroundGradient = {
  type: 'gradient';
  from: string;
  to: string;
  angle: number;
};
export type BackgroundImage = {
  type: 'image';
  src: string;
  fit: 'cover' | 'contain' | 'fill';
  opacity?: number;
};
export type Background = BackgroundColor | BackgroundGradient | BackgroundImage;

// ---- Element base ----
export interface ElementBase {
  id: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  zIndex: number;
  locked?: boolean;
  visible?: boolean;
}

// ---- Concrete elements ----
export interface TextElement extends ElementBase {
  type: 'text';
  text: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  align: 'left' | 'center' | 'right';
  lineHeight: number;
}

export interface ImageElement extends ElementBase {
  type: 'image';
  src: string;
  objectFit: 'cover' | 'contain';
}

export interface ShapeElement extends ElementBase {
  type: 'shape';
  shapeType: 'rect' | 'circle' | 'line';
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius?: number;
}

export interface SvgElement extends ElementBase {
  type: 'svg';
  svgMarkup: string;
  fillOverride?: string;
}

// ---- Menu ----
export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  items: MenuItem[];
}

export interface MenuData {
  categories: MenuCategory[];
}

export interface MenuStyle {
  fontScaleMin: number;
  fontScaleMax: number;
  headingSize: number;
  itemSize: number;
  priceSize: number;
  spacing: number;
  showDots: boolean;
  currency?: string;
}

export interface MenuElement extends ElementBase {
  type: 'menu';
  menu: MenuData;
  style: MenuStyle;
}

export type CanvasElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | SvgElement
  | MenuElement;

// ---- Page ----
export interface Page {
  id: string;
  name: string;
  width: number;
  height: number;
  background: Background;
  elements: CanvasElement[];
}

// ---- Project ----
export interface Project {
  id: string;
  name: string;
  pages: Page[];
  activePageId: string;
  createdAt: string;
  updatedAt: string;
}

// ---- Editor State (non-persisted) ----
export type EditorMode = 'select' | 'background';

export type SidebarPanel = 
  | 'design'
  | 'elements'
  | 'text'
  | 'uploads'
  | 'background'
  | 'pages'
  | 'menu'
  | 'templates'
  | null;

export interface EditorState {
  zoom: number;
  selectedElementIds: string[];
  mode: EditorMode;
  activePanel: SidebarPanel;
  rightSidebarOpen: boolean;
}
