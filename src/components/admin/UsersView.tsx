'use client';

import React, { useState } from 'react';
import { useAdminStore } from '@/store/adminStore';
import type { UserRole } from '@/types/admin';

export default function UsersView() {
  const staff = useAdminStore((s) => s.staff);
  const businesses = useAdminStore((s) => s.businesses);
  const locations = useAdminStore((s) => s.locations);
  const addStaff = useAdminStore((s) => s.addStaff);
  const deleteStaff = useAdminStore((s) => s.deleteStaff);
  const navigateTo = useAdminStore((s) => s.navigateTo);

  const [filter, setFilter] = useState<'all' | 'manager' | 'worker'>('all');
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('manager');
  const [businessId, setBusinessId] = useState('');
  const [locationId, setLocationId] = useState('');

  const filtered = filter === 'all' ? staff : staff.filter((s) => s.role === filter);
  const filterLocations = businessId ? locations.filter((l) => l.businessId === businessId) : [];

  const handleAdd = () => {
    if (!name.trim() || !email.trim()) return;
    const bId = role === 'manager' || role === 'worker' ? businessId || null : null;
    const lId = role === 'worker' ? locationId || null : null;
    addStaff(name.trim(), email.trim(), role, bId, lId);
    setName('');
    setEmail('');
    setRole('manager');
    setBusinessId('');
    setLocationId('');
    setShowForm(false);
  };

  const roleBadge = (r: UserRole) => {
    switch (r) {
      case 'administrator':
        return <span className="text-[10px] font-medium bg-purple-50 text-purple-700 px-2 py-1 rounded-md uppercase tracking-wider">Admin</span>;
      case 'manager':
        return <span className="text-[10px] font-medium bg-amber-50 text-amber-700 px-2 py-1 rounded-md uppercase tracking-wider">Manager</span>;
      case 'worker':
        return <span className="text-[10px] font-medium bg-blue-50 text-blue-700 px-2 py-1 rounded-md uppercase tracking-wider">Worker</span>;
    }
  };

  const getBusinessName = (id: string | null) => {
    if (!id) return '—';
    return businesses.find((b) => b.id === id)?.name || '—';
  };

  const getLocationName = (id: string | null) => {
    if (!id) return '—';
    return locations.find((l) => l.id === id)?.name || '—';
  };

  const inputClass =
    'w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 transition-colors';

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Users</h2>
          <p className="text-sm text-gray-400">{staff.length} total staff members</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Add User
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">New User</h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-[11px] text-gray-500 font-medium block mb-1">Full Name *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" className={inputClass} />
            </div>
            <div>
              <label className="text-[11px] text-gray-500 font-medium block mb-1">Email *</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@email.com" className={inputClass} />
            </div>
          </div>

          <div className="mb-3">
            <label className="text-[11px] text-gray-500 font-medium block mb-1">Role *</label>
            <select
              value={role}
              onChange={(e) => { setRole(e.target.value as UserRole); setBusinessId(''); setLocationId(''); }}
              className={inputClass}
            >
              <option value="manager">Manager</option>
              <option value="worker">Worker</option>
            </select>
          </div>

          {(role === 'manager' || role === 'worker') && (
            <div className="mb-3">
              <label className="text-[11px] text-gray-500 font-medium block mb-1">Assign to Business</label>
              <select
                value={businessId}
                onChange={(e) => { setBusinessId(e.target.value); setLocationId(''); }}
                className={inputClass}
              >
                <option value="">Select business...</option>
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          )}

          {role === 'worker' && businessId && (
            <div className="mb-3">
              <label className="text-[11px] text-gray-500 font-medium block mb-1">Assign to Location</label>
              <select value={locationId} onChange={(e) => setLocationId(e.target.value)} className={inputClass}>
                <option value="">Select location...</option>
                {filterLocations.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <button onClick={handleAdd} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium transition-colors">Save</button>
            <button onClick={() => { setShowForm(false); setName(''); setEmail(''); setRole('manager'); setBusinessId(''); setLocationId(''); }} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-medium transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-1 mb-4 bg-white rounded-lg border border-gray-200 p-1 w-fit">
        {(['all', 'manager', 'worker'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
              filter === f
                ? 'bg-purple-50 text-purple-700'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {f === 'all' ? 'All' : f === 'manager' ? 'Managers' : 'Workers'}
            <span className="ml-1.5 text-[10px] opacity-60">
              {f === 'all' ? staff.length : staff.filter((s) => s.role === f).length}
            </span>
          </button>
        ))}
      </div>

      {/* User List */}
      <div className="space-y-2">
        {filtered.map((member) => (
          <div key={member.id} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 group">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                member.role === 'manager'
                  ? 'bg-amber-50 text-amber-600'
                  : member.role === 'worker'
                  ? 'bg-blue-50 text-blue-600'
                  : 'bg-purple-50 text-purple-600'
              }`}
            >
              {member.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700">{member.name}</p>
              <p className="text-[11px] text-gray-400">{member.email}</p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {member.businessId && (
                <button
                  onClick={() => navigateTo('businessDetail', member.businessId!)}
                  className="text-[11px] text-gray-400 bg-gray-50 px-2 py-1 rounded-md hover:text-purple-600 hover:bg-purple-50 transition-colors"
                >
                  {getBusinessName(member.businessId)}
                </button>
              )}
              {member.locationId && (
                <button
                  onClick={() => navigateTo('locationDetail', member.businessId!, member.locationId!)}
                  className="text-[11px] text-gray-400 bg-gray-50 px-2 py-1 rounded-md hover:text-purple-600 hover:bg-purple-50 transition-colors"
                >
                  {getLocationName(member.locationId)}
                </button>
              )}
              {roleBadge(member.role)}
              <button
                onClick={() => { if (confirm(`Remove "${member.name}"?`)) deleteStaff(member.id); }}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
              </button>
            </div>
          </div>
        ))}

        {staff.length > 0 && filtered.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-8">No {filter === 'manager' ? 'managers' : 'workers'} found</p>
        )}

        {staff.length === 0 && (
          <div className="text-center py-12">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mx-auto mb-3 text-gray-300">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
            </svg>
            <p className="text-sm text-gray-500 font-medium mb-1">No staff members yet</p>
            <p className="text-xs text-gray-400">Add managers and workers to manage your businesses</p>
          </div>
        )}
      </div>
    </div>
  );
}
