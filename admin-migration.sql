-- ============================================================
-- ADMIN PANEL MIGRATION
-- Run this AFTER initial-migration.sql has already been applied.
-- Adds: businesses, business_locations, menu_assignments tables
--       + role/business_id/location_id columns on users
-- ============================================================

BEGIN;

-- ────────────────────────────────────────────────────────────
-- 1. BUSINESSES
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
-- 2. BUSINESS LOCATIONS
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
-- 3. ADD ROLE & ASSIGNMENT COLUMNS TO USERS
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
-- 4. MENU ASSIGNMENTS (link menus to locations)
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
