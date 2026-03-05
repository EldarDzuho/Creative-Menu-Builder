'use client';

import React, { useState } from 'react';
import { useAdminStore } from '@/store/adminStore';

export default function BusinessDetailView() {
  const selectedBusinessId = useAdminStore((s) => s.selectedBusinessId);
  const businesses = useAdminStore((s) => s.businesses);
  const locations = useAdminStore((s) => s.locations);
  const staff = useAdminStore((s) => s.staff);
  const navigateTo = useAdminStore((s) => s.navigateTo);
  const addLocation = useAdminStore((s) => s.addLocation);
  const deleteLocation = useAdminStore((s) => s.deleteLocation);
  const addStaff = useAdminStore((s) => s.addStaff);
  const deleteStaff = useAdminStore((s) => s.deleteStaff);

  const [showLocForm, setShowLocForm] = useState(false);
  const [locName, setLocName] = useState('');
  const [locAddress, setLocAddress] = useState('');
  const [locCity, setLocCity] = useState('');
  const [locPhone, setLocPhone] = useState('');

  const [showMgrForm, setShowMgrForm] = useState(false);
  const [mgrName, setMgrName] = useState('');
  const [mgrEmail, setMgrEmail] = useState('');

  const business = businesses.find((b) => b.id === selectedBusinessId);
  if (!business) return null;

  const bizLocations = locations.filter((l) => l.businessId === business.id);
  const bizManagers = staff.filter((s) => s.businessId === business.id && s.role === 'manager');

  const handleAddLocation = () => {
    if (!locName.trim()) return;
    addLocation(business.id, locName.trim(), locAddress.trim(), locCity.trim(), locPhone.trim());
    setLocName('');
    setLocAddress('');
    setLocCity('');
    setLocPhone('');
    setShowLocForm(false);
  };

  const handleAddManager = () => {
    if (!mgrName.trim() || !mgrEmail.trim()) return;
    addStaff(mgrName.trim(), mgrEmail.trim(), 'manager', business.id, null);
    setMgrName('');
    setMgrEmail('');
    setShowMgrForm(false);
  };

  const inputClass =
    'w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 transition-colors';

  return (
    <div className="max-w-4xl">
      {/* Back */}
      <button
        onClick={() => navigateTo('businesses')}
        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 font-medium mb-4 transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Back to Businesses
      </button>

      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 21h18M3 7v14M21 7v14M6 7V4a1 1 0 011-1h10a1 1 0 011 1v3" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{business.name}</h2>
            <p className="text-sm text-gray-400">
              {business.description && <span>{business.description} • </span>}
              {business.contactEmail || 'No email'}
            </p>
          </div>
        </div>
      </div>

      {/* Locations */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Locations ({bizLocations.length})
          </h3>
          <button
            onClick={() => setShowLocForm(true)}
            className="text-xs text-purple-600 hover:text-purple-700 font-medium transition-colors"
          >
            + Add Location
          </button>
        </div>

        {showLocForm && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-3">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-[11px] text-gray-500 font-medium block mb-1">Location Name *</label>
                <input type="text" value={locName} onChange={(e) => setLocName(e.target.value)} placeholder="e.g. Downtown Branch" className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-500 font-medium block mb-1">City</label>
                <input type="text" value={locCity} onChange={(e) => setLocCity(e.target.value)} placeholder="e.g. Sarajevo" className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-500 font-medium block mb-1">Address</label>
                <input type="text" value={locAddress} onChange={(e) => setLocAddress(e.target.value)} placeholder="Street address" className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-500 font-medium block mb-1">Phone</label>
                <input type="text" value={locPhone} onChange={(e) => setLocPhone(e.target.value)} placeholder="+387..." className={inputClass} />
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleAddLocation} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium transition-colors">Save</button>
              <button onClick={() => { setShowLocForm(false); setLocName(''); setLocAddress(''); setLocCity(''); setLocPhone(''); }} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-medium transition-colors">Cancel</button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {bizLocations.map((loc) => {
            const wrkCount = staff.filter((s) => s.locationId === loc.id && s.role === 'worker').length;
            return (
              <div
                key={loc.id}
                onClick={() => navigateTo('locationDetail', business.id, loc.id)}
                className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:border-gray-200 cursor-pointer transition-colors group"
              >
                <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center text-green-600 shrink-0">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700">{loc.name}</p>
                  <p className="text-[11px] text-gray-400 truncate">
                    {[loc.address, loc.city].filter(Boolean).join(', ') || 'No address'}
                    {loc.phone && ` • ${loc.phone}`}
                  </p>
                </div>
                <span className="text-[11px] text-gray-400 bg-gray-50 px-2 py-1 rounded-md shrink-0">
                  {wrkCount} worker{wrkCount !== 1 ? 's' : ''}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Delete location "${loc.name}"?`)) deleteLocation(loc.id);
                  }}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                  </svg>
                </button>
              </div>
            );
          })}
          {bizLocations.length === 0 && !showLocForm && (
            <p className="text-sm text-gray-400 text-center py-6">No locations yet — add one above</p>
          )}
        </div>
      </div>

      {/* Managers */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Managers ({bizManagers.length})
          </h3>
          <button
            onClick={() => setShowMgrForm(true)}
            className="text-xs text-purple-600 hover:text-purple-700 font-medium transition-colors"
          >
            + Add Manager
          </button>
        </div>

        {showMgrForm && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-3">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-[11px] text-gray-500 font-medium block mb-1">Full Name *</label>
                <input type="text" value={mgrName} onChange={(e) => setMgrName(e.target.value)} placeholder="John Doe" className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-500 font-medium block mb-1">Email *</label>
                <input type="email" value={mgrEmail} onChange={(e) => setMgrEmail(e.target.value)} placeholder="manager@email.com" className={inputClass} />
              </div>
            </div>
            <p className="text-[11px] text-gray-400 mb-3">This user will be assigned the <span className="text-amber-600 font-medium">Manager</span> role with access to all locations of {business.name}.</p>
            <div className="flex gap-2">
              <button onClick={handleAddManager} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium transition-colors">Save</button>
              <button onClick={() => { setShowMgrForm(false); setMgrName(''); setMgrEmail(''); }} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-medium transition-colors">Cancel</button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {bizManagers.map((mgr) => (
            <div key={mgr.id} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 group">
              <div className="w-9 h-9 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 text-xs font-bold">
                {mgr.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700">{mgr.name}</p>
                <p className="text-[11px] text-gray-400">{mgr.email}</p>
              </div>
              <span className="text-[10px] font-medium bg-amber-50 text-amber-700 px-2 py-1 rounded-md uppercase tracking-wider">
                Manager
              </span>
              <button
                onClick={() => { if (confirm(`Remove manager "${mgr.name}"?`)) deleteStaff(mgr.id); }}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
              </button>
            </div>
          ))}
          {bizManagers.length === 0 && !showMgrForm && (
            <p className="text-sm text-gray-400 text-center py-6">No managers assigned yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
