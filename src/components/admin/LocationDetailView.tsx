'use client';

import React, { useState } from 'react';
import { useAdminStore } from '@/store/adminStore';

export default function LocationDetailView() {
  const selectedLocationId = useAdminStore((s) => s.selectedLocationId);
  const selectedBusinessId = useAdminStore((s) => s.selectedBusinessId);
  const businesses = useAdminStore((s) => s.businesses);
  const locations = useAdminStore((s) => s.locations);
  const staff = useAdminStore((s) => s.staff);
  const menuAssignments = useAdminStore((s) => s.menuAssignments);
  const navigateTo = useAdminStore((s) => s.navigateTo);
  const addStaff = useAdminStore((s) => s.addStaff);
  const deleteStaff = useAdminStore((s) => s.deleteStaff);
  const addMenuAssignment = useAdminStore((s) => s.addMenuAssignment);
  const toggleMenuAssignment = useAdminStore((s) => s.toggleMenuAssignment);
  const deleteMenuAssignment = useAdminStore((s) => s.deleteMenuAssignment);

  const [showWorkerForm, setShowWorkerForm] = useState(false);
  const [workerName, setWorkerName] = useState('');
  const [workerEmail, setWorkerEmail] = useState('');

  const [showMenuForm, setShowMenuForm] = useState(false);
  const [menuName, setMenuName] = useState('');

  const location = locations.find((l) => l.id === selectedLocationId);
  const business = businesses.find((b) => b.id === selectedBusinessId);
  if (!location || !business) return null;

  const locationWorkers = staff.filter((s) => s.locationId === location.id && s.role === 'worker');
  const locationMenus = menuAssignments.filter((m) => m.locationId === location.id);

  const handleAddWorker = () => {
    if (!workerName.trim() || !workerEmail.trim()) return;
    addStaff(workerName.trim(), workerEmail.trim(), 'worker', business.id, location.id);
    setWorkerName('');
    setWorkerEmail('');
    setShowWorkerForm(false);
  };

  const handleAddMenu = () => {
    if (!menuName.trim()) return;
    addMenuAssignment(location.id, menuName.trim());
    setMenuName('');
    setShowMenuForm(false);
  };

  const inputClass =
    'w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 transition-colors';

  return (
    <div className="max-w-4xl">
      {/* Back */}
      <button
        onClick={() => navigateTo('businessDetail', business.id)}
        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 font-medium mb-4 transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Back to {business.name}
      </button>

      {/* Location Header */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600 shrink-0">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{location.name}</h2>
            <p className="text-sm text-gray-400">
              {[location.address, location.city].filter(Boolean).join(', ') || 'No address'}
              {location.phone && ` • ${location.phone}`}
            </p>
            <p className="text-[11px] text-gray-300 mt-1">Part of {business.name}</p>
          </div>
        </div>
      </div>

      {/* Workers */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Workers ({locationWorkers.length})
          </h3>
          <button
            onClick={() => setShowWorkerForm(true)}
            className="text-xs text-purple-600 hover:text-purple-700 font-medium transition-colors"
          >
            + Add Worker
          </button>
        </div>

        {showWorkerForm && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-3">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-[11px] text-gray-500 font-medium block mb-1">Full Name *</label>
                <input type="text" value={workerName} onChange={(e) => setWorkerName(e.target.value)} placeholder="John Doe" className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-500 font-medium block mb-1">Email *</label>
                <input type="email" value={workerEmail} onChange={(e) => setWorkerEmail(e.target.value)} placeholder="worker@email.com" className={inputClass} />
              </div>
            </div>
            <p className="text-[11px] text-gray-400 mb-3">
              This user will be assigned the <span className="text-blue-600 font-medium">Worker</span> role at {location.name}.
            </p>
            <div className="flex gap-2">
              <button onClick={handleAddWorker} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium transition-colors">Save</button>
              <button onClick={() => { setShowWorkerForm(false); setWorkerName(''); setWorkerEmail(''); }} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-medium transition-colors">Cancel</button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {locationWorkers.map((worker) => (
            <div key={worker.id} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 group">
              <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 text-xs font-bold">
                {worker.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700">{worker.name}</p>
                <p className="text-[11px] text-gray-400">{worker.email}</p>
              </div>
              <span className="text-[10px] font-medium bg-blue-50 text-blue-700 px-2 py-1 rounded-md uppercase tracking-wider">
                Worker
              </span>
              <button
                onClick={() => { if (confirm(`Remove worker "${worker.name}"?`)) deleteStaff(worker.id); }}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
              </button>
            </div>
          ))}
          {locationWorkers.length === 0 && !showWorkerForm && (
            <p className="text-sm text-gray-400 text-center py-6">No workers assigned yet</p>
          )}
        </div>
      </div>

      {/* Menus */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Menus ({locationMenus.length})
          </h3>
          <button
            onClick={() => setShowMenuForm(true)}
            className="text-xs text-purple-600 hover:text-purple-700 font-medium transition-colors"
          >
            + Add Menu
          </button>
        </div>

        {showMenuForm && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-3">
            <div className="mb-3">
              <label className="text-[11px] text-gray-500 font-medium block mb-1">Menu Name *</label>
              <input type="text" value={menuName} onChange={(e) => setMenuName(e.target.value)} placeholder="e.g. Lunch Menu, Drinks Menu" className={inputClass} />
            </div>
            <div className="flex gap-2">
              <button onClick={handleAddMenu} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium transition-colors">Save</button>
              <button onClick={() => { setShowMenuForm(false); setMenuName(''); }} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-medium transition-colors">Cancel</button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {locationMenus.map((menu) => (
            <div key={menu.id} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 group">
              <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 6h16M4 12h16M4 18h7" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700">{menu.menuName}</p>
                <p className="text-[11px] text-gray-400">
                  Added {new Date(menu.createdAt).toLocaleDateString()}
                  {menu.slug && (
                    <span className="ml-2 text-gray-300">/{menu.slug}</span>
                  )}
                </p>
              </div>

              {/* Edit button */}
              {menu.projectId && (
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

              {/* View button */}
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

              {/* Active toggle */}
              <button
                onClick={() => toggleMenuAssignment(menu.id)}
                className={`text-[10px] font-medium px-2.5 py-1 rounded-md uppercase tracking-wider transition-colors ${
                  menu.isActive
                    ? 'bg-green-50 text-green-700 hover:bg-green-100'
                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                }`}
              >
                {menu.isActive ? 'Active' : 'Inactive'}
              </button>

              <button
                onClick={() => { if (confirm(`Delete menu "${menu.menuName}"?`)) deleteMenuAssignment(menu.id); }}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
              </button>
            </div>
          ))}
          {locationMenus.length === 0 && !showMenuForm && (
            <p className="text-sm text-gray-400 text-center py-6">No menus assigned yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
