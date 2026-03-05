'use client';

import React from 'react';
import { useAdminStore } from '@/store/adminStore';

export default function DashboardView() {
  const businesses = useAdminStore((s) => s.businesses);
  const locations = useAdminStore((s) => s.locations);
  const staff = useAdminStore((s) => s.staff);
  const menuAssignments = useAdminStore((s) => s.menuAssignments);
  const navigateTo = useAdminStore((s) => s.navigateTo);

  const managers = staff.filter((s) => s.role === 'manager');
  const workers = staff.filter((s) => s.role === 'worker');

  const stats = [
    { label: 'Businesses', value: businesses.length, color: 'bg-blue-50 text-blue-600' },
    { label: 'Locations', value: locations.length, color: 'bg-green-50 text-green-600' },
    { label: 'Managers', value: managers.length, color: 'bg-amber-50 text-amber-600' },
    { label: 'Workers', value: workers.length, color: 'bg-cyan-50 text-cyan-600' },
    { label: 'Menus', value: menuAssignments.length, color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="max-w-5xl">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Dashboard</h2>
      <p className="text-sm text-gray-400 mb-6">Overview of all businesses, locations and staff</p>

      {/* Stats Grid */}
      <div className="grid grid-cols-5 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className={`text-2xl font-bold ${stat.color.split(' ')[1]}`}>{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1 font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Businesses */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-700">Recent Businesses</h3>
          <button
            onClick={() => navigateTo('businesses')}
            className="text-xs text-purple-600 hover:text-purple-700 font-medium transition-colors"
          >
            View all →
          </button>
        </div>

        {businesses.length === 0 ? (
          <div className="text-center py-8">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mx-auto mb-3 text-gray-300">
              <path d="M3 21h18M3 7v14M21 7v14M6 7V4a1 1 0 011-1h10a1 1 0 011 1v3M9 21v-4h6v4" />
            </svg>
            <p className="text-sm text-gray-400">No businesses yet</p>
            <button
              onClick={() => navigateTo('businesses')}
              className="mt-3 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium transition-colors"
            >
              + Add Business
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {businesses.slice(-5).reverse().map((biz) => {
              const locCount = locations.filter((l) => l.businessId === biz.id).length;
              const staffCount = staff.filter((s) => s.businessId === biz.id).length;
              return (
                <div
                  key={biz.id}
                  onClick={() => navigateTo('businessDetail', biz.id)}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 21h18M3 7v14M21 7v14M6 7V4a1 1 0 011-1h10a1 1 0 011 1v3" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{biz.name}</p>
                    <p className="text-[11px] text-gray-400">{biz.contactEmail}</p>
                  </div>
                  <div className="flex gap-4 text-[11px] text-gray-400 shrink-0">
                    <span>{locCount} location{locCount !== 1 ? 's' : ''}</span>
                    <span>{staffCount} staff</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
