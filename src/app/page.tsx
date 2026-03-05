'use client';

import dynamic from 'next/dynamic';

const BusinessDashboard = dynamic(
  () => import('@/components/dashboard/BusinessDashboard'),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400 text-sm">Loading dashboard...</p>
      </div>
    ),
  },
);

export default function Home() {
  return <BusinessDashboard />;
}

