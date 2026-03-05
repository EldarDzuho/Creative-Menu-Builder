-- ============================================================
-- Creative Menu Builder — Full SQL Migration
-- Copy-paste this entire file and run it against your database.
-- PostgreSQL 14+ required (gen_random_uuid, TIMESTAMPTZ, etc.)
-- ============================================================

BEGIN;

-- ────────────────────────────────────────────────────────────
-- 1. USERS
-- ────────────────────────────────────────────────────────────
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

-- ────────────────────────────────────────────────────────────
-- 2. PROJECTS
-- ────────────────────────────────────────────────────────────
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL DEFAULT 'Untitled Project',
    active_page_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_user_id ON projects(user_id);

-- ────────────────────────────────────────────────────────────
-- 3. PAGES
-- ────────────────────────────────────────────────────────────
CREATE TABLE pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL DEFAULT 'Page 1',
    width INTEGER NOT NULL DEFAULT 794,
    height INTEGER NOT NULL DEFAULT 1123,
    sort_order INTEGER NOT NULL DEFAULT 0,
    background_type VARCHAR(20) NOT NULL DEFAULT 'color' CHECK (background_type IN ('color', 'gradient', 'image')),
    bg_color VARCHAR(9) DEFAULT '#ffffff',
    bg_gradient_from VARCHAR(9),
    bg_gradient_to VARCHAR(9),
    bg_gradient_angle INTEGER DEFAULT 135,
    bg_image_src TEXT,
    bg_image_fit VARCHAR(10) DEFAULT 'cover' CHECK (bg_image_fit IN ('cover', 'contain', 'fill')),
    bg_image_opacity DECIMAL(3,2) DEFAULT 1.0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pages_project_id ON pages(project_id);

ALTER TABLE projects
    ADD CONSTRAINT fk_projects_active_page
    FOREIGN KEY (active_page_id) REFERENCES pages(id) ON DELETE SET NULL;

-- ────────────────────────────────────────────────────────────
-- 4. ELEMENTS (base table)
-- ────────────────────────────────────────────────────────────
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

-- ────────────────────────────────────────────────────────────
-- 5. TEXT ELEMENTS
-- ────────────────────────────────────────────────────────────
CREATE TABLE text_elements (
    id UUID PRIMARY KEY REFERENCES elements(id) ON DELETE CASCADE,
    content TEXT NOT NULL DEFAULT 'Double-click to edit',
    font_size INTEGER NOT NULL DEFAULT 24,
    font_weight INTEGER NOT NULL DEFAULT 400,
    color VARCHAR(9) NOT NULL DEFAULT '#000000',
    text_align VARCHAR(10) NOT NULL DEFAULT 'left' CHECK (text_align IN ('left', 'center', 'right')),
    line_height DECIMAL(3,1) NOT NULL DEFAULT 1.4
);

-- ────────────────────────────────────────────────────────────
-- 6. IMAGE ELEMENTS
-- ────────────────────────────────────────────────────────────
CREATE TABLE image_elements (
    id UUID PRIMARY KEY REFERENCES elements(id) ON DELETE CASCADE,
    src TEXT NOT NULL,
    object_fit VARCHAR(10) NOT NULL DEFAULT 'cover' CHECK (object_fit IN ('cover', 'contain'))
);

-- ────────────────────────────────────────────────────────────
-- 7. SHAPE ELEMENTS
-- ────────────────────────────────────────────────────────────
CREATE TABLE shape_elements (
    id UUID PRIMARY KEY REFERENCES elements(id) ON DELETE CASCADE,
    shape_type VARCHAR(10) NOT NULL CHECK (shape_type IN ('rect', 'circle', 'line')),
    fill VARCHAR(30) NOT NULL DEFAULT '#4f46e5',
    stroke VARCHAR(9) NOT NULL DEFAULT '#4f46e5',
    stroke_width INTEGER NOT NULL DEFAULT 0,
    corner_radius INTEGER NOT NULL DEFAULT 0
);

-- ────────────────────────────────────────────────────────────
-- 8. SVG ELEMENTS
-- ────────────────────────────────────────────────────────────
CREATE TABLE svg_elements (
    id UUID PRIMARY KEY REFERENCES elements(id) ON DELETE CASCADE,
    svg_markup TEXT NOT NULL,
    fill_override VARCHAR(9)
);

-- ────────────────────────────────────────────────────────────
-- 9. MENU ELEMENTS (style settings)
-- ────────────────────────────────────────────────────────────
CREATE TABLE menu_elements (
    id UUID PRIMARY KEY REFERENCES elements(id) ON DELETE CASCADE,
    font_scale_min DECIMAL(3,2) NOT NULL DEFAULT 0.6,
    font_scale_max DECIMAL(3,2) NOT NULL DEFAULT 1.5,
    heading_size INTEGER NOT NULL DEFAULT 22,
    item_size INTEGER NOT NULL DEFAULT 16,
    price_size INTEGER NOT NULL DEFAULT 16,
    spacing INTEGER NOT NULL DEFAULT 8,
    show_dots BOOLEAN NOT NULL DEFAULT TRUE,
    currency VARCHAR(10) NOT NULL DEFAULT 'KM'
);

-- ────────────────────────────────────────────────────────────
-- 10. MENU CATEGORIES
-- ────────────────────────────────────────────────────────────
CREATE TABLE menu_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    menu_element_id UUID NOT NULL REFERENCES menu_elements(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_menu_categories_menu_element ON menu_categories(menu_element_id);

-- ────────────────────────────────────────────────────────────
-- 11. MENU ITEMS
-- ────────────────────────────────────────────────────────────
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

-- ────────────────────────────────────────────────────────────
-- 12. TEMPLATES
-- ────────────────────────────────────────────────────────────
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_key VARCHAR(100) NOT NULL UNIQUE,
    desc_key VARCHAR(100) NOT NULL,
    category VARCHAR(20) NOT NULL CHECK (category IN ('restaurant', 'cafe', 'bar')),
    menu_preset_type VARCHAR(20) NOT NULL CHECK (menu_preset_type IN ('restaurant', 'cafe', 'bar')),
    preview_gradient VARCHAR(100),
    preview_accent VARCHAR(9),
    bg_type VARCHAR(20) NOT NULL DEFAULT 'color' CHECK (bg_type IN ('color', 'gradient')),
    bg_color VARCHAR(9),
    bg_gradient_from VARCHAR(9),
    bg_gradient_to VARCHAR(9),
    bg_gradient_angle INTEGER DEFAULT 135,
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

INSERT INTO templates (name_key, desc_key, category, menu_preset_type, bg_type, bg_color, bg_gradient_from, bg_gradient_to, bg_gradient_angle, title_color, title_en, title_bs, subtitle_en, subtitle_bs, sort_order, preview_gradient, preview_accent) VALUES
('classicBistro',      'classicBistroDesc',      'restaurant', 'restaurant', 'color',    '#fef3c7', NULL,      NULL,      135, '#92400e', 'Classic Bistro',       'Klasični Bistro',        'Fine Dining Since 1998',      'Fino jelo od 1998.',               1, 'from-amber-50 to-orange-50',     '#92400e'),
('modernGrill',        'modernGrillDesc',        'restaurant', 'restaurant', 'color',    '#1f2937', NULL,      NULL,      135, '#f59e0b', 'Modern Grill',         'Moderni Roštilj',        'Grill & Smoked Meats',        'Roštilj & Dimljeno meso',          2, 'from-gray-900 to-gray-800',      '#f59e0b'),
('italianTrattoria',   'italianTrattoriaDesc',   'restaurant', 'restaurant', 'gradient', NULL,      '#fef2f2', '#f0fdf4', 135, '#991b1b', 'Italian Trattoria',    'Italijanska Trattoria',   'Authentic Italian Cuisine',   'Autentična italijanska kuhinja',   3, 'from-red-50 to-green-50',        '#991b1b'),
('coffeehouse',        'coffeehouseDesc',        'cafe',       'cafe',       'gradient', NULL,      '#78350f', '#a16207', 160, '#fef3c7', 'Coffeehouse',          'Kafana',                  'Coffee & Pastries',           'Kafa & Peciva',                    4, 'from-amber-800 to-yellow-700',   '#fef3c7'),
('modernCafe',         'modernCafeDesc',         'cafe',       'cafe',       'color',    '#ffffff', NULL,      NULL,      135, '#111827', 'Modern Café',          'Moderni Kafić',           'Specialty Coffee',            'Specijaliteti od kafe',            5, 'from-white to-gray-50',          '#111827'),
('cocktailBar',        'cocktailBarDesc',        'bar',        'bar',        'gradient', NULL,      '#581c87', '#312e81', 135, '#e9d5ff', 'Cocktail Bar',         'Koktel Bar',              'Handcrafted Cocktails',       'Ručno pravljeni kokteli',          6, 'from-purple-900 to-indigo-900',  '#e9d5ff'),
('wineBar',            'wineBarDesc',            'bar',        'bar',        'gradient', NULL,      '#881337', '#9f1239', 150, '#ffe4e6', 'Wine Bar',             'Vinski Bar',              'Fine Wine Collection',        'Kolekcija finih vina',             7, 'from-rose-900 to-rose-800',      '#ffe4e6');

-- ────────────────────────────────────────────────────────────
-- 13. MENU PRESETS + PRESET ITEMS
-- ────────────────────────────────────────────────────────────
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

-- Restaurant — English
WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('restaurant', 'en', 'Main Course', 0) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Classic Burger',   'Beef patty with lettuce & tomato',  '12.99', 0),
((SELECT id FROM cat), 'Grilled Chicken',  'Herb-marinated chicken breast',     '14.99', 1),
((SELECT id FROM cat), 'Caesar Salad',     'Romaine, croutons, parmesan',       '9.99',  2);

WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('restaurant', 'en', 'Appetizers', 1) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Bruschetta',       'Toasted bread with tomato & basil', '7.99',  0),
((SELECT id FROM cat), 'Soup of the Day',  'Ask your waiter',                   '5.99',  1);

WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('restaurant', 'en', 'Desserts', 2) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Chocolate Cake',   'Rich dark chocolate layer cake',    '8.99',  0),
((SELECT id FROM cat), 'Tiramisu',         'Classic Italian coffee dessert',    '7.99',  1);

-- Restaurant — Bosnian
WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('restaurant', 'bs', 'Glavno jelo', 0) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Klasični burger',      'Goveđa pljeskavica sa salatom i paradajzom', '12.99', 0),
((SELECT id FROM cat), 'Pileći file na žaru',  'Pileća prsa marinirana začinskim biljem',    '14.99', 1),
((SELECT id FROM cat), 'Cezar salata',         'Zelena salata, krutoni, parmezan',           '9.99',  2);

WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('restaurant', 'bs', 'Predjela', 1) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Bruschetta',  'Prepečeni kruh sa paradajzom i bosiljkom', '7.99', 0),
((SELECT id FROM cat), 'Juha dana',   'Pitajte konobara',                        '5.99', 1);

WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('restaurant', 'bs', 'Deserti', 2) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Čokoladna torta', 'Bogata torta od tamne čokolade',        '8.99', 0),
((SELECT id FROM cat), 'Tiramisu',        'Klasični italijanski desert od kafe',    '7.99', 1);

-- Cafe — English
WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('cafe', 'en', 'Hot Drinks', 0) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Espresso',       'Strong Italian coffee',            '3.50', 0),
((SELECT id FROM cat), 'Cappuccino',     'Espresso with steamed milk foam',  '4.50', 1),
((SELECT id FROM cat), 'Latte',          'Espresso with steamed milk',       '4.50', 2),
((SELECT id FROM cat), 'Hot Chocolate',  'Rich Belgian chocolate',           '4.00', 3);

WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('cafe', 'en', 'Pastries', 1) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Croissant',        'Buttery French pastry',   '3.50', 0),
((SELECT id FROM cat), 'Blueberry Muffin', 'Freshly baked daily',     '3.99', 1),
((SELECT id FROM cat), 'Cheesecake',       'New York style',          '5.99', 2);

-- Cafe — Bosnian
WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('cafe', 'bs', 'Topli napitci', 0) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Espresso',         'Jaka italijanska kafa',         '3.50', 0),
((SELECT id FROM cat), 'Kapučino',         'Espresso sa mliječnom pjenom',  '4.50', 1),
((SELECT id FROM cat), 'Latte',            'Espresso sa toplim mlijekom',   '4.50', 2),
((SELECT id FROM cat), 'Topla čokolada',   'Bogata belgijska čokolada',     '4.00', 3);

WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('cafe', 'bs', 'Peciva', 1) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Kroasan',                'Maslačasto francusko pecivo',   '3.50', 0),
((SELECT id FROM cat), 'Muffin sa borovnicama',  'Svježe pečeno svaki dan',       '3.99', 1),
((SELECT id FROM cat), 'Cheesecake',             'Njujorški stil',                '5.99', 2);

-- Bar — English
WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('bar', 'en', 'Cocktails', 0) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Mojito',         'Rum, mint, lime, sugar, soda',           '9.00',  0),
((SELECT id FROM cat), 'Old Fashioned',  'Bourbon, bitters, sugar, orange peel',   '11.00', 1),
((SELECT id FROM cat), 'Margarita',      'Tequila, lime juice, triple sec',        '10.00', 2);

WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('bar', 'en', 'Beer & Wine', 1) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Draft Beer',        'Local craft lager',    '5.00', 0),
((SELECT id FROM cat), 'House Red Wine',    'Merlot, glass',        '7.00', 1),
((SELECT id FROM cat), 'House White Wine',  'Chardonnay, glass',    '7.00', 2);

-- Bar — Bosnian
WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('bar', 'bs', 'Kokteli', 0) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Mojito',         'Rum, nana, limeta, šećer, soda',       '9.00',  0),
((SELECT id FROM cat), 'Old Fashioned',  'Burbon, biteri, šećer, kora narandže', '11.00', 1),
((SELECT id FROM cat), 'Margarita',      'Tekila, sok od limete, triple sec',    '10.00', 2);

WITH cat AS (INSERT INTO menu_presets (preset_type, language, category_name, category_sort) VALUES ('bar', 'bs', 'Pivo i vino', 1) RETURNING id)
INSERT INTO menu_preset_items (preset_id, name, description, price, sort_order) VALUES
((SELECT id FROM cat), 'Točeno pivo',         'Lokalno zanatsko pivo',  '5.00', 0),
((SELECT id FROM cat), 'Kućno crno vino',     'Merlot, čaša',           '7.00', 1),
((SELECT id FROM cat), 'Kućno bijelo vino',   'Chardonnay, čaša',       '7.00', 2);

-- ────────────────────────────────────────────────────────────
-- 14. TRANSLATIONS
-- ────────────────────────────────────────────────────────────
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

-- ────────────────────────────────────────────────────────────
-- 15. AUTO-UPDATE updated_at TRIGGER
-- ────────────────────────────────────────────────────────────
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

-- ────────────────────────────────────────────────────────────
-- 16. BUSINESSES
-- ────────────────────────────────────────────────────────────
CREATE TABLE businesses (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR(255) NOT NULL,
    description   TEXT DEFAULT '',
    contact_email VARCHAR(255) DEFAULT '',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trigger_businesses_updated_at
    BEFORE UPDATE ON businesses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ────────────────────────────────────────────────────────────
-- 17. BUSINESS LOCATIONS
-- ────────────────────────────────────────────────────────────
CREATE TABLE business_locations (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name        VARCHAR(255) NOT NULL,
    address     VARCHAR(500) DEFAULT '',
    city        VARCHAR(255) DEFAULT '',
    phone       VARCHAR(50)  DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_business_locations_business ON business_locations(business_id);

CREATE TRIGGER trigger_business_locations_updated_at
    BEFORE UPDATE ON business_locations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ────────────────────────────────────────────────────────────
-- 18. ADD ROLE & ASSIGNMENT COLUMNS TO USERS
-- ────────────────────────────────────────────────────────────
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'worker';
ALTER TABLE users ADD COLUMN IF NOT EXISTS business_id UUID REFERENCES businesses(id) ON DELETE SET NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS location_id UUID REFERENCES business_locations(id) ON DELETE SET NULL;

ALTER TABLE users DROP CONSTRAINT IF EXISTS chk_user_role;
ALTER TABLE users ADD CONSTRAINT chk_user_role
    CHECK (role IN ('administrator', 'manager', 'worker'));

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_business ON users(business_id);
CREATE INDEX IF NOT EXISTS idx_users_location ON users(location_id);

-- ────────────────────────────────────────────────────────────
-- 19. MENU ASSIGNMENTS (link menus to locations)
-- ────────────────────────────────────────────────────────────
CREATE TABLE menu_assignments (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    location_id UUID NOT NULL REFERENCES business_locations(id) ON DELETE CASCADE,
    menu_name   VARCHAR(255) NOT NULL,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_menu_assignments_location ON menu_assignments(location_id);

CREATE TRIGGER trigger_menu_assignments_updated_at
    BEFORE UPDATE ON menu_assignments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMIT;