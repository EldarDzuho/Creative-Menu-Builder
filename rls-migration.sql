-- ============================================================
-- ROW LEVEL SECURITY MIGRATION
-- Enables RLS on all public tables and adds baseline policies.
-- Also fixes the mutable search_path on update_updated_at_column.
--
-- Performance: all auth.uid() calls wrapped in (select auth.uid())
-- so PostgreSQL evaluates once per query, not per row.
--
-- Overlap: admin check merged into each policy via OR to avoid
-- "multiple permissive policies" warnings.
-- ============================================================

BEGIN;

-- ────────────────────────────────────────────────────────────
-- 1. FIX FUNCTION SEARCH_PATH
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- ────────────────────────────────────────────────────────────
-- 2. ENABLE RLS ON ALL TABLES
-- ────────────────────────────────────────────────────────────
ALTER TABLE public.users              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.elements           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.text_elements      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.image_elements     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shape_elements     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.svg_elements       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_elements      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_presets       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_preset_items  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translations       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_assignments   ENABLE ROW LEVEL SECURITY;

-- ────────────────────────────────────────────────────────────
-- 3. POLICIES — USERS
--    Single SELECT policy: own row OR same-business manager OR admin
--    Single ALL policy for writes: admin only
-- ────────────────────────────────────────────────────────────
CREATE POLICY users_select ON public.users
    FOR SELECT TO authenticated
    USING (
        id = (select auth.uid())
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid())
              AND u.role = 'manager'
              AND u.business_id = users.business_id
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

CREATE POLICY users_insert ON public.users
    FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY users_update ON public.users
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY users_delete ON public.users
    FOR DELETE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

-- ────────────────────────────────────────────────────────────
-- 4. POLICIES — BUSINESSES
--    SELECT: own business (manager/worker) OR admin
--    Write: admin only
-- ────────────────────────────────────────────────────────────
CREATE POLICY businesses_select ON public.businesses
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid())
              AND u.business_id = businesses.id
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

CREATE POLICY businesses_insert ON public.businesses
    FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY businesses_update ON public.businesses
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY businesses_delete ON public.businesses
    FOR DELETE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

-- ────────────────────────────────────────────────────────────
-- 5. POLICIES — BUSINESS LOCATIONS
--    SELECT: manager sees all in business, worker sees own location, admin all
--    Write: admin only
-- ────────────────────────────────────────────────────────────
CREATE POLICY locations_select ON public.business_locations
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid())
              AND u.role = 'manager'
              AND u.business_id = business_locations.business_id
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid())
              AND u.role = 'worker'
              AND u.location_id = business_locations.id
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

CREATE POLICY locations_insert ON public.business_locations
    FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY locations_update ON public.business_locations
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY locations_delete ON public.business_locations
    FOR DELETE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

-- ────────────────────────────────────────────────────────────
-- 6. POLICIES — MENU ASSIGNMENTS
--    SELECT: manager (via business→locations), worker (own location), admin
--    Write: admin only
-- ────────────────────────────────────────────────────────────
CREATE POLICY menu_assignments_select ON public.menu_assignments
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users u
            JOIN public.business_locations bl ON bl.business_id = u.business_id
            WHERE u.id = (select auth.uid())
              AND u.role = 'manager'
              AND bl.id = menu_assignments.location_id
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid())
              AND u.role = 'worker'
              AND u.location_id = menu_assignments.location_id
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

CREATE POLICY menu_assignments_insert ON public.menu_assignments
    FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY menu_assignments_update ON public.menu_assignments
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY menu_assignments_delete ON public.menu_assignments
    FOR DELETE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

-- ────────────────────────────────────────────────────────────
-- 7. POLICIES — PROJECTS
--    Single policy: owner OR admin
-- ────────────────────────────────────────────────────────────
CREATE POLICY projects_access ON public.projects
    FOR ALL TO authenticated
    USING (
        user_id = (select auth.uid())
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

-- ────────────────────────────────────────────────────────────
-- 8. POLICIES — PAGES
--    Single policy: via project owner OR admin
-- ────────────────────────────────────────────────────────────
CREATE POLICY pages_access ON public.pages
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects p
            WHERE p.id = pages.project_id AND p.user_id = (select auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

-- ────────────────────────────────────────────────────────────
-- 9. POLICIES — ELEMENTS
--    Single policy: via project chain OR admin
-- ────────────────────────────────────────────────────────────
CREATE POLICY elements_access ON public.elements
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.pages pg
            JOIN public.projects p ON p.id = pg.project_id
            WHERE pg.id = elements.page_id AND p.user_id = (select auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

-- ────────────────────────────────────────────────────────────
-- 10. POLICIES — ELEMENT TYPE TABLES
--     Single policy each: via project chain OR admin
-- ────────────────────────────────────────────────────────────
CREATE POLICY text_elements_access ON public.text_elements
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.elements e
            JOIN public.pages pg ON pg.id = e.page_id
            JOIN public.projects p ON p.id = pg.project_id
            WHERE e.id = text_elements.id AND p.user_id = (select auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

CREATE POLICY image_elements_access ON public.image_elements
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.elements e
            JOIN public.pages pg ON pg.id = e.page_id
            JOIN public.projects p ON p.id = pg.project_id
            WHERE e.id = image_elements.id AND p.user_id = (select auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

CREATE POLICY shape_elements_access ON public.shape_elements
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.elements e
            JOIN public.pages pg ON pg.id = e.page_id
            JOIN public.projects p ON p.id = pg.project_id
            WHERE e.id = shape_elements.id AND p.user_id = (select auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

CREATE POLICY svg_elements_access ON public.svg_elements
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.elements e
            JOIN public.pages pg ON pg.id = e.page_id
            JOIN public.projects p ON p.id = pg.project_id
            WHERE e.id = svg_elements.id AND p.user_id = (select auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

CREATE POLICY menu_elements_access ON public.menu_elements
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.elements e
            JOIN public.pages pg ON pg.id = e.page_id
            JOIN public.projects p ON p.id = pg.project_id
            WHERE e.id = menu_elements.id AND p.user_id = (select auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

-- ────────────────────────────────────────────────────────────
-- 11. POLICIES — MENU CATEGORIES & ITEMS
--     Single policy each: via project chain OR admin
-- ────────────────────────────────────────────────────────────
CREATE POLICY menu_categories_access ON public.menu_categories
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.elements e
            JOIN public.pages pg ON pg.id = e.page_id
            JOIN public.projects p ON p.id = pg.project_id
            WHERE e.id = menu_categories.menu_element_id AND p.user_id = (select auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

CREATE POLICY menu_items_access ON public.menu_items
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.menu_categories mc
            JOIN public.elements e ON e.id = mc.menu_element_id
            JOIN public.pages pg ON pg.id = e.page_id
            JOIN public.projects p ON p.id = pg.project_id
            WHERE mc.id = menu_items.category_id AND p.user_id = (select auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = (select auth.uid()) AND u.role = 'administrator'
        )
    );

-- ────────────────────────────────────────────────────────────
-- 12. POLICIES — TEMPLATES, PRESETS, TRANSLATIONS
--     Shared reference data: SELECT for all authenticated,
--     INSERT/UPDATE/DELETE for admin only.
--     Using restrictive admin policy for writes avoids overlap.
-- ────────────────────────────────────────────────────────────
CREATE POLICY templates_select ON public.templates
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY templates_write ON public.templates
    FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY templates_update ON public.templates
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY templates_delete ON public.templates
    FOR DELETE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY presets_select ON public.menu_presets
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY presets_write ON public.menu_presets
    FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY presets_update ON public.menu_presets
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY presets_delete ON public.menu_presets
    FOR DELETE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY preset_items_select ON public.menu_preset_items
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY preset_items_write ON public.menu_preset_items
    FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY preset_items_update ON public.menu_preset_items
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY preset_items_delete ON public.menu_preset_items
    FOR DELETE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY translations_select ON public.translations
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY translations_write ON public.translations
    FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY translations_update ON public.translations
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

CREATE POLICY translations_delete ON public.translations
    FOR DELETE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator'));

COMMIT;
