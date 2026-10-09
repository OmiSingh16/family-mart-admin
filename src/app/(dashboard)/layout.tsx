'use client';

import { useAuth } from '@/src/hooks/useAuth';
import { Sidebar } from '@/src/components/admin/Sidebar';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { authed, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!authed) return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <main className="flex-1 p-4 pt-20 md:p-8 md:pt-8">{children}</main>
      </div>
    </div>
  );
}