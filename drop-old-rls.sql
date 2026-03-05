-- ============================================================
-- DROP OLD RLS POLICIES
-- Run this before rls-migration.sql if old policies exist.
-- ============================================================

BEGIN;

-- Users
DROP POLICY IF EXISTS admin_users_all ON public.users;
DROP POLICY IF EXISTS users_self_read ON public.users;
DROP POLICY IF EXISTS managers_users_read ON public.users;
DROP POLICY IF EXISTS users_select ON public.users;
DROP POLICY IF EXISTS users_write ON public.users;
DROP POLICY IF EXISTS users_insert ON public.users;
DROP POLICY IF EXISTS users_update ON public.users;
DROP POLICY IF EXISTS users_delete ON public.users;

-- Businesses
DROP POLICY IF EXISTS admin_businesses_all ON public.businesses;
DROP POLICY IF EXISTS managers_businesses_read ON public.businesses;
DROP POLICY IF EXISTS workers_businesses_read ON public.businesses;
DROP POLICY IF EXISTS businesses_select ON public.businesses;
DROP POLICY IF EXISTS businesses_write ON public.businesses;
DROP POLICY IF EXISTS businesses_insert ON public.businesses;
DROP POLICY IF EXISTS businesses_update ON public.businesses;
DROP POLICY IF EXISTS businesses_delete ON public.businesses;

-- Business Locations
DROP POLICY IF EXISTS admin_locations_all ON public.business_locations;
DROP POLICY IF EXISTS managers_locations_read ON public.business_locations;
DROP POLICY IF EXISTS workers_locations_read ON public.business_locations;
DROP POLICY IF EXISTS locations_select ON public.business_locations;
DROP POLICY IF EXISTS locations_write ON public.business_locations;
DROP POLICY IF EXISTS locations_insert ON public.business_locations;
DROP POLICY IF EXISTS locations_update ON public.business_locations;
DROP POLICY IF EXISTS locations_delete ON public.business_locations;

-- Menu Assignments
DROP POLICY IF EXISTS admin_menu_assignments_all ON public.menu_assignments;
DROP POLICY IF EXISTS managers_menu_assignments_read ON public.menu_assignments;
DROP POLICY IF EXISTS workers_menu_assignments_read ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_select ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_write ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_insert ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_update ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_delete ON public.menu_assignments;

-- Projects
DROP POLICY IF EXISTS projects_owner ON public.projects;
DROP POLICY IF EXISTS admin_projects_all ON public.projects;
DROP POLICY IF EXISTS projects_access ON public.projects;

-- Pages
DROP POLICY IF EXISTS pages_via_project ON public.pages;
DROP POLICY IF EXISTS admin_pages_all ON public.pages;
DROP POLICY IF EXISTS pages_access ON public.pages;

-- Elements
DROP POLICY IF EXISTS elements_via_project ON public.elements;
DROP POLICY IF EXISTS admin_elements_all ON public.elements;
DROP POLICY IF EXISTS elements_access ON public.elements;

-- Element type tables
DROP POLICY IF EXISTS text_elements_via_project ON public.text_elements;
DROP POLICY IF EXISTS admin_text_elements ON public.text_elements;
DROP POLICY IF EXISTS text_elements_access ON public.text_elements;
DROP POLICY IF EXISTS image_elements_via_project ON public.image_elements;
DROP POLICY IF EXISTS admin_image_elements ON public.image_elements;
DROP POLICY IF EXISTS image_elements_access ON public.image_elements;
DROP POLICY IF EXISTS shape_elements_via_project ON public.shape_elements;
DROP POLICY IF EXISTS admin_shape_elements ON public.shape_elements;
DROP POLICY IF EXISTS shape_elements_access ON public.shape_elements;
DROP POLICY IF EXISTS svg_elements_via_project ON public.svg_elements;
DROP POLICY IF EXISTS admin_svg_elements ON public.svg_elements;
DROP POLICY IF EXISTS svg_elements_access ON public.svg_elements;
DROP POLICY IF EXISTS menu_elements_via_project ON public.menu_elements;
DROP POLICY IF EXISTS admin_menu_elements ON public.menu_elements;
DROP POLICY IF EXISTS menu_elements_access ON public.menu_elements;

-- Menu categories & items
DROP POLICY IF EXISTS menu_categories_via_project ON public.menu_categories;
DROP POLICY IF EXISTS admin_menu_categories ON public.menu_categories;
DROP POLICY IF EXISTS menu_categories_access ON public.menu_categories;
DROP POLICY IF EXISTS menu_items_via_category ON public.menu_items;
DROP POLICY IF EXISTS admin_menu_items ON public.menu_items;
DROP POLICY IF EXISTS menu_items_access ON public.menu_items;

-- Templates, presets, translations
DROP POLICY IF EXISTS templates_read ON public.templates;
DROP POLICY IF EXISTS admin_templates_all ON public.templates;
DROP POLICY IF EXISTS templates_select ON public.templates;
DROP POLICY IF EXISTS templates_write ON public.templates;
DROP POLICY IF EXISTS templates_update ON public.templates;
DROP POLICY IF EXISTS templates_delete ON public.templates;
DROP POLICY IF EXISTS presets_read ON public.menu_presets;
DROP POLICY IF EXISTS admin_presets_all ON public.menu_presets;
DROP POLICY IF EXISTS presets_select ON public.menu_presets;
DROP POLICY IF EXISTS presets_write ON public.menu_presets;
DROP POLICY IF EXISTS presets_update ON public.menu_presets;
DROP POLICY IF EXISTS presets_delete ON public.menu_presets;
DROP POLICY IF EXISTS preset_items_read ON public.menu_preset_items;
DROP POLICY IF EXISTS admin_preset_items_all ON public.menu_preset_items;
DROP POLICY IF EXISTS preset_items_select ON public.menu_preset_items;
DROP POLICY IF EXISTS preset_items_write ON public.menu_preset_items;
DROP POLICY IF EXISTS preset_items_update ON public.menu_preset_items;
DROP POLICY IF EXISTS preset_items_delete ON public.menu_preset_items;
DROP POLICY IF EXISTS translations_read ON public.translations;
DROP POLICY IF EXISTS admin_translations_all ON public.translations;
DROP POLICY IF EXISTS translations_select ON public.translations;
DROP POLICY IF EXISTS translations_write ON public.translations;
DROP POLICY IF EXISTS translations_update ON public.translations;
DROP POLICY IF EXISTS translations_delete ON public.translations;

COMMIT;
