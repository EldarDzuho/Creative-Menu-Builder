'use client';

import React, { useState } from 'react';
import { useAdminStore } from '@/store/adminStore';

export default function BusinessesView() {
  const businesses = useAdminStore((s) => s.businesses);
  const locations = useAdminStore((s) => s.locations);
  const staff = useAdminStore((s) => s.staff);
  const addBusiness = useAdminStore((s) => s.addBusiness);
  const deleteBusiness = useAdminStore((s) => s.deleteBusiness);
  const navigateTo = useAdminStore((s) => s.navigateTo);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');

  const handleAdd = () => {
    if (!name.trim()) return;
    addBusiness(name.trim(), description.trim(), email.trim());
    setName('');
    setDescription('');
    setEmail('');
    setShowForm(false);
  };

  const filtered = businesses.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.contactEmail.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Businesses</h2>
          <p className="text-sm text-gray-400">{businesses.length} total businesses</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Add Business
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">New Business</h3>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="text-[11px] text-gray-500 font-medium block mb-1">Business Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. McDonald's"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 transition-colors"
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-500 font-medium block mb-1">Contact Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@business.com"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 transition-colors"
              />
            </div>
          </div>
          <div className="mb-4">
            <label className="text-[11px] text-gray-500 font-medium block mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description"
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 transition-colors"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => { setShowForm(false); setName(''); setDescription(''); setEmail(''); }}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-sm font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      {businesses.length > 0 && (
        <div className="relative mb-4">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search businesses..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 transition-colors"
          />
        </div>
      )}

      {/* List */}
      <div className="space-y-2">
        {filtered.map((biz) => {
          const locCount = locations.filter((l) => l.businessId === biz.id).length;
          const mgrCount = staff.filter((s) => s.businessId === biz.id && s.role === 'manager').length;
          const wrkCount = staff.filter((s) => s.businessId === biz.id && s.role === 'worker').length;
          return (
            <div
              key={biz.id}
              onClick={() => navigateTo('businessDetail', biz.id)}
              className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:border-gray-200 cursor-pointer transition-colors group"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 21h18M3 7v14M21 7v14M6 7V4a1 1 0 011-1h10a1 1 0 011 1v3" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{biz.name}</p>
                <p className="text-[11px] text-gray-400 truncate">{biz.description || biz.contactEmail || 'No description'}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[11px] text-gray-400 bg-gray-50 px-2 py-1 rounded-md">{locCount} loc.</span>
                <span className="text-[11px] text-gray-400 bg-gray-50 px-2 py-1 rounded-md">{mgrCount} mgr</span>
                <span className="text-[11px] text-gray-400 bg-gray-50 px-2 py-1 rounded-md">{wrkCount} wkr</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Delete "${biz.name}" and all its locations, staff and menus?`)) {
                      deleteBusiness(biz.id);
                    }
                  }}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}

        {businesses.length > 0 && filtered.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-8">No businesses match your search</p>
        )}

        {businesses.length === 0 && (
          <div className="text-center py-12">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mx-auto mb-3 text-gray-300">
              <path d="M3 21h18M3 7v14M21 7v14M6 7V4a1 1 0 011-1h10a1 1 0 011 1v3M9 21v-4h6v4M9 11h1M14 11h1M9 15h1M14 15h1" />
            </svg>
            <p className="text-sm text-gray-500 font-medium mb-1">No businesses yet</p>
            <p className="text-xs text-gray-400">Add your first client business to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
