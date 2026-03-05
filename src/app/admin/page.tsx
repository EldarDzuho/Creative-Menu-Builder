'use client';

import dynamic from 'next/dynamic';

const AdminPanel = dynamic(() => import('@/components/admin/AdminPanel'), {
  ssr: false,
  loading: () => (
    <div className="h-screen flex items-center justify-center bg-gray-50">
      <p className="text-gray-400 text-sm">Loading admin panel...</p>
    </div>
  ),
});

export default function AdminPage() {
  return <AdminPanel />;
}
