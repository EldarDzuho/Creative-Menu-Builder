# Creative Menu Builder — Full Documentation

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Architecture & File Structure](#3-architecture--file-structure)
4. [Data Model (Types)](#4-data-model-types)
5. [State Management (Zustand Store)](#5-state-management-zustand-store)
6. [Internationalization (i18n)](#6-internationalization-i18n)
7. [UI Components — Detailed Breakdown](#7-ui-components--detailed-breakdown)
8. [Features Summary](#8-features-summary)
9. [SQL Migration](#9-sql-migration)

---

## 1. Project Overview

**Creative Menu Builder** is a browser-based, Canva-style visual editor for building digital restaurant/cafe/bar menus. It runs entirely client-side as a Next.js app with Zustand for state management and Tailwind CSS v4 for styling. Users create multi-page A4 menu documents with text, images, shapes, SVGs, and structured menu components, then export them as JSON.

The editor supports two languages: **English (en)** and **Bosnian (bs)** — all UI labels AND menu preset content are fully translated.

Projects are auto-saved to `localStorage` and can be imported/exported as `.json` files.

---

## 2. Tech Stack

| Technology      | Version  | Purpose                                  |
|-----------------|----------|------------------------------------------|
| Next.js         | 16.1.6   | App framework (App Router, Turbopack)    |
| React           | 19.2.3   | UI rendering                             |
| TypeScript      | ^5       | Type safety                              |
| Zustand         | ^5.0.11  | Client-side state management             |
| Tailwind CSS    | ^4       | Utility-first styling via PostCSS        |
| uuid            | ^13.0.0  | Unique ID generation (UUIDv4)            |
| Geist Fonts     | —        | Sans-serif + Mono via next/font/google   |

---

## 3. Architecture & File Structure

```
src/
├── app/
│   ├── globals.css          # Tailwind import, custom scrollbar, canvas pattern, animations
│   ├── layout.tsx           # Root layout — Geist fonts, HTML metadata
│   └── page.tsx             # Entry point — dynamically imports Editor (SSR disabled)
├── components/editor/
│   ├── Editor.tsx            # Main layout shell — TopBar + IconRail + SidePanel + Canvas + RightSidebar + PreviewOverlay
│   ├── TopBar.tsx            # Top toolbar — File menu, undo/redo, project name, zoom, preview, language switcher, share/export
│   ├── IconRail.tsx          # Left icon navigation bar (72px wide) — 8 panel buttons
│   ├── SidePanel.tsx         # Left content panel (300px wide) — routes to the active panel component
│   ├── Canvas.tsx            # Main canvas — renders all pages vertically, handles drag/resize/selection
│   ├── ElementRenderer.tsx   # Renders individual elements by type (text, image, shape, svg, menu)
│   ├── RightSidebar.tsx      # Right properties panel (256px wide) — position, size, rotation, lock, visibility, z-order, type-specific props
│   ├── PreviewOverlay.tsx    # Full-screen presentation preview — scrollable snap pages, Escape to exit
│   └── panels/
│       ├── DesignPanel.tsx    # Page grid with thumbnails, rename, reorder, duplicate, delete
│       ├── ElementsPanel.tsx  # Add shapes (rect, circle, line, rounded rect), upload images & SVGs
│       ├── TextPanel.tsx      # Add text boxes (heading, subheading, body)
│       ├── UploadsPanel.tsx   # Upload images and SVG files
│       ├── BackgroundPanel.tsx # Page background — solid color, gradient, or image with presets
│       ├── PagesPanel.tsx     # Page list with thumbnails, duplicate, delete, add
│       ├── MenuPanel.tsx      # Add menu components (restaurant/cafe/bar presets) + full menu content editor
│       └── TemplatesPanel.tsx # Pre-made project templates (7 templates across 3 categories)
├── hooks/
│   ├── useKeyboardShortcuts.ts # Global keyboard shortcuts (Delete, Ctrl+Z, Ctrl+Shift+Z, Ctrl+D)
│   └── useTranslation.ts      # Translation hook — returns t(key) using current language from store
├── lib/
│   ├── defaults.ts           # Factory functions for pages, projects, elements, menu element with preset data
│   ├── geometry.ts           # Utility: clamp, snapToGrid, bringIntoView, normalizeZIndex
│   ├── id.ts                 # UUID v4 generator
│   ├── i18n.ts               # All translation strings (190+ keys) for en and bs
│   └── storage.ts            # localStorage persistence (save/load/clear project)
├── store/
│   └── editorStore.ts        # Zustand store — project data, editor UI state, undo/redo history, all actions
└── types/
    └── index.ts              # All TypeScript type definitions
```

---

## 4. Data Model (Types)

### 4.1 Backgrounds

A page background can be one of three types:

| Type       | Fields                                         |
|------------|------------------------------------------------|
| `color`    | `color: string` (hex)                          |
| `gradient` | `from: string`, `to: string`, `angle: number` |
| `image`    | `src: string`, `fit: 'cover'|'contain'|'fill'`, `opacity?: number` |

### 4.2 Element Base

Every canvas element shares these fields:

| Field      | Type     | Description                              |
|------------|----------|------------------------------------------|
| `id`       | string   | UUID v4                                  |
| `type`     | string   | Discriminator: 'text'|'image'|'shape'|'svg'|'menu' |
| `x`        | number   | Left position (px)                       |
| `y`        | number   | Top position (px)                        |
| `w`        | number   | Width (px)                               |
| `h`        | number   | Height (px)                              |
| `rotation` | number   | Rotation in degrees (0–360)              |
| `zIndex`   | number   | Stacking order                           |
| `locked?`  | boolean  | Prevents dragging/resizing when true     |
| `visible?` | boolean  | Hidden elements render at 30% opacity    |

### 4.3 Element Types

#### TextElement
| Field        | Type                        | Default             |
|--------------|-----------------------------|---------------------|
| `text`       | string                      | 'Double-click to edit' |
| `fontSize`   | number                      | 24                  |
| `fontWeight` | number                      | 400                 |
| `color`      | string (hex)                | '#000000'           |
| `align`      | 'left' | 'center' | 'right' | 'left'              |
| `lineHeight` | number                      | 1.4                 |

#### ImageElement
| Field       | Type                     | Default  |
|-------------|--------------------------|----------|
| `src`       | string (data URL or URL) | —        |
| `objectFit` | 'cover' | 'contain'      | 'cover'  |

#### ShapeElement
| Field          | Type                              | Default       |
|----------------|-----------------------------------|---------------|
| `shapeType`    | 'rect' | 'circle' | 'line'       | —             |
| `fill`         | string (hex)                      | '#4f46e5'     |
| `stroke`       | string (hex)                      | '#4f46e5'     |
| `strokeWidth`  | number                            | 0 (or 3 for line) |
| `cornerRadius?`| number                            | 0             |

#### SvgElement
| Field          | Type    | Default |
|----------------|---------|---------|
| `svgMarkup`    | string  | —       |
| `fillOverride?`| string  | —       |

#### MenuElement
| Field   | Type      | Description                     |
|---------|-----------|---------------------------------|
| `menu`  | MenuData  | Categories and items            |
| `style` | MenuStyle | Visual styling configuration    |

### 4.4 Menu Data Structure

```
MenuData
└── categories: MenuCategory[]
    ├── id: string
    ├── name: string (e.g. "Main Course" / "Glavno jelo")
    └── items: MenuItem[]
        ├── id: string
        ├── name: string (e.g. "Classic Burger" / "Klasični burger")
        ├── description?: string
        └── price: string (e.g. "12.99")
```

### 4.5 Menu Style

| Field          | Type    | Default | Description                        |
|----------------|---------|---------|------------------------------------|
| `fontScaleMin` | number  | 0.6     | Min font scale factor              |
| `fontScaleMax` | number  | 1.5     | Max font scale factor              |
| `headingSize`  | number  | 22      | Category heading font size (px)    |
| `itemSize`     | number  | 16      | Item name font size (px)           |
| `priceSize`    | number  | 16      | Price font size (px)               |
| `spacing`      | number  | 8       | Vertical spacing (px)              |
| `showDots`     | boolean | true    | Show dotted leader lines           |
| `currency?`    | string  | 'KM'   | Currency symbol prepended to price |

### 4.6 Page

| Field        | Type           | Description                    |
|--------------|----------------|--------------------------------|
| `id`         | string         | UUID v4                        |
| `name`       | string         | Display name (e.g. "Page 1")   |
| `width`      | number         | Page width in px (default 794) |
| `height`     | number         | Page height in px (default 1123)|
| `background` | Background     | Color, gradient, or image      |
| `elements`   | CanvasElement[]| All elements on this page      |

Default page size is **A4 portrait at 96 DPI: 794 × 1123 px**.

### 4.7 Project

| Field          | Type    | Description                    |
|----------------|---------|--------------------------------|
| `id`           | string  | UUID v4                        |
| `name`         | string  | Project name                   |
| `pages`        | Page[]  | All pages in the project       |
| `activePageId` | string  | Currently active page          |
| `createdAt`    | string  | ISO 8601 timestamp             |
| `updatedAt`    | string  | ISO 8601 timestamp             |

### 4.8 Editor State (not persisted)

| Field              | Type             | Description                                |
|--------------------|------------------|--------------------------------------------|
| `zoom`             | number           | Canvas zoom level (0.2 – 2.0, default 0.5)|
| `selectedElementIds` | string[]       | Currently selected element IDs             |
| `mode`             | 'select' | 'background' | Editor interaction mode          |
| `activePanel`      | SidebarPanel | null | Which left panel is open               |
| `rightSidebarOpen` | boolean          | Right properties panel visibility          |
| `scrollToPageId`   | string | null    | Triggers scroll-to-page animation          |
| `previewMode`      | boolean          | Full-screen preview overlay                |
| `language`         | 'en' | 'bs'     | Current UI and content language            |

### 4.9 Sidebar Panels

Available panels: `'design'` | `'elements'` | `'text'` | `'uploads'` | `'background'` | `'pages'` | `'menu'` | `'templates'` | `null`

---

## 5. State Management (Zustand Store)

The entire application state lives in a single Zustand store (`editorStore.ts`). It contains:

### 5.1 Data
- **project**: The full `Project` object (auto-saved to localStorage on every mutation)
- **past / future**: Undo/redo history stacks (limited to 50 entries)

### 5.2 UI State
- zoom, selectedElementIds, mode, activePanel, rightSidebarOpen, scrollToPageId, previewMode, language

### 5.3 Actions

#### Project Actions
| Action           | Description                              |
|------------------|------------------------------------------|
| `setProjectName` | Rename the project                       |
| `loadFromJSON`   | Load an entire project (used by import & templates) |
| `resetProject`   | Create a blank default project           |

#### Page Actions
| Action         | Description                                    |
|----------------|------------------------------------------------|
| `addPage`      | Add a new blank A4 page                        |
| `deletePage`   | Remove a page (creates new if last one deleted)|
| `duplicatePage` | Deep-clone a page with new IDs                |
| `renamePage`   | Rename a page                                  |
| `reorderPage`  | Move a page up or down in the stack            |
| `setActivePage`| Set which page is active + clear selection     |
| `setPageSize`  | Change page width/height                       |

#### Background
| Action          | Description                   |
|-----------------|-------------------------------|
| `setBackground` | Set page background (color/gradient/image) |

#### Element Actions
| Action             | Description                                          |
|--------------------|------------------------------------------------------|
| `addElement`       | Add a new element to the active page                 |
| `updateElement`    | Patch any element (position, size, props)             |
| `deleteElements`   | Remove elements by IDs                               |
| `duplicateElements`| Clone elements with offset (+20px x/y) and new IDs  |
| `bringForward`     | Move element one layer up in z-order                 |
| `sendBackward`     | Move element one layer down in z-order               |
| `bringToFront`     | Move element to the top of the stack                 |
| `sendToBack`       | Move element to the bottom of the stack              |
| `updateMenuElement`| Patch a MenuElement specifically (menu data + style) |

#### Selection
| Action          | Description                              |
|-----------------|------------------------------------------|
| `selectElement` | Select (or multi-select with Shift)      |
| `deselectAll`   | Clear all selections                     |

#### UI Actions
| Action               | Description                        |
|----------------------|------------------------------------|
| `setZoom`            | Set zoom level                     |
| `setMode`            | Set editor mode                    |
| `setActivePanel`     | Toggle left sidebar panel          |
| `toggleRightSidebar` | Show/hide right properties panel   |
| `clearScrollToPage`  | Reset scroll-to-page trigger       |
| `setPreviewMode`     | Enter/exit presentation preview    |
| `setLanguage`        | Switch between 'en' and 'bs'      |

#### History
| Action | Description                     |
|--------|---------------------------------|
| `undo` | Restore previous project state  |
| `redo` | Restore next project state      |

History limit: **50 entries**. Every mutation that goes through `withHistory()` is tracked.

---

## 6. Internationalization (i18n)

### System
- **Languages**: English (`en`), Bosnian (`bs`)
- **190+ translation keys** covering every UI label, tooltip, placeholder, and template name/description
- **Translation function**: `t(key: TranslationKey, lang: Language) => string`
- **React hook**: `useTranslation()` returns `(key) => string` using the current language from the store

### Language Switcher
- Located in the TopBar (right side)
- Toggles between EN and BS on click
- Switches all UI labels immediately
- Menu preset content (categories, items, descriptions) is inserted in the selected language when adding a new menu element

### Translated Content Areas
1. TopBar (File menu, tooltips, buttons)
2. Canvas (no pages message, page count)
3. Right sidebar (all property labels, z-order buttons)
4. All 8 left panels (panel titles, button labels, form labels)
5. Preview overlay (exit button tooltip)
6. Menu presets (category names, item names, descriptions in en/bs)
7. Template names and descriptions

---

## 7. UI Components — Detailed Breakdown

### 7.1 Editor (Editor.tsx)
The root shell component. Layout:
```
┌─────────────────────────────────────────────┐
│                  TopBar (h:48px)             │
├──────┬──────────┬──────────────────┬─────────┤
│ Icon │  Side    │                  │ Right   │
│ Rail │  Panel   │     Canvas       │Sidebar  │
│72px  │  300px   │    (flex-1)      │ 256px   │
│      │          │                  │         │
└──────┴──────────┴──────────────────┴─────────┘
```
Also renders `PreviewOverlay` as a fixed full-screen layer when preview mode is active. Initializes keyboard shortcuts via `useKeyboardShortcuts()`.

### 7.2 TopBar (TopBar.tsx)
**Left**: File dropdown menu (New, Import JSON, Export JSON, "Saved automatically" indicator)
**Center**: Editable project name input
**Right**: Undo/Redo buttons | Zoom controls (−/+, percentage display) | Right sidebar toggle | Preview button | Language switcher (EN/BS) | Share/Export button (purple)

File import validates that the JSON has a `.pages` array before loading. Export downloads as `{project_name}.json`.

### 7.3 IconRail (IconRail.tsx)
Vertical navigation strip on the far left. 8 buttons:
1. **Design** — Page overview grid
2. **Elements** — Shapes, images, SVGs
3. **Text** — Text presets
4. **Uploads** — File upload
5. **Background** — Page background settings
6. **Pages** — Page list
7. **Menu** — Menu component presets and editor
8. **Templates** — Pre-made project templates

Each button shows an SVG icon + translated label. Active button uses purple highlight.

### 7.4 SidePanel (SidePanel.tsx)
300px wide panel that renders the component matching `activePanel`. Has a collapse chevron button on the right edge (positioned at `-right-3`). Slides in with a CSS animation.

### 7.5 Canvas (Canvas.tsx)
The main editing surface. Features:

- **Vertical page stacking**: All pages rendered vertically with 40px gap
- **Zoom**: Pages scale via CSS `transform: scale(zoom)` with `transform-origin: top left`
- **Active page highlight**: Purple ring around active page
- **Page labels**: Name shown above each page
- **Background rendering**: Supports solid color, gradient, and image backgrounds
- **Element rendering**: Sorted by zIndex, filtered by visibility
- **Drag to move**: Click and drag elements to reposition (clamped to keep at least 40px visible)
- **Resize handles**: 8 handles (4 corners + 4 midpoints) on selected elements
- **Multi-selection**: Shift+click for multi-select
- **Locked elements**: Show lock badge, cannot be dragged/resized
- **Hidden elements**: Rendered at 30% opacity
- **Scroll-to-page**: Programmatic smooth scrolling to a page when triggered from sidebar
- **Empty state**: Message with icon when no pages exist
- **Add page button**: At the bottom of all pages with page count

### 7.6 ElementRenderer (ElementRenderer.tsx)
Dispatches rendering based on element type:

| Type   | Renderer         | Details                                                  |
|--------|------------------|----------------------------------------------------------|
| text   | TextRenderer     | Div with fontSize, fontWeight, color, textAlign, lineHeight, word-wrap |
| image  | ImageRenderer    | IMG tag with objectFit, draggable disabled                |
| shape  | ShapeRenderer    | Rect (div with border-radius), circle (50% radius), or line (horizontal bar) |
| svg    | SvgRenderer      | dangerouslySetInnerHTML with svgMarkup                   |
| menu   | MenuRenderer     | Full menu rendering with categories, items, prices, dotted leaders, auto-scaling |

**MenuRenderer** details:
- Auto font scaling based on element width (base 500px, clamped by fontScaleMin/Max)
- Category headings with bottom border
- Items displayed as flex row: name + dotted leader + currency+price
- Dotted leaders rendered as `border-bottom: 1px dotted currentColor`
- Currency symbol prepended to price (always "KM")

### 7.7 RightSidebar (RightSidebar.tsx)
256px wide right panel. Shows when `rightSidebarOpen` is true.

**When nothing selected**: "Select an element" message with pen icon

**When element selected**:
- **Position/Size**: X, Y, W, H number inputs + Rotation
- **Lock/Visibility**: Toggle buttons
- **Z-Order**: 4 buttons — Back, Bwd, Fwd, Front
- **Duplicate/Delete**: Action buttons (delete is red)
- **Type-specific properties** (below a divider):

| Element Type | Editable Properties                                              |
|--------------|------------------------------------------------------------------|
| Text         | Text content (textarea), font size, font weight (6 options), color picker, alignment, line height |
| Image        | Replace image button, object fit (cover/contain)                 |
| Shape        | Shape type, fill color, stroke color, stroke width, corner radius (rect only) |
| SVG          | Fill override color, SVG markup character count                  |
| Menu         | "Use the Menu panel" message, category/item count                |

### 7.8 Panel Details

#### DesignPanel
- Grid of page thumbnails (2 columns) with background color/gradient preview
- Active page has purple ring
- Hover actions: Rename (✎), Move up (↑), Move down (↓), Duplicate (⧉), Delete (✕)
- Inline rename input
- "+ Add A4 Page" button at top

#### ElementsPanel
- Search input (non-functional / placeholder)
- Quick shape pills: Line, Circle, Square
- Shape grid (3 columns): Rectangle, Circle, Line, Rounded Rect — each with colored preview
- Upload section: Photo (image upload) + SVG (SVG file import)

#### TextPanel
- Search input (placeholder)
- "Add a text box" purple button (creates default text element)
- Three preset styles: Heading (48px bold), Subheading (28px semibold), Body (16px regular)

#### UploadsPanel
- Search input (placeholder)
- "Upload files" purple button (image upload)
- "Import SVG" button
- Empty state illustration with description

#### BackgroundPanel
- Tabbed type selector: Color | Gradient | Image
- **Color**: Color picker + hex input, 12 preset color swatches
- **Gradient**: From/To color pickers + hex inputs, angle slider (0–360°), live preview strip, 6 preset gradient swatches
- **Image**: Upload button, fit mode (Fill/Cover/Contain), opacity slider (0–100%)

#### PagesPanel
- Header with page count + current page dimensions
- List of pages with: number badge, background thumbnail, name, dimensions
- Active page highlighted with purple ring
- Hover: Duplicate (⧉) and Delete (✕) buttons
- "+ Add Page" button at bottom

#### MenuPanel
**Default view** (no menu element selected):
- "Menu Component" header
- "+ Add Menu Component" purple button (adds restaurant menu in current language)
- 3 preset buttons: Restaurant Menu (3 categories), Cafe Menu (2 categories), Bar Menu (2 categories)
- Tip box explaining how to edit menus

**Editor view** (menu element selected):
- "Edit Menu" header
- **Style Settings** (collapsible):
  - Currency symbol text input (default: "KM")
  - Heading size slider (12–48px)
  - Item size slider (10–36px)
  - Spacing slider (2–24px)
  - Dotted leaders checkbox
- **Categories list**:
  - Category name input + reorder (↑↓) + delete (✕) buttons
  - Items within each category:
    - Item name input + price input
    - Description input (optional)
    - Reorder (↑↓) + delete (✕) buttons
  - "+ Add Item" dashed button per category
- "+ Add Category" button at bottom

#### TemplatesPanel
- Header: "Templates" + "Start from a professionally designed template"
- 3 category sections: Restaurant Templates, Cafe Templates, Bar Templates
- **7 templates total**:
  1. **Classic Bistro** — Warm amber background (#fef3c7), brown text (#92400e)
  2. **Modern Grill** — Dark background (#1f2937), gold text (#f59e0b)
  3. **Italian Trattoria** — Red-to-green gradient, dark red text (#991b1b)
  4. **Coffeehouse** — Brown gradient (#78350f → #a16207), cream text (#fef3c7)
  5. **Modern Café** — White background, dark text (#111827)
  6. **Cocktail Bar** — Purple-indigo gradient (#581c87 → #312e81), light purple text (#e9d5ff)
  7. **Wine Bar** — Rose gradient (#881337 → #9f1239), pink text (#ffe4e6)

Each template generates a complete Project with: 1 page, background, title text element, subtitle text element, and a full menu element with translated categories/items.

Templates use the currently selected language for all content.

### 7.9 PreviewOverlay (PreviewOverlay.tsx)
Full-screen black overlay (`z-index: 9999`). Features:
- Close button (top-right corner, circular white/transparent)
- Scrollable vertical page layout with CSS snap (`snap-y snap-mandatory`)
- Each page fills the screen (`min-h-screen`, centered)
- Auto-scaling: computes scale factor based on viewport width vs page width
- Escape key to exit

---

## 8. Features Summary

| Feature                    | Description                                                    |
|---------------------------|----------------------------------------------------------------|
| Multi-page documents     | Create, delete, duplicate, reorder, rename pages               |
| A4 page format           | 794×1123px at 96 DPI                                          |
| 5 element types          | Text, Image, Shape, SVG, Menu                                  |
| Drag & resize            | 8-handle resize, drag to move, viewport clamping               |
| Element properties       | Full editing via right sidebar per element type                 |
| Z-ordering               | Forward, backward, front, back controls                        |
| Lock / visibility         | Lock elements from editing, hide elements                      |
| Multi-selection          | Shift+click for multi-select, bulk delete/duplicate             |
| Backgrounds              | Solid color, gradient (angle + dual color), image (with opacity)|
| Background presets       | 12 color presets, 6 gradient presets                           |
| Menu components          | Structured menu with categories, items, prices, dotted leaders  |
| Menu presets             | Restaurant (3 cat), Cafe (2 cat), Bar (2 cat) — all translated |
| Menu styling             | Currency, heading/item/price size, spacing, dotted leaders      |
| Templates                | 7 pre-made project templates across 3 categories               |
| Undo / redo              | 50-level history with Ctrl+Z / Ctrl+Shift+Z                   |
| Keyboard shortcuts       | Delete, Ctrl+Z, Ctrl+Shift+Z, Ctrl+D                          |
| Preview mode             | Full-screen presentation with page snapping                     |
| i18n                     | English + Bosnian, 190+ translation keys                       |
| Language switcher        | TopBar toggle, instant UI + content language switch             |
| Project persistence       | Auto-save to localStorage                                     |
| Import / export          | JSON file import and export                                    |
| Zoom                     | 20% to 200% with controls in TopBar                           |
| Responsive panels        | Collapsible left panel, toggleable right panel                 |

---

## 9. SQL Migration

Below is the complete SQL migration to support this application's data model in a relational database. All IDs use UUID. The schema covers: users, projects, pages, elements (all 5 types), menu data, templates, and i18n.

Run these migrations in order.

### Migration 001 — Users

```sql
-- 001_create_users.sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    preferred_language VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'bs')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

### Migration 002 — Projects

```sql
-- 002_create_projects.sql
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL DEFAULT 'Untitled Project',
    active_page_id UUID, -- will be set after pages are created
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_user_id ON projects(user_id);
```

### Migration 003 — Pages

```sql
-- 003_create_pages.sql
CREATE TABLE pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL DEFAULT 'Page 1',
    width INTEGER NOT NULL DEFAULT 794,
    height INTEGER NOT NULL DEFAULT 1123,
    sort_order INTEGER NOT NULL DEFAULT 0,
    background_type VARCHAR(20) NOT NULL DEFAULT 'color' CHECK (background_type IN ('color', 'gradient', 'image')),
    -- Color background
    bg_color VARCHAR(9) DEFAULT '#ffffff',
    -- Gradient background
    bg_gradient_from VARCHAR(9),
    bg_gradient_to VARCHAR(9),
    bg_gradient_angle INTEGER DEFAULT 135,
    -- Image background
    bg_image_src TEXT,
    bg_image_fit VARCHAR(10) DEFAULT 'cover' CHECK (bg_image_fit IN ('cover', 'contain', 'fill')),
    bg_image_opacity DECIMAL(3,2) DEFAULT 1.0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pages_project_id ON pages(project_id);

-- Add FK from projects.active_page_id to pages.id
ALTER TABLE projects
    ADD CONSTRAINT fk_projects_active_page
    FOREIGN KEY (active_page_id) REFERENCES pages(id) ON DELETE SET NULL;
```

### Migration 004 — Elements (base table)

```sql
-- 004_create_elements.sql
CREATE TABLE elements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
    element_type VARCHAR(10) NOT NULL CHECK (element_type IN ('text', 'image', 'shape', 'svg', 'menu')),
    x INTEGER NOT NULL DEFAULT 100,
    y INTEGER NOT NULL DEFAULT 100,
    w INTEGER NOT NULL DEFAULT 300,
    h INTEGER NOT NULL DEFAULT 60,
    rotation INTEGER NOT NULL DEFAULT 0,
    z_index INTEGER NOT NULL DEFAULT 0,
    locked BOOLEAN NOT NULL DEFAULT FALSE,
    visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_elements_page_id ON elements(page_id);
CREATE INDEX idx_elements_type ON elements(element_type);
```

### Migration 005 — Text Elements

```sql
-- 005_create_text_elements.sql
CREATE TABLE text_elements (
    id UUID PRIMARY KEY REFERENCES elements(id) ON DELETE CASCADE,
    content TEXT NOT NULL DEFAULT 'Double-click to edit',
    font_size INTEGER NOT NULL DEFAULT 24,
    font_weight INTEGER NOT NULL DEFAULT 400,
    color VARCHAR(9) NOT NULL DEFAULT '#000000',
    text_align VARCHAR(10) NOT NULL DEFAULT 'left' CHECK (text_align IN ('left', 'center', 'right')),
    line_height DECIMAL(3,1) NOT NULL DEFAULT 1.4
);
```

### Migration 006 — Image Elements

```sql
-- 006_create_image_elements.sql
CREATE TABLE image_elements (
    id UUID PRIMARY KEY REFERENCES elements(id) ON DELETE CASCADE,
    src TEXT NOT NULL,
    object_fit VARCHAR(10) NOT NULL DEFAULT 'cover' CHECK (object_fit IN ('cover', 'contain'))
);
```

### Migration 007 — Shape Elements

```sql
-- 007_create_shape_elements.sql
CREATE TABLE shape_elements (
    id UUID PRIMARY KEY REFERENCES elements(id) ON DELETE CASCADE,
    shape_type VARCHAR(10) NOT NULL CHECK (shape_type IN ('rect', 'circle', 'line')),
    fill VARCHAR(30) NOT NULL DEFAULT '#4f46e5',
    stroke VARCHAR(9) NOT NULL DEFAULT '#4f46e5',
    stroke_width INTEGER NOT NULL DEFAULT 0,
    corner_radius INTEGER NOT NULL DEFAULT 0
);
```

### Migration 008 — SVG Elements

```sql
-- 008_create_svg_elements.sql
CREATE TABLE svg_elements (
    id UUID PRIMARY KEY REFERENCES elements(id) ON DELETE CASCADE,
    svg_markup TEXT NOT NULL,
    fill_override VARCHAR(9)
);
```

### Migration 009 — Menu Elements + Style

```sql
-- 009_create_menu_elements.sql
CREATE TABLE menu_elements (
    id UUID PRIMARY KEY REFERENCES elements(id) ON DELETE CASCADE,
    -- Style settings stored directly
    font_scale_min DECIMAL(3,2) NOT NULL DEFAULT 0.6,
    font_scale_max DECIMAL(3,2) NOT NULL DEFAULT 1.5,
    heading_size INTEGER NOT NULL DEFAULT 22,
    item_size INTEGER NOT NULL DEFAULT 16,
    price_size INTEGER NOT NULL DEFAULT 16,
    spacing INTEGER NOT NULL DEFAULT 8,
    show_dots BOOLEAN NOT NULL DEFAULT TRUE,
    currency VARCHAR(10) NOT NULL DEFAULT 'KM'
);
```

### Migration 010 — Menu Categories

```sql
-- 010_create_menu_categories.sql
CREATE TABLE menu_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    menu_element_id UUID NOT NULL REFERENCES menu_elements(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_menu_categories_menu_element ON menu_categories(menu_element_id);
```

### Migration 011 — Menu Items

```sql
-- 011_create_menu_items.sql
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES menu_categories(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price VARCHAR(20) NOT NULL DEFAULT '0.00',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_menu_items_category ON menu_items(category_id);
```

### Migration 012 — Templates

```sql
-- 012_create_templates.sql
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_key VARCHAR(100) NOT NULL UNIQUE,     -- i18n translation key (e.g. 'classicBistro')
    desc_key VARCHAR(100) NOT NULL,             -- i18n translation key for description
    category VARCHAR(20) NOT NULL CHECK (category IN ('restaurant', 'cafe', 'bar')),
    menu_preset_type VARCHAR(20) NOT NULL CHECK (menu_preset_type IN ('restaurant', 'cafe', 'bar')),
    -- Visual preview metadata
    preview_gradient VARCHAR(100),              -- Tailwind gradient classes
    preview_accent VARCHAR(9),                  -- Accent hex color
    -- Page config
    bg_type VARCHAR(20) NOT NULL DEFAULT 'color' CHECK (bg_type IN ('color', 'gradient')),
    bg_color VARCHAR(9),
    bg_gradient_from VARCHAR(9),
    bg_gradient_to VARCHAR(9),
    bg_gradient_angle INTEGER DEFAULT 135,
    -- Title/subtitle config
    title_color VARCHAR(9) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    title_bs VARCHAR(255) NOT NULL,
    subtitle_en VARCHAR(255),
    subtitle_bs VARCHAR(255),
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_templates_category ON templates(category);

-- Seed default templates
INSERT INTO templates (name_key, desc_key, category, menu_preset_type, bg_type, bg_color, title_color, title_en, title_bs, subtitle_en, subtitle_bs, sort_order, preview_gradient, preview_accent) VALUES
('classicBistro', 'classicBistroDesc', 'restaurant', 'restaurant', 'color', '#fef3c7', '#92400e', 'Classic Bistro', 'Klasični Bistro', 'Fine Dining Since 1998', 'Fino jelo od 1998.', 1, 'from-amber-50 to-orange-50', '#92400e'),
('modernGrill', 'modernGrillDesc', 'restaurant', 'restaurant', 'color', '#1f2937', '#f59e0b', 'Modern Grill', 'Moderni Roštilj', 'Grill & Smoked Meats', 'Roštilj & Dimljeno meso', 2, 'from-gray-900 to-gray-800', '#f59e0b'),
('italianTrattoria', 'italianTrattoriaDesc', 'restaurant', 'restaurant', 'gradient', NULL, '#991b1b', 'Italian Trattoria', 'Italijanska Trattoria', 'Authentic Italian Cuisine', 'Autentična italijanska kuhinja', 3, 'from-red-50 to-green-50', '#991b1b'),
('coffeehouse', 'coffeehouseDesc', 'cafe', 'cafe', 'gradient', NULL, '#fef3c7', 'Coffeehouse', 'Kafana', 'Coffee & Pastries', 'Kafa & Peciva', 4, 'from-amber-800 to-yellow-700', '#fef3c7'),
('modernCafe', 'modernCafeDesc', 'cafe', 'cafe', 'color', '#ffffff', '#111827', 'Modern Café', 'Moderni Kafić', 'Specialty Coffee', 'Specijaliteti od kafe', 5, 'from-white to-gray-50', '#111827'),
('cocktailBar', 'cocktailBarDesc', 'bar', 'bar', 'gradient', NULL, '#e9d5ff', 'Cocktail Bar', 'Koktel Bar', 'Handcrafted Cocktails', 'Ručno pravljeni kokteli', 6, 'from-purple-900 to-indigo-900', '#e9d5ff'),
('wineBar', 'wineBarDesc', 'bar', 'bar', 'gradient', NULL, '#ffe4e6', 'Wine Bar', 'Vinski Bar', 'Fine Wine Collection', 'Kolekcija finih vina', 7, 'from-rose-900 to-rose-800', '#ffe4e6');

-- Set gradient values for gradient-type templates
UPDATE templates SET bg_gradient_from = '#fef2f2', bg_gradient_to = '#f0fdf4', bg_gradient_angle = 135 WHERE name_key = 'italianTrattoria';
UPDATE templates SET bg_gradient_from = '#78350f', bg_gradient_to = '#a16207', bg_gradient_angle = 160 WHERE name_key = 'coffeehouse';
UPDATE templates SET bg_gradient_from = '#581c87', bg_gradient_to = '#312e81', bg_gradient_angle = 135 WHERE name_key = 'cocktailBar';
UPDATE templates SET bg_gradient_from = '#881337', bg_gradient_to = '#9f1239', bg_gradient_angle = 150 WHERE name_key = 'wineBar';
```

### Migration 013 — Menu Preset Data (for server-side menu generation)

```sql
-- 013_create_menu_presets.sql
CREATE TABLE menu_presets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    preset_type VARCHAR(20) NOT NULL CHECK (preset_type IN ('restaurant', 'cafe', 'bar')),
    language VARCHAR(5) NOT NULL CHECK (language IN ('en', 'bs')),
    category_name VARCHAR(255) NOT NULL,
    category_sort INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_menu_presets_type_lang ON menu_presets(preset_type, language);

CREATE TABLE menu_preset_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    preset_id UUID NOT NULL REFERENCES menu_presets(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price VARCHAR(20) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_menu_preset_items_preset ON menu_preset_items(preset_id);

-- Seed restaurant presets (English)
WITH cat1 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('restaurant', 'en', 'Main Course', 0) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat1), 'Classic Burger', 'Beef patty with lettuce & tomato', '12.99', 0),
((SELECT id FROM cat1), 'Grilled Chicken', 'Herb-marinated chicken breast', '14.99', 1),
((SELECT id FROM cat1), 'Caesar Salad', 'Romaine, croutons, parmesan', '9.99', 2);

WITH cat2 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('restaurant', 'en', 'Appetizers', 1) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat2), 'Bruschetta', 'Toasted bread with tomato & basil', '7.99', 0),
((SELECT id FROM cat2), 'Soup of the Day', 'Ask your waiter', '5.99', 1);

WITH cat3 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('restaurant', 'en', 'Desserts', 2) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat3), 'Chocolate Cake', 'Rich dark chocolate layer cake', '8.99', 0),
((SELECT id FROM cat3), 'Tiramisu', 'Classic Italian coffee dessert', '7.99', 1);

-- Seed restaurant presets (Bosnian)
WITH cat1 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('restaurant', 'bs', 'Glavno jelo', 0) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat1), 'Klasični burger', 'Goveđa pljeskavica sa salatom i paradajzom', '12.99', 0),
((SELECT id FROM cat1), 'Pileći file na žaru', 'Pileća prsa marinirana začinskim biljem', '14.99', 1),
((SELECT id FROM cat1), 'Cezar salata', 'Zelena salata, krutoni, parmezan', '9.99', 2);

WITH cat2 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('restaurant', 'bs', 'Predjela', 1) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat2), 'Bruschetta', 'Prepečeni kruh sa paradajzom i bosiljkom', '7.99', 0),
((SELECT id FROM cat2), 'Juha dana', 'Pitajte konobara', '5.99', 1);

WITH cat3 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('restaurant', 'bs', 'Deserti', 2) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat3), 'Čokoladna torta', 'Bogata torta od tamne čokolade', '8.99', 0),
((SELECT id FROM cat3), 'Tiramisu', 'Klasični italijanski desert od kafe', '7.99', 1);

-- Seed cafe presets (English)
WITH cat1 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('cafe', 'en', 'Hot Drinks', 0) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat1), 'Espresso', 'Strong Italian coffee', '3.50', 0),
((SELECT id FROM cat1), 'Cappuccino', 'Espresso with steamed milk foam', '4.50', 1),
((SELECT id FROM cat1), 'Latte', 'Espresso with steamed milk', '4.50', 2),
((SELECT id FROM cat1), 'Hot Chocolate', 'Rich Belgian chocolate', '4.00', 3);

WITH cat2 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('cafe', 'en', 'Pastries', 1) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat2), 'Croissant', 'Buttery French pastry', '3.50', 0),
((SELECT id FROM cat2), 'Blueberry Muffin', 'Freshly baked daily', '3.99', 1),
((SELECT id FROM cat2), 'Cheesecake', 'New York style', '5.99', 2);

-- Seed cafe presets (Bosnian)
WITH cat1 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('cafe', 'bs', 'Topli napitci', 0) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat1), 'Espresso', 'Jaka italijanska kafa', '3.50', 0),
((SELECT id FROM cat1), 'Kapučino', 'Espresso sa mliječnom pjenom', '4.50', 1),
((SELECT id FROM cat1), 'Latte', 'Espresso sa toplim mlijekom', '4.50', 2),
((SELECT id FROM cat1), 'Topla čokolada', 'Bogata belgijska čokolada', '4.00', 3);

WITH cat2 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('cafe', 'bs', 'Peciva', 1) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat2), 'Kroasan', 'Maslačasto francusko pecivo', '3.50', 0),
((SELECT id FROM cat2), 'Muffin sa borovnicama', 'Svježe pečeno svaki dan', '3.99', 1),
((SELECT id FROM cat2), 'Cheesecake', 'Njujorški stil', '5.99', 2);

-- Seed bar presets (English)
WITH cat1 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('bar', 'en', 'Cocktails', 0) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat1), 'Mojito', 'Rum, mint, lime, sugar, soda', '9.00', 0),
((SELECT id FROM cat1), 'Old Fashioned', 'Bourbon, bitters, sugar, orange peel', '11.00', 1),
((SELECT id FROM cat1), 'Margarita', 'Tequila, lime juice, triple sec', '10.00', 2);

WITH cat2 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('bar', 'en', 'Beer & Wine', 1) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat2), 'Draft Beer', 'Local craft lager', '5.00', 0),
((SELECT id FROM cat2), 'House Red Wine', 'Merlot, glass', '7.00', 1),
((SELECT id FROM cat2), 'House White Wine', 'Chardonnay, glass', '7.00', 2);

-- Seed bar presets (Bosnian)
WITH cat1 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('bar', 'bs', 'Kokteli', 0) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat1), 'Mojito', 'Rum, nana, limeta, šećer, soda', '9.00', 0),
((SELECT id FROM cat1), 'Old Fashioned', 'Burbon, biteri, šećer, kora narandže', '11.00', 1),
((SELECT id FROM cat1), 'Margarita', 'Tekila, sok od limete, triple sec', '10.00', 2);

WITH cat2 AS (
    INSERT INTO menu_presets (preset_type, language, category_name, category_sort)
    VALUES ('bar', 'bs', 'Pivo i vino', 1) RETURNING id
)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat2), 'Točeno pivo', 'Lokalno zanatsko pivo', '5.00', 0),
((SELECT id FROM cat2), 'Kućno crno vino', 'Merlot, čaša', '7.00', 1),
((SELECT id FROM cat2), 'Kućno bijelo vino', 'Chardonnay, čaša', '7.00', 2);
```

### Migration 014 — Translations

```sql
-- 014_create_translations.sql
CREATE TABLE translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) NOT NULL,
    language VARCHAR(5) NOT NULL CHECK (language IN ('en', 'bs')),
    value TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(key, language)
);

CREATE INDEX idx_translations_key ON translations(key);
CREATE INDEX idx_translations_lang ON translations(language);
```

### Migration 015 — Updated At Trigger

```sql
-- 015_create_updated_at_trigger.sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_projects_updated_at
    BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_pages_updated_at
    BEFORE UPDATE ON pages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_elements_updated_at
    BEFORE UPDATE ON elements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Migration Summary

| #   | Table               | Purpose                                     |
|-----|---------------------|---------------------------------------------|
| 001 | `users`             | User accounts with email/password & language pref |
| 002 | `projects`          | Menu projects owned by a user               |
| 003 | `pages`             | Pages within a project, with background config |
| 004 | `elements`          | Base element table (position, size, type)   |
| 005 | `text_elements`     | Text-specific properties                    |
| 006 | `image_elements`    | Image source and fit                        |
| 007 | `shape_elements`    | Shape type, fill, stroke, radius            |
| 008 | `svg_elements`      | SVG markup and fill override                |
| 009 | `menu_elements`     | Menu style settings                         |
| 010 | `menu_categories`   | Categories within a menu element            |
| 011 | `menu_items`        | Items within a category (name, desc, price) |
| 012 | `templates`         | Pre-made template definitions + seed data   |
| 013 | `menu_presets` + `menu_preset_items` | Default menu content per type/language |
| 014 | `translations`      | i18n key-value pairs                        |
| 015 | triggers            | Auto-update `updated_at` on mutations       |

### Entity Relationship Diagram

```
users (1) ──── (N) projects
projects (1) ──── (N) pages
pages (1) ──── (N) elements
elements (1) ──── (0..1) text_elements
elements (1) ──── (0..1) image_elements
elements (1) ──── (0..1) shape_elements
elements (1) ──── (0..1) svg_elements
elements (1) ──── (0..1) menu_elements
menu_elements (1) ──── (N) menu_categories
menu_categories (1) ──── (N) menu_items
templates (standalone, seeded)
menu_presets (1) ──── (N) menu_preset_items
translations (standalone, key+language unique)
```
