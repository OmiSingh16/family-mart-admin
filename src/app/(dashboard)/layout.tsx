'use client';

import { useAuth } from '@/src/hooks/useAuth';
import { Sidebar } from '@/src/components/admin/Sidebar';
import { MobileNav } from '@/src/components/admin/MobileNav';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { authed, loading } = useAuth();

  if (loading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{
          background:
            'linear-gradient(135deg, #faf7f0 0%, #fffef9 50%, #f5f0e6 100%)',
        }}
      >
        <div
          className="flex h-20 w-20 items-center justify-center rounded-3xl"
          style={{
            background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
            boxShadow:
              '8px 8px 20px rgba(22,163,74,0.35), -4px -4px 16px rgba(255,255,255,0.4), inset -2px -2px 6px rgba(0,0,0,0.15), inset 2px 2px 6px rgba(255,255,255,0.25)',
          }}
        >
          <Loader2 className="h-9 w-9 animate-spin text-white" />
        </div>
      </div>
    );
  }

  if (!authed) return null;

  return (
    <div
      className="flex min-h-screen"
      style={{
        background:
          'linear-gradient(135deg, #faf7f0 0%, #fffef9 50%, #f5f0e6 100%)',
        backgroundAttachment: 'fixed',
      }}
    >
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <main className="flex-1 p-4 pt-20 pb-28 md:p-8 md:pt-8 md:pb-8">
  {children}
</main>
      </div>

      {/* Mobile bottom navigation */}
      <MobileNav />
    </div>
  );
}