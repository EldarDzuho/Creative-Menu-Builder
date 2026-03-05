import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Panel | Menu Builder',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
