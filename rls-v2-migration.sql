-- ============================================================
-- RLS V2 MIGRATION — Role-based access control
--
-- Fixes:
--   1. Managers can add/edit workers in their own business
--   2. Managers can create/edit menu projects & assignments
--   3. Workers can view menus assigned to their location
--   4. Public (anon) can view published menus via slug
--
-- Schema:
--   - Adds slug + project_id to menu_assignments
--
-- Helper functions (SECURITY DEFINER):
--   - can_write_project, can_read_project, is_published
--   - project_for_page, project_for_element,
--     project_for_category, project_for_item
--
-- Run AFTER rls-migration.sql (drops & replaces affected policies).
-- ============================================================

BEGIN;

-- ════════════════════════════════════════════════════════════
-- 1. SCHEMA CHANGES
-- ════════════════════════════════════════════════════════════
ALTER TABLE menu_assignments
    ADD COLUMN IF NOT EXISTS slug       VARCHAR(255) UNIQUE,
    ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_menu_assignments_slug    ON menu_assignments(slug);
CREATE INDEX IF NOT EXISTS idx_menu_assignments_project ON menu_assignments(project_id);


-- ════════════════════════════════════════════════════════════
-- 2. HELPER FUNCTIONS  (SECURITY DEFINER — bypass RLS inside)
-- ════════════════════════════════════════════════════════════

-- 2a. Resolve project_id from parent chains
CREATE OR REPLACE FUNCTION public.project_for_page(p_page_id UUID)
RETURNS UUID LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
    SELECT project_id FROM pages WHERE id = p_page_id;
$$;

CREATE OR REPLACE FUNCTION public.project_for_element(p_element_id UUID)
RETURNS UUID LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
    SELECT pg.project_id
      FROM pages pg
      JOIN elements e ON e.page_id = pg.id
     WHERE e.id = p_element_id;
$$;

CREATE OR REPLACE FUNCTION public.project_for_category(p_category_id UUID)
RETURNS UUID LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
    SELECT pg.project_id
      FROM pages pg
      JOIN elements e  ON e.page_id = pg.id
      JOIN menu_categories mc ON mc.menu_element_id = e.id
     WHERE mc.id = p_category_id;
$$;

CREATE OR REPLACE FUNCTION public.project_for_item(p_item_id UUID)
RETURNS UUID LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
    SELECT pg.project_id
      FROM pages pg
      JOIN elements e  ON e.page_id = pg.id
      JOIN menu_categories mc ON mc.menu_element_id = e.id
      JOIN menu_items mi ON mi.category_id = mc.id
     WHERE mi.id = p_item_id;
$$;

-- 2b. Access-check functions
--     can_write_project: owner, administrator, or manager (via assignment)
CREATE OR REPLACE FUNCTION public.can_write_project(p_project_id UUID)
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
    SELECT
        EXISTS (SELECT 1 FROM projects WHERE id = p_project_id AND user_id = (select auth.uid()))
     OR EXISTS (SELECT 1 FROM users   WHERE id = (select auth.uid()) AND role = 'administrator')
     OR EXISTS (
            SELECT 1
              FROM menu_assignments ma
              JOIN business_locations bl ON bl.id = ma.location_id
              JOIN users u ON u.business_id = bl.business_id
             WHERE ma.project_id = p_project_id
               AND u.id   = (select auth.uid())
               AND u.role = 'manager'
        );
$$;

--     can_read_project: write access + worker at assigned location
CREATE OR REPLACE FUNCTION public.can_read_project(p_project_id UUID)
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
    SELECT
        public.can_write_project(p_project_id)
     OR EXISTS (
            SELECT 1
              FROM menu_assignments ma
              JOIN users u ON u.location_id = ma.location_id
             WHERE ma.project_id = p_project_id
               AND u.id   = (select auth.uid())
               AND u.role = 'worker'
        );
$$;

--     is_published: project has an active menu_assignment
CREATE OR REPLACE FUNCTION public.is_published(p_project_id UUID)
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
    SELECT EXISTS (
        SELECT 1 FROM menu_assignments
         WHERE project_id = p_project_id AND is_active = true
    );
$$;

-- 2c. Restrict execute permissions
REVOKE EXECUTE ON FUNCTION public.can_write_project   FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.can_read_project    FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_published        FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.project_for_page    FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.project_for_element FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.project_for_category FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.project_for_item    FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.can_write_project    TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_read_project     TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_published         TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.project_for_page     TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.project_for_element  TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.project_for_category TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.project_for_item     TO authenticated, anon;


-- ════════════════════════════════════════════════════════════
-- 3. DROP OLD POLICIES THAT WILL BE REPLACED
-- ════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS users_insert              ON public.users;
DROP POLICY IF EXISTS users_update              ON public.users;

DROP POLICY IF EXISTS menu_assignments_insert   ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_update   ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_delete   ON public.menu_assignments;

DROP POLICY IF EXISTS projects_access           ON public.projects;
DROP POLICY IF EXISTS pages_access              ON public.pages;
DROP POLICY IF EXISTS elements_access           ON public.elements;

DROP POLICY IF EXISTS text_elements_access      ON public.text_elements;
DROP POLICY IF EXISTS image_elements_access     ON public.image_elements;
DROP POLICY IF EXISTS shape_elements_access     ON public.shape_elements;
DROP POLICY IF EXISTS svg_elements_access       ON public.svg_elements;
DROP POLICY IF EXISTS menu_elements_access      ON public.menu_elements;

DROP POLICY IF EXISTS menu_categories_access    ON public.menu_categories;
DROP POLICY IF EXISTS menu_items_access         ON public.menu_items;


-- ════════════════════════════════════════════════════════════
-- 4. NEW POLICIES
-- ════════════════════════════════════════════════════════════

-- ────────────────────────────────────────────────────────────
-- USERS — managers can INSERT/UPDATE workers in their business
-- (SELECT and DELETE unchanged from rls-migration.sql)
-- ────────────────────────────────────────────────────────────
CREATE POLICY users_insert ON public.users
    FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator')
        OR (
            -- Manager adding a worker to their own business
            EXISTS (
                SELECT 1 FROM public.users u
                 WHERE u.id = (select auth.uid())
                   AND u.role = 'manager'
                   AND u.business_id IS NOT NULL
                   AND u.business_id = users.business_id
            )
            AND users.role = 'worker'
        )
    );

CREATE POLICY users_update ON public.users
    FOR UPDATE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator')
        OR (
            -- Manager editing a worker in their own business
            EXISTS (
                SELECT 1 FROM public.users u
                 WHERE u.id = (select auth.uid())
                   AND u.role = 'manager'
                   AND u.business_id IS NOT NULL
                   AND u.business_id = users.business_id
            )
            AND users.role = 'worker'
        )
    );

-- ────────────────────────────────────────────────────────────
-- MENU ASSIGNMENTS — admin + manager (for their business)
-- ────────────────────────────────────────────────────────────
CREATE POLICY menu_assignments_insert ON public.menu_assignments
    FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator')
        OR EXISTS (
            SELECT 1 FROM public.users u
              JOIN public.business_locations bl ON bl.business_id = u.business_id
             WHERE u.id = (select auth.uid())
               AND u.role = 'manager'
               AND bl.id = menu_assignments.location_id
        )
    );

CREATE POLICY menu_assignments_update ON public.menu_assignments
    FOR UPDATE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator')
        OR EXISTS (
            SELECT 1 FROM public.users u
              JOIN public.business_locations bl ON bl.business_id = u.business_id
             WHERE u.id = (select auth.uid())
               AND u.role = 'manager'
               AND bl.id = menu_assignments.location_id
        )
    );

CREATE POLICY menu_assignments_delete ON public.menu_assignments
    FOR DELETE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator')
        OR EXISTS (
            SELECT 1 FROM public.users u
              JOIN public.business_locations bl ON bl.business_id = u.business_id
             WHERE u.id = (select auth.uid())
               AND u.role = 'manager'
               AND bl.id = menu_assignments.location_id
        )
    );

-- Anon: look up active assignments by slug
CREATE POLICY menu_assignments_anon_select ON public.menu_assignments
    FOR SELECT TO anon
    USING (is_active = true);

-- ────────────────────────────────────────────────────────────
-- PROJECTS — owner / admin / manager (write)  + worker (read)
-- ────────────────────────────────────────────────────────────
CREATE POLICY projects_select ON public.projects
    FOR SELECT TO authenticated
    USING (public.can_read_project(id));

CREATE POLICY projects_insert ON public.projects
    FOR INSERT TO authenticated
    WITH CHECK (
        user_id = (select auth.uid())
        AND EXISTS (
            SELECT 1 FROM public.users u
             WHERE u.id = (select auth.uid())
               AND u.role IN ('administrator', 'manager')
        )
    );

CREATE POLICY projects_update ON public.projects
    FOR UPDATE TO authenticated
    USING (public.can_write_project(id));

CREATE POLICY projects_delete ON public.projects
    FOR DELETE TO authenticated
    USING (
        user_id = (select auth.uid())
        OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = (select auth.uid()) AND u.role = 'administrator')
    );

-- Anon: published menus only
CREATE POLICY projects_anon_select ON public.projects
    FOR SELECT TO anon
    USING (public.is_published(id));

-- ────────────────────────────────────────────────────────────
-- PAGES
-- ────────────────────────────────────────────────────────────
CREATE POLICY pages_select ON public.pages
    FOR SELECT TO authenticated
    USING (public.can_read_project(project_id));

CREATE POLICY pages_insert ON public.pages
    FOR INSERT TO authenticated
    WITH CHECK (public.can_write_project(project_id));

CREATE POLICY pages_update ON public.pages
    FOR UPDATE TO authenticated
    USING (public.can_write_project(project_id));

CREATE POLICY pages_delete ON public.pages
    FOR DELETE TO authenticated
    USING (public.can_write_project(project_id));

CREATE POLICY pages_anon_select ON public.pages
    FOR SELECT TO anon
    USING (public.is_published(project_id));

-- ────────────────────────────────────────────────────────────
-- ELEMENTS
-- ────────────────────────────────────────────────────────────
CREATE POLICY elements_select ON public.elements
    FOR SELECT TO authenticated
    USING (public.can_read_project(public.project_for_page(page_id)));

CREATE POLICY elements_insert ON public.elements
    FOR INSERT TO authenticated
    WITH CHECK (public.can_write_project(public.project_for_page(page_id)));

CREATE POLICY elements_update ON public.elements
    FOR UPDATE TO authenticated
    USING (public.can_write_project(public.project_for_page(page_id)));

CREATE POLICY elements_delete ON public.elements
    FOR DELETE TO authenticated
    USING (public.can_write_project(public.project_for_page(page_id)));

CREATE POLICY elements_anon_select ON public.elements
    FOR SELECT TO anon
    USING (public.is_published(public.project_for_page(page_id)));

-- ────────────────────────────────────────────────────────────
-- TEXT ELEMENTS
-- ────────────────────────────────────────────────────────────
CREATE POLICY text_elements_select ON public.text_elements
    FOR SELECT TO authenticated
    USING (public.can_read_project(public.project_for_element(id)));

CREATE POLICY text_elements_insert ON public.text_elements
    FOR INSERT TO authenticated
    WITH CHECK (public.can_write_project(public.project_for_element(id)));

CREATE POLICY text_elements_update ON public.text_elements
    FOR UPDATE TO authenticated
    USING (public.can_write_project(public.project_for_element(id)));

CREATE POLICY text_elements_delete ON public.text_elements
    FOR DELETE TO authenticated
    USING (public.can_write_project(public.project_for_element(id)));

CREATE POLICY text_elements_anon ON public.text_elements
    FOR SELECT TO anon
    USING (public.is_published(public.project_for_element(id)));

-- ────────────────────────────────────────────────────────────
-- IMAGE ELEMENTS
-- ────────────────────────────────────────────────────────────
CREATE POLICY image_elements_select ON public.image_elements
    FOR SELECT TO authenticated
    USING (public.can_read_project(public.project_for_element(id)));

CREATE POLICY image_elements_insert ON public.image_elements
    FOR INSERT TO authenticated
    WITH CHECK (public.can_write_project(public.project_for_element(id)));

CREATE POLICY image_elements_update ON public.image_elements
    FOR UPDATE TO authenticated
    USING (public.can_write_project(public.project_for_element(id)));

CREATE POLICY image_elements_delete ON public.image_elements
    FOR DELETE TO authenticated
    USING (public.can_write_project(public.project_for_element(id)));

CREATE POLICY image_elements_anon ON public.image_elements
    FOR SELECT TO anon
    USING (public.is_published(public.project_for_element(id)));

-- ────────────────────────────────────────────────────────────
-- SHAPE ELEMENTS
-- ────────────────────────────────────────────────────────────
CREATE POLICY shape_elements_select ON public.shape_elements
    FOR SELECT TO authenticated
    USING (public.can_read_project(public.project_for_element(id)));

CREATE POLICY shape_elements_insert ON public.shape_elements
    FOR INSERT TO authenticated
    WITH CHECK (public.can_write_project(public.project_for_element(id)));

CREATE POLICY shape_elements_update ON public.shape_elements
    FOR UPDATE TO authenticated
    USING (public.can_write_project(public.project_for_element(id)));

CREATE POLICY shape_elements_delete ON public.shape_elements
    FOR DELETE TO authenticated
    USING (public.can_write_project(public.project_for_element(id)));

CREATE POLICY shape_elements_anon ON public.shape_elements
    FOR SELECT TO anon
    USING (public.is_published(public.project_for_element(id)));

-- ────────────────────────────────────────────────────────────
-- SVG ELEMENTS
-- ────────────────────────────────────────────────────────────
CREATE POLICY svg_elements_select ON public.svg_elements
    FOR SELECT TO authenticated
    USING (public.can_read_project(public.project_for_element(id)));

CREATE POLICY svg_elements_insert ON public.svg_elements
    FOR INSERT TO authenticated
    WITH CHECK (public.can_write_project(public.project_for_element(id)));

CREATE POLICY svg_elements_update ON public.svg_elements
    FOR UPDATE TO authenticated
    USING (public.can_write_project(public.project_for_element(id)));

CREATE POLICY svg_elements_delete ON public.svg_elements
    FOR DELETE TO authenticated
    USING (public.can_write_project(public.project_for_element(id)));

CREATE POLICY svg_elements_anon ON public.svg_elements
    FOR SELECT TO anon
    USING (public.is_published(public.project_for_element(id)));

-- ────────────────────────────────────────────────────────────
-- MENU ELEMENTS
-- ────────────────────────────────────────────────────────────
CREATE POLICY menu_elements_select ON public.menu_elements
    FOR SELECT TO authenticated
    USING (public.can_read_project(public.project_for_element(id)));

CREATE POLICY menu_elements_insert ON public.menu_elements
    FOR INSERT TO authenticated
    WITH CHECK (public.can_write_project(public.project_for_element(id)));

CREATE POLICY menu_elements_update ON public.menu_elements
    FOR UPDATE TO authenticated
    USING (public.can_write_project(public.project_for_element(id)));

CREATE POLICY menu_elements_delete ON public.menu_elements
    FOR DELETE TO authenticated
    USING (public.can_write_project(public.project_for_element(id)));

CREATE POLICY menu_elements_anon ON public.menu_elements
    FOR SELECT TO anon
    USING (public.is_published(public.project_for_element(id)));

-- ────────────────────────────────────────────────────────────
-- MENU CATEGORIES
-- ────────────────────────────────────────────────────────────
CREATE POLICY menu_categories_select ON public.menu_categories
    FOR SELECT TO authenticated
    USING (public.can_read_project(public.project_for_category(id)));

CREATE POLICY menu_categories_insert ON public.menu_categories
    FOR INSERT TO authenticated
    WITH CHECK (public.can_write_project(public.project_for_category(id)));

CREATE POLICY menu_categories_update ON public.menu_categories
    FOR UPDATE TO authenticated
    USING (public.can_write_project(public.project_for_category(id)));

CREATE POLICY menu_categories_delete ON public.menu_categories
    FOR DELETE TO authenticated
    USING (public.can_write_project(public.project_for_category(id)));

CREATE POLICY menu_categories_anon ON public.menu_categories
    FOR SELECT TO anon
    USING (public.is_published(public.project_for_category(id)));

-- ────────────────────────────────────────────────────────────
-- MENU ITEMS
-- ────────────────────────────────────────────────────────────
CREATE POLICY menu_items_select ON public.menu_items
    FOR SELECT TO authenticated
    USING (public.can_read_project(public.project_for_item(id)));

CREATE POLICY menu_items_insert ON public.menu_items
    FOR INSERT TO authenticated
    WITH CHECK (public.can_write_project(public.project_for_item(id)));

CREATE POLICY menu_items_update ON public.menu_items
    FOR UPDATE TO authenticated
    USING (public.can_write_project(public.project_for_item(id)));

CREATE POLICY menu_items_delete ON public.menu_items
    FOR DELETE TO authenticated
    USING (public.can_write_project(public.project_for_item(id)));

CREATE POLICY menu_items_anon ON public.menu_items
    FOR SELECT TO anon
    USING (public.is_published(public.project_for_item(id)));


-- ════════════════════════════════════════════════════════════
-- 5. ANON POLICIES FOR READ-ONLY REFERENCE DATA
--    (templates, presets, translations already have
--     authenticated SELECT; add anon SELECT too)
-- ════════════════════════════════════════════════════════════
CREATE POLICY templates_anon_select ON public.templates
    FOR SELECT TO anon USING (true);

CREATE POLICY presets_anon_select ON public.menu_presets
    FOR SELECT TO anon USING (true);

CREATE POLICY preset_items_anon_select ON public.menu_preset_items
    FOR SELECT TO anon USING (true);

CREATE POLICY translations_anon_select ON public.translations
    FOR SELECT TO anon USING (true);


COMMIT;
