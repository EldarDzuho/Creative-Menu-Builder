import { create } from 'zustand';
import { createClient } from '@/lib/supabase-browser';
import type {
  Business,
  BusinessLocation,
  StaffMember,
  MenuAssignment,
  AdminView,
  UserRole,
} from '@/types/admin';

/* ─── Row → Model mappers (snake_case → camelCase) ─── */
function toBusiness(r: Record<string, unknown>): Business {
  return {
    id: r.id as string,
    name: r.name as string,
    description: (r.description as string) ?? '',
    contactEmail: (r.contact_email as string) ?? '',
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  };
}

function toLocation(r: Record<string, unknown>): BusinessLocation {
  return {
    id: r.id as string,
    businessId: r.business_id as string,
    name: r.name as string,
    address: (r.address as string) ?? '',
    city: (r.city as string) ?? '',
    phone: (r.phone as string) ?? '',
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  };
}

function toStaff(r: Record<string, unknown>): StaffMember {
  return {
    id: r.id as string,
    name: (r.full_name as string) ?? '',
    email: r.email as string,
    role: r.role as UserRole,
    businessId: (r.business_id as string) ?? null,
    locationId: (r.location_id as string) ?? null,
    createdAt: r.created_at as string,
  };
}

function toAssignment(r: Record<string, unknown>): MenuAssignment {
  return {
    id: r.id as string,
    locationId: r.location_id as string,
    menuName: r.menu_name as string,
    slug: (r.slug as string) ?? null,
    projectId: (r.project_id as string) ?? null,
    isActive: r.is_active as boolean,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  };
}

interface AdminStore {
  businesses: Business[];
  locations: BusinessLocation[];
  staff: StaffMember[];
  menuAssignments: MenuAssignment[];
  loaded: boolean;

  activeView: AdminView;
  selectedBusinessId: string | null;
  selectedLocationId: string | null;

  navigateTo: (view: AdminView, businessId?: string | null, locationId?: string | null) => void;
  fetchAll: () => Promise<void>;

  addBusiness: (name: string, description: string, contactEmail: string) => Promise<void>;
  updateBusiness: (id: string, patch: Partial<Business>) => Promise<void>;
  deleteBusiness: (id: string) => Promise<void>;

  addLocation: (businessId: string, name: string, address: string, city: string, phone: string) => Promise<void>;
  updateLocation: (id: string, patch: Partial<BusinessLocation>) => Promise<void>;
  deleteLocation: (id: string) => Promise<void>;

  addStaff: (name: string, email: string, role: UserRole, businessId: string | null, locationId: string | null) => Promise<void>;
  updateStaff: (id: string, patch: Partial<StaffMember>) => Promise<void>;
  deleteStaff: (id: string) => Promise<void>;

  addMenuAssignment: (locationId: string, menuName: string, slug?: string) => Promise<void>;
  toggleMenuAssignment: (id: string) => Promise<void>;
  deleteMenuAssignment: (id: string) => Promise<void>;
}

export const useAdminStore = create<AdminStore>((set, get) => {
  const supabase = createClient();

  return {
    businesses: [],
    locations: [],
    staff: [],
    menuAssignments: [],
    loaded: false,

    activeView: 'dashboard',
    selectedBusinessId: null,
    selectedLocationId: null,

    navigateTo: (view, businessId, locationId) => {
      set({
        activeView: view,
        selectedBusinessId: businessId ?? null,
        selectedLocationId: locationId ?? null,
      });
    },

    fetchAll: async () => {
      const [biz, loc, usr, ma] = await Promise.all([
        supabase.from('businesses').select('*').order('created_at'),
        supabase.from('business_locations').select('*').order('created_at'),
        supabase.from('users').select('*').order('created_at'),
        supabase.from('menu_assignments').select('*').order('created_at'),
      ]);

      if (biz.error) console.error('fetchAll businesses:', biz.error.message);
      if (loc.error) console.error('fetchAll locations:', loc.error.message);
      if (usr.error) console.error('fetchAll users:', usr.error.message);
      if (ma.error) console.error('fetchAll assignments:', ma.error.message);

      set({
        businesses: (biz.data ?? []).map(toBusiness),
        locations: (loc.data ?? []).map(toLocation),
        staff: (usr.data ?? []).map(toStaff),
        menuAssignments: (ma.data ?? []).map(toAssignment),
        loaded: true,
      });
    },

    // ── Business ──
    addBusiness: async (name, description, contactEmail) => {
      const { data, error } = await supabase
        .from('businesses')
        .insert({ name, description, contact_email: contactEmail })
        .select()
        .single();
      if (error) { console.error('addBusiness:', error.message); return; }
      if (!data) return;
      set((s) => ({ businesses: [...s.businesses, toBusiness(data)] }));
    },

    updateBusiness: async (id, patch) => {
      const row: Record<string, unknown> = {};
      if (patch.name !== undefined) row.name = patch.name;
      if (patch.description !== undefined) row.description = patch.description;
      if (patch.contactEmail !== undefined) row.contact_email = patch.contactEmail;
      const { data, error } = await supabase
        .from('businesses')
        .update(row)
        .eq('id', id)
        .select()
        .single();
      if (error || !data) return;
      set((s) => ({
        businesses: s.businesses.map((b) => (b.id === id ? toBusiness(data) : b)),
      }));
    },

    deleteBusiness: async (id) => {
      const { error } = await supabase.from('businesses').delete().eq('id', id);
      if (error) return;
      set((s) => {
        const locIds = s.locations.filter((l) => l.businessId === id).map((l) => l.id);
        return {
          businesses: s.businesses.filter((b) => b.id !== id),
          locations: s.locations.filter((l) => l.businessId !== id),
          staff: s.staff.filter((u) => u.businessId !== id),
          menuAssignments: s.menuAssignments.filter((m) => !locIds.includes(m.locationId)),
        };
      });
    },

    // ── Location ──
    addLocation: async (businessId, name, address, city, phone) => {
      const { data, error } = await supabase
        .from('business_locations')
        .insert({ business_id: businessId, name, address, city, phone })
        .select()
        .single();
      if (error || !data) return;
      set((s) => ({ locations: [...s.locations, toLocation(data)] }));
    },

    updateLocation: async (id, patch) => {
      const row: Record<string, unknown> = {};
      if (patch.name !== undefined) row.name = patch.name;
      if (patch.address !== undefined) row.address = patch.address;
      if (patch.city !== undefined) row.city = patch.city;
      if (patch.phone !== undefined) row.phone = patch.phone;
      const { data, error } = await supabase
        .from('business_locations')
        .update(row)
        .eq('id', id)
        .select()
        .single();
      if (error || !data) return;
      set((s) => ({
        locations: s.locations.map((l) => (l.id === id ? toLocation(data) : l)),
      }));
    },

    deleteLocation: async (id) => {
      const { error } = await supabase.from('business_locations').delete().eq('id', id);
      if (error) return;
      set((s) => ({
        locations: s.locations.filter((l) => l.id !== id),
        menuAssignments: s.menuAssignments.filter((m) => m.locationId !== id),
      }));
    },

    // ── Staff (public.users) ──
    addStaff: async (name, email, role, businessId, locationId) => {
      const { data, error } = await supabase
        .from('users')
        .insert({
          email,
          full_name: name,
          password_hash: 'MANAGED_BY_SUPABASE_AUTH',
          role,
          business_id: businessId,
          location_id: locationId,
        })
        .select()
        .single();
      if (error || !data) return;
      set((s) => ({ staff: [...s.staff, toStaff(data)] }));
    },

    updateStaff: async (id, patch) => {
      const row: Record<string, unknown> = {};
      if (patch.name !== undefined) row.full_name = patch.name;
      if (patch.email !== undefined) row.email = patch.email;
      if (patch.role !== undefined) row.role = patch.role;
      if (patch.businessId !== undefined) row.business_id = patch.businessId;
      if (patch.locationId !== undefined) row.location_id = patch.locationId;
      const { data, error } = await supabase
        .from('users')
        .update(row)
        .eq('id', id)
        .select()
        .single();
      if (error || !data) return;
      set((s) => ({
        staff: s.staff.map((u) => (u.id === id ? toStaff(data) : u)),
      }));
    },

    deleteStaff: async (id) => {
      const { error } = await supabase.from('users').delete().eq('id', id);
      if (error) return;
      set((s) => ({ staff: s.staff.filter((u) => u.id !== id) }));
    },

    // ── Menu Assignment ──
    addMenuAssignment: async (locationId, menuName, slug) => {
      // Auto-generate slug from menu name
      const autoSlug =
        slug ??
        menuName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') +
          '-' +
          Date.now().toString(36);

      // Create a blank project for this menu
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) { console.error('addMenuAssignment: not authenticated'); return; }

      const { data: project, error: projErr } = await supabase
        .from('projects')
        .insert({
          user_id: user.id,
          name: menuName,
        })
        .select()
        .single();
      if (projErr || !project) {
        console.error('addMenuAssignment create project:', projErr?.message);
        return;
      }

      // Create one default A4 page for the project
      await supabase.from('pages').insert({
        project_id: project.id,
        name: 'Page 1',
        width: 794,
        height: 1123,
        sort_order: 0,
        background_type: 'color',
        bg_color: '#ffffff',
      });

      // Create the menu assignment linked to the project
      const { data, error } = await supabase
        .from('menu_assignments')
        .insert({
          location_id: locationId,
          menu_name: menuName,
          slug: autoSlug,
          project_id: project.id,
        })
        .select()
        .single();
      if (error) { console.error('addMenuAssignment:', error.message); return; }
      if (!data) return;
      set((s) => ({
        menuAssignments: [...s.menuAssignments, toAssignment(data)],
      }));
    },

    toggleMenuAssignment: async (id) => {
      const current = get().menuAssignments.find((m) => m.id === id);
      if (!current) return;
      const { data, error } = await supabase
        .from('menu_assignments')
        .update({ is_active: !current.isActive })
        .eq('id', id)
        .select()
        .single();
      if (error || !data) return;
      set((s) => ({
        menuAssignments: s.menuAssignments.map((m) =>
          m.id === id ? toAssignment(data) : m,
        ),
      }));
    },

    deleteMenuAssignment: async (id) => {
      const { error } = await supabase.from('menu_assignments').delete().eq('id', id);
      if (error) return;
      set((s) => ({
        menuAssignments: s.menuAssignments.filter((m) => m.id !== id),
      }));
    },
  };
});
