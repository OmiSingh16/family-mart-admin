'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Package,
  FolderTree,
  ExternalLink,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/categories', label: 'Categories', icon: FolderTree },
  { href: '/products/new', label: 'Add', icon: null }, // Center button — special
];

export function MobileNav() {
  const pathname = usePathname();

  const customerUrl =
    process.env.NEXT_PUBLIC_CUSTOMER_SITE_URL ||
    'https://familymart.vercel.app';

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* Main bar with center cutout */}
      <div className="relative mx-auto mb-3 max-w-md px-4">
        {/* Background bar */}
        <div
          className="absolute inset-x-4 bottom-0 top-4 rounded-3xl"
          style={{
            background:
              'linear-gradient(135deg, #faf7f0 0%, #fffef9 50%, #f5f0e6 100%)',
            boxShadow:
              '0 -8px 32px rgba(22,163,74,0.15), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(22,163,74,0.08)',
            backdropFilter: 'blur(12px)',
          }}
        />

        {/* Nav items row */}
        <div className="relative grid grid-cols-4 items-end gap-2 pt-4">
          {/* Home */}
          <NavItem
            href="/"
            label="Home"
            icon={Home}
            active={
              pathname === '/' || pathname === '/dashboard'
            }
          />

          {/* Products */}
          <NavItem
            href="/products"
            label="Products"
            icon={Package}
            active={
              pathname === '/products' ||
              (pathname.startsWith('/products') &&
                pathname !== '/products/new' &&
                pathname !== '/products/bulk')
            }
          />

          {/* Categories */}
          <NavItem
            href="/categories"
            label="Categories"
            icon={FolderTree}
            active={pathname.startsWith('/categories')}
          />

          {/* View Site */}
          <a
            href={customerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1 pb-2 text-center"
          >
            <div className="flex h-10 w-10 items-center justify-center">
              <ExternalLink
                className="h-5 w-5"
                style={{ color: '#16a34a' }}
                strokeWidth={2}
              />
            </div>
            <span
              className="text-[9px] font-bold"
              style={{ color: '#57534e' }}
            >
              Site
            </span>
          </a>
        </div>

        {/* Center floating Add button — SMALL CIRCLE */}
        <Link
          href="/products/new"
          className="absolute left-1/2 -translate-x-1/2 -top-3 flex h-12 w-12 items-center justify-center rounded-full transition-all hover:-translate-x-1/2 hover:-translate-y-1 active:scale-95"
          style={{
            background:
              'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
            color: '#ffffff',
            boxShadow:
              '0 8px 20px rgba(22,163,74,0.4), 0 -2px 8px rgba(255,255,255,0.6), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
          }}
          aria-label="Add product"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </Link>
      </div>
    </nav>
  );
}

// =====================================================
// NavItem Component
// =====================================================
interface NavItemProps {
  href: string;
  label: string;
  icon: any;
  active: boolean;
}

function NavItem({ href, label, icon: Icon, active }: NavItemProps) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-1 pb-2 text-center transition-all active:scale-95"
    >
      <div
        className="flex h-10 w-10 items-center justify-center rounded-2xl transition-all"
        style={
          active
            ? {
                background:
                  'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
                boxShadow:
                  '4px 4px 10px rgba(22,163,74,0.3), -2px -2px 8px rgba(255,255,255,0.5), inset -1px -1px 3px rgba(0,0,0,0.1), inset 1px 1px 3px rgba(255,255,255,0.2)',
              }
            : {
                background:
                  'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
                boxShadow:
                  '3px 3px 8px rgba(22,163,74,0.06), -2px -2px 6px rgba(255,255,255,1), inset -1px -1px 2px rgba(22,163,74,0.02), inset 1px 1px 2px rgba(255,255,255,0.9)',
              }
        }
      >
        <Icon
          className="h-5 w-5"
          style={{ color: active ? '#ffffff' : '#16a34a' }}
          strokeWidth={active ? 2.5 : 2}
        />
      </div>
      <span
        className="text-[9px] font-bold"
        style={{ color: active ? '#16a34a' : '#57534e' }}
      >
        {label}
      </span>
    </Link>
  );
}