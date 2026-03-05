-- ============================================================
-- RLS v3 — Fix 500 errors caused by cross-table RLS chains
--
-- Problem: policies on businesses, business_locations,
--          menu_assignments, and users all do subqueries
--          against public.users.  Because users itself has
--          RLS enabled, PostgreSQL evaluates the users_select
--          policy inside the outer policy, creating a nested
--          RLS chain that PostgREST/pgbouncer chokes on (500).
--
-- Fix:     SECURITY DEFINER helpers that bypass RLS, then
--          rewrite every affected policy to call them.
--
-- Run this AFTER rls-v2-migration.sql
-- ============================================================

BEGIN;

-- ════════════════════════════════════════════════════════════
-- 1. HELPER FUNCTIONS (SECURITY DEFINER — bypass RLS)
-- ════════════════════════════════════════════════════════════

-- Returns the caller's role (administrator | manager | worker)
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- Returns the caller's business_id (or NULL)
CREATE OR REPLACE FUNCTION public.get_my_business_id()
RETURNS UUID
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT business_id FROM public.users WHERE id = auth.uid();
$$;

-- Returns the caller's location_id (or NULL)
CREATE OR REPLACE FUNCTION public.get_my_location_id()
RETURNS UUID
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT location_id FROM public.users WHERE id = auth.uid();
$$;

-- Returns the business_id for a given location
CREATE OR REPLACE FUNCTION public.business_for_location(p_location_id UUID)
RETURNS UUID
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT business_id FROM public.business_locations WHERE id = p_location_id;
$$;

-- Permissions
REVOKE EXECUTE ON FUNCTION public.get_my_role          FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.get_my_business_id   FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.get_my_location_id   FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.business_for_location FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_my_role           TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_business_id    TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_location_id    TO authenticated;
GRANT EXECUTE ON FUNCTION public.business_for_location TO authenticated;


-- ════════════════════════════════════════════════════════════
-- 2. DROP ALL AFFECTED POLICIES
-- ════════════════════════════════════════════════════════════

-- Users
DROP POLICY IF EXISTS users_select  ON public.users;
DROP POLICY IF EXISTS users_insert  ON public.users;
DROP POLICY IF EXISTS users_update  ON public.users;
DROP POLICY IF EXISTS users_delete  ON public.users;

-- Businesses
DROP POLICY IF EXISTS businesses_select ON public.businesses;
DROP POLICY IF EXISTS businesses_insert ON public.businesses;
DROP POLICY IF EXISTS businesses_update ON public.businesses;
DROP POLICY IF EXISTS businesses_delete ON public.businesses;

-- Business locations
DROP POLICY IF EXISTS locations_select ON public.business_locations;
DROP POLICY IF EXISTS locations_insert ON public.business_locations;
DROP POLICY IF EXISTS locations_update ON public.business_locations;
DROP POLICY IF EXISTS locations_delete ON public.business_locations;

-- Menu assignments
DROP POLICY IF EXISTS menu_assignments_select      ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_insert      ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_update      ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_delete      ON public.menu_assignments;
DROP POLICY IF EXISTS menu_assignments_anon_select ON public.menu_assignments;


-- ════════════════════════════════════════════════════════════
-- 3. RECREATE POLICIES USING HELPER FUNCTIONS
-- ════════════════════════════════════════════════════════════

-- ─── USERS ─────────────────────────────────────────────────
-- SELECT: own row, same-business manager, or admin
CREATE POLICY users_select ON public.users
    FOR SELECT TO authenticated
    USING (
        id = (select auth.uid())
        OR (
            public.get_my_role() = 'manager'
            AND business_id = public.get_my_business_id()
            AND public.get_my_business_id() IS NOT NULL
        )
        OR public.get_my_role() = 'administrator'
    );

-- INSERT: admin, or manager adding worker in own business
CREATE POLICY users_insert ON public.users
    FOR INSERT TO authenticated
    WITH CHECK (
        public.get_my_role() = 'administrator'
        OR (
            public.get_my_role() = 'manager'
            AND public.get_my_business_id() IS NOT NULL
            AND users.business_id = public.get_my_business_id()
            AND users.role = 'worker'
        )
    );

-- UPDATE: admin, or manager editing worker in own business
CREATE POLICY users_update ON public.users
    FOR UPDATE TO authenticated
    USING (
        public.get_my_role() = 'administrator'
        OR (
            public.get_my_role() = 'manager'
            AND public.get_my_business_id() IS NOT NULL
            AND business_id = public.get_my_business_id()
            AND role = 'worker'
        )
    );

-- DELETE: admin only
CREATE POLICY users_delete ON public.users
    FOR DELETE TO authenticated
    USING (public.get_my_role() = 'administrator');


-- ─── BUSINESSES ────────────────────────────────────────────
-- SELECT: own business (manager/worker) or admin
CREATE POLICY businesses_select ON public.businesses
    FOR SELECT TO authenticated
    USING (
        id = public.get_my_business_id()
        OR public.get_my_role() = 'administrator'
    );

-- INSERT/UPDATE/DELETE: admin only
CREATE POLICY businesses_insert ON public.businesses
    FOR INSERT TO authenticated
    WITH CHECK (public.get_my_role() = 'administrator');

CREATE POLICY businesses_update ON public.businesses
    FOR UPDATE TO authenticated
    USING (public.get_my_role() = 'administrator');

CREATE POLICY businesses_delete ON public.businesses
    FOR DELETE TO authenticated
    USING (public.get_my_role() = 'administrator');


-- ─── BUSINESS LOCATIONS ────────────────────────────────────
-- SELECT: manager sees all in own business, worker sees own location, admin all
CREATE POLICY locations_select ON public.business_locations
    FOR SELECT TO authenticated
    USING (
        (
            public.get_my_role() = 'manager'
            AND business_id = public.get_my_business_id()
        )
        OR (
            public.get_my_role() = 'worker'
            AND id = public.get_my_location_id()
        )
        OR public.get_my_role() = 'administrator'
    );

-- INSERT/UPDATE/DELETE: admin or manager in that business
CREATE POLICY locations_insert ON public.business_locations
    FOR INSERT TO authenticated
    WITH CHECK (
        public.get_my_role() = 'administrator'
        OR (
            public.get_my_role() = 'manager'
            AND business_id = public.get_my_business_id()
        )
    );

CREATE POLICY locations_update ON public.business_locations
    FOR UPDATE TO authenticated
    USING (
        public.get_my_role() = 'administrator'
        OR (
            public.get_my_role() = 'manager'
            AND business_id = public.get_my_business_id()
        )
    );

CREATE POLICY locations_delete ON public.business_locations
    FOR DELETE TO authenticated
    USING (
        public.get_my_role() = 'administrator'
        OR (
            public.get_my_role() = 'manager'
            AND business_id = public.get_my_business_id()
        )
    );


-- ─── MENU ASSIGNMENTS ─────────────────────────────────────
-- SELECT: manager (via location→business), worker (own location), admin
CREATE POLICY menu_assignments_select ON public.menu_assignments
    FOR SELECT TO authenticated
    USING (
        (
            public.get_my_role() = 'manager'
            AND public.business_for_location(location_id) = public.get_my_business_id()
        )
        OR (
            public.get_my_role() = 'worker'
            AND location_id = public.get_my_location_id()
        )
        OR public.get_my_role() = 'administrator'
    );

-- INSERT/UPDATE/DELETE: admin or manager in that business
CREATE POLICY menu_assignments_insert ON public.menu_assignments
    FOR INSERT TO authenticated
    WITH CHECK (
        public.get_my_role() = 'administrator'
        OR (
            public.get_my_role() = 'manager'
            AND public.business_for_location(location_id) = public.get_my_business_id()
        )
    );

CREATE POLICY menu_assignments_update ON public.menu_assignments
    FOR UPDATE TO authenticated
    USING (
        public.get_my_role() = 'administrator'
        OR (
            public.get_my_role() = 'manager'
            AND public.business_for_location(location_id) = public.get_my_business_id()
        )
    );

CREATE POLICY menu_assignments_delete ON public.menu_assignments
    FOR DELETE TO authenticated
    USING (
        public.get_my_role() = 'administrator'
        OR (
            public.get_my_role() = 'manager'
            AND public.business_for_location(location_id) = public.get_my_business_id()
        )
    );

-- Anon: active assignments only (for public menu pages)
CREATE POLICY menu_assignments_anon_select ON public.menu_assignments
    FOR SELECT TO anon
    USING (is_active = true);

COMMIT;
