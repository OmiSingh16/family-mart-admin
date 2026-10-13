'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Package,
  FolderTree,
  ExternalLink,
  MessageCircle,
  LogOut,
} from 'lucide-react';
import { logout } from '@/src/lib/auth';
import { toast } from 'sonner';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/categories', label: 'Categories', icon: FolderTree },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const customerUrl =
    process.env.NEXT_PUBLIC_CUSTOMER_SITE_URL ||
    'https://familymart.vercel.app';
  const whatsappNumber = '919876543210';

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    router.push('/login');
  };

  const NavContent = () => (
    <>
      {/* Logo */}
      <div
        className="flex h-20 items-center gap-3 border-b px-6"
        style={{ borderColor: 'rgba(22,163,74,0.1)' }}
      >
        <div
          className="flex h-11 w-11 items-center justify-center rounded-2xl text-xl"
          style={{
            background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
            boxShadow:
              '5px 5px 12px rgba(22,163,74,0.3), -3px -3px 10px rgba(255,255,255,0.9), inset -2px -2px 4px rgba(0,0,0,0.15), inset 2px 2px 4px rgba(255,255,255,0.25)',
          }}
        >
          🛒
        </div>
        <div>
          <div
            className="font-display text-base font-black"
            style={{
              background: 'linear-gradient(135deg, #15803d 0%, #16a34a 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Family Mart
          </div>
          <div
            className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest"
            style={{ color: '#a8a29e' }}
          >
            Admin Panel
          </div>
        </div>
      </div>

      {/* Main nav */}
      <nav className="flex-1 space-y-2 p-4">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5"
              style={
                isActive
                  ? {
                      background:
                        'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
                      color: '#ffffff',
                      boxShadow:
                        '6px 6px 14px rgba(22,163,74,0.3), -3px -3px 10px rgba(255,255,255,0.4), inset -2px -2px 4px rgba(0,0,0,0.15), inset 2px 2px 4px rgba(255,255,255,0.25)',
                    }
                  : {
                      background:
                        'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
                      color: '#57534e',
                      boxShadow:
                        '3px 3px 8px rgba(22,163,74,0.06), -2px -2px 6px rgba(255,255,255,0.9), inset -1px -1px 2px rgba(22,163,74,0.02), inset 1px 1px 2px rgba(255,255,255,0.9)',
                    }
              }
            >
              <item.icon
                className="h-4 w-4"
                strokeWidth={isActive ? 2.5 : 2}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Quick links */}
      <div
        className="space-y-1.5 border-t p-4"
        style={{ borderColor: 'rgba(22,163,74,0.1)' }}
      >
        <div
          className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest"
          style={{ color: '#a8a29e' }}
        >
          Quick Links
        </div>

        <a
          href={customerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium transition-all hover:-translate-y-0.5"
          style={{
            background:
              'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            color: '#57534e',
            boxShadow:
              '3px 3px 8px rgba(22,163,74,0.06), -2px -2px 6px rgba(255,255,255,0.9)',
          }}
        >
          <ExternalLink className="h-4 w-4" style={{ color: '#16a34a' }} />
          View Site
        </a>

        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium transition-all hover:-translate-y-0.5"
          style={{
            background:
              'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            color: '#57534e',
            boxShadow:
              '3px 3px 8px rgba(22,163,74,0.06), -2px -2px 6px rgba(255,255,255,0.9)',
          }}
        >
          <MessageCircle className="h-4 w-4" style={{ color: '#25D366' }} />
          WhatsApp
        </a>
      </div>

      {/* Logout — desktop */}
      <div
        className="border-t p-4"
        style={{ borderColor: 'rgba(22,163,74,0.1)' }}
      >
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all hover:-translate-y-0.5"
          style={{
            background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
            color: '#dc2626',
            boxShadow:
              '3px 3px 8px rgba(220,38,38,0.08), -2px -2px 6px rgba(255,255,255,0.9), inset -1px -1px 2px rgba(220,38,38,0.03), inset 1px 1px 2px rgba(255,255,255,0.9)',
          }}
        >
          <LogOut className="h-4 w-4" strokeWidth={2.5} />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden w-64 flex-col border-r md:flex"
        style={{
          background:
            'linear-gradient(135deg, #faf7f0 0%, #fffef9 50%, #f5f0e6 100%)',
          borderColor: 'rgba(22,163,74,0.1)',
        }}
      >
        <NavContent />
      </aside>

      {/* Mobile Topbar — Fixed */}
      <div
        className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between px-4 md:hidden"
        style={{
          background: 'linear-gradient(135deg, #faf7f0 0%, #fffef9 100%)',
          boxShadow: '0 4px 20px rgba(22,163,74,0.08)',
          borderBottom: '1px solid rgba(22,163,74,0.1)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl text-base"
            style={{
              background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
              boxShadow:
                '4px 4px 10px rgba(22,163,74,0.3), -2px -2px 8px rgba(255,255,255,0.9), inset -2px -2px 4px rgba(0,0,0,0.15), inset 2px 2px 4px rgba(255,255,255,0.25)',
            }}
          >
            🛒
          </div>
          <div className="flex flex-col">
            <span
              className="font-display text-sm font-black leading-none"
              style={{
                background: 'linear-gradient(135deg, #15803d 0%, #16a34a 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Family Mart
            </span>
            <span
              className="mt-0.5 text-[9px] font-semibold uppercase tracking-widest"
              style={{ color: '#a8a29e' }}
            >
              Admin
            </span>
          </div>
        </Link>

        {/* Right side: View Site + Logout */}
        <div className="flex items-center gap-2">
          {/* View Site */}
          <a
            href={customerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 w-10 items-center justify-center rounded-2xl transition-all hover:-translate-y-0.5 active:translate-y-0"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
              color: '#16a34a',
              boxShadow:
                '3px 3px 8px rgba(22,163,74,0.1), -2px -2px 6px rgba(255,255,255,1), inset -1px -1px 2px rgba(22,163,74,0.02), inset 1px 1px 2px rgba(255,255,255,0.9)',
            }}
            aria-label="View customer site"
          >
            <ExternalLink className="h-4 w-4" strokeWidth={2.5} />
          </a>

          {/* Logout icon button */}
          <button
            onClick={handleLogout}
            className="flex h-10 w-10 items-center justify-center rounded-2xl transition-all hover:-translate-y-0.5 active:translate-y-0"
            style={{
              background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
              color: '#dc2626',
              boxShadow:
                '3px 3px 8px rgba(220,38,38,0.1), -2px -2px 6px rgba(255,255,255,1), inset -1px -1px 2px rgba(220,38,38,0.03), inset 1px 1px 2px rgba(255,255,255,0.9)',
            }}
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </>
  );
}