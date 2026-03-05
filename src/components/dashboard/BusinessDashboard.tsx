'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { createClient } from '@/lib/supabase-browser';

interface DashLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
}

interface DashMenu {
  id: string;
  locationId: string;
  menuName: string;
  slug: string | null;
  projectId: string | null;
  isActive: boolean;
}

export default function BusinessDashboard() {
  const { user, userRole, loading: authLoading, signOut } = useAuth();
  const [businessName, setBusinessName] = useState<string | null>(null);
  const [locations, setLocations] = useState<DashLocation[]>([]);
  const [menus, setMenus] = useState<DashMenu[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !user) return;
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user]);

  async function fetchDashboardData() {
    const supabase = createClient();
    setLoading(true);

    // Get the user's business and location IDs via SECURITY DEFINER functions
    const [{ data: bizId }, { data: locId }] = await Promise.all([
      supabase.rpc('get_my_business_id'),
      supabase.rpc('get_my_location_id'),
    ]);

    if (!bizId) {
      setLoading(false);
      return;
    }

    // Fetch business name
    const { data: bizRow } = await supabase
      .from('businesses')
      .select('name')
      .eq('id', bizId)
      .single();

    setBusinessName(bizRow?.name ?? null);

    // Fetch locations — managers see all locations for their business,
    // workers see only their assigned location
    let locQuery = supabase
      .from('business_locations')
      .select('id, name, address, city, phone')
      .eq('business_id', bizId)
      .order('name');

    if (userRole === 'worker' && locId) {
      locQuery = locQuery.eq('id', locId);
    }

    const { data: locRows } = await locQuery;
    const locs: DashLocation[] = (locRows ?? []).map((r: Record<string, unknown>) => ({
      id: r.id as string,
      name: r.name as string,
      address: (r.address as string) ?? '',
      city: (r.city as string) ?? '',
      phone: (r.phone as string) ?? '',
    }));
    setLocations(locs);

    // Fetch menus for those locations
    const locIds = locs.map((l) => l.id);
    if (locIds.length > 0) {
      const { data: menuRows } = await supabase
        .from('menu_assignments')
        .select('id, location_id, menu_name, slug, project_id, is_active')
        .in('location_id', locIds)
        .order('menu_name');

      setMenus(
        (menuRows ?? []).map((r: Record<string, unknown>) => ({
          id: r.id as string,
          locationId: r.location_id as string,
          menuName: r.menu_name as string,
          slug: (r.slug as string) ?? null,
          projectId: (r.project_id as string) ?? null,
          isActive: r.is_active as boolean,
        })),
      );
    }

    setLoading(false);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex items-center gap-3 text-gray-400 text-sm">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (!businessName) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.5">
              <path d="M3 21h18M3 7v14m6-14v14m6-14v14m6-14v14M3 7l9-4 9 4" />
            </svg>
          </div>
          <p className="text-gray-500 text-sm mb-1">No business assigned</p>
          <p className="text-gray-400 text-xs">Contact an administrator to get assigned to a business.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">{businessName}</h1>
              <p className="text-xs text-gray-400 capitalize">{userRole} Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">{user?.email}</span>
            <button
              onClick={signOut}
              className="text-xs text-gray-500 hover:text-gray-700 font-medium px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-[11px] text-gray-400 uppercase tracking-wider font-medium mb-1">Locations</p>
            <p className="text-2xl font-bold text-gray-900">{locations.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-[11px] text-gray-400 uppercase tracking-wider font-medium mb-1">Menus</p>
            <p className="text-2xl font-bold text-gray-900">{menus.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-[11px] text-gray-400 uppercase tracking-wider font-medium mb-1">Active Menus</p>
            <p className="text-2xl font-bold text-green-600">{menus.filter((m) => m.isActive).length}</p>
          </div>
        </div>

        {/* Locations */}
        {locations.map((loc) => {
          const locMenus = menus.filter((m) => m.locationId === loc.id);
          return (
            <div key={loc.id} className="mb-6">
              {/* Location header */}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center text-green-600 shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-gray-900">{loc.name}</h2>
                  <p className="text-[11px] text-gray-400">
                    {[loc.address, loc.city].filter(Boolean).join(', ') || 'No address'}
                    {loc.phone && ` \u2022 ${loc.phone}`}
                  </p>
                </div>
              </div>

              {/* Menu cards */}
              {locMenus.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
                  <p className="text-sm text-gray-400">No menus at this location</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {locMenus.map((menu) => (
                    <div
                      key={menu.id}
                      className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100"
                    >
                      <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 6h16M4 12h16M4 18h7" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700">{menu.menuName}</p>
                        {menu.slug && (
                          <p className="text-[11px] text-gray-400">/{menu.slug}</p>
                        )}
                      </div>

                      {/* Edit — managers only */}
                      {userRole === 'manager' && menu.projectId && (
                        <a
                          href={`/editor/${menu.projectId}`}
                          className="flex items-center gap-1.5 text-[11px] font-medium text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                          Edit
                        </a>
                      )}

                      {/* View */}
                      {menu.slug && menu.projectId && (
                        <a
                          href={`/menu/${menu.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-[11px] font-medium text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                          View
                        </a>
                      )}

                      {/* Status badge */}
                      <span
                        className={`text-[10px] font-medium px-2.5 py-1 rounded-md uppercase tracking-wider ${
                          menu.isActive
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {menu.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {locations.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
            <p className="text-gray-500 text-sm mb-1">No locations found</p>
            <p className="text-gray-400 text-xs">Contact an administrator to set up locations.</p>
          </div>
        )}
      </main>
    </div>
  );
}
