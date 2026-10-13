'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Package,
  FolderTree,
  Plus,
  Upload,
  Loader2,
  ArrowRight,
  TrendingUp,
  ShoppingCart,
} from 'lucide-react';
import type { Category, Product } from '@/src/types/database';

// =====================================================
// Retry helper — handles cold start 500s
// =====================================================
async function fetchWithRetry(
  url: string,
  retries = 3,
  delay = 500
): Promise<any> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        return await res.json();
      }
      console.warn(`Attempt ${i + 1} failed for ${url}: ${res.status}`);
    } catch (err) {
      console.warn(`Attempt ${i + 1} error for ${url}:`, err);
    }
    if (i < retries - 1) {
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  return { data: [] };
}

export default function DashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsData, categoriesData] = await Promise.all([
          fetchWithRetry('/api/admin/products'),
          fetchWithRetry('/api/admin/categories'),
        ]);

        setProducts(productsData.data ?? []);
        setCategories(categoriesData.data ?? []);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // =====================================================
  // Loading
  // =====================================================
  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-3xl"
          style={{
            background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
            boxShadow:
              '8px 8px 20px rgba(22,163,74,0.35), -4px -4px 16px rgba(255,255,255,0.4), inset -2px -2px 6px rgba(0,0,0,0.15), inset 2px 2px 6px rgba(255,255,255,0.25)',
          }}
        >
          <Loader2 className="h-7 w-7 animate-spin text-white" />
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* ============================== HEADER ============================== */}
      <div className="mb-8">
        <h1
          className="font-display text-3xl font-black tracking-tight md:text-4xl"
          style={{
            color: '#064e3b',
            textShadow:
              '2px 2px 0px rgba(255,255,255,0.8), 4px 4px 12px rgba(6,78,59,0.15)',
          }}
        >
          Welcome, Admin 👋
        </h1>
        <p className="mt-1.5 text-sm font-medium" style={{ color: '#78716c' }}>
          Manage your store at a glance
        </p>
      </div>

      {/* ============================== STATS CARDS ============================== */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Products Count */}
        <Link
          href="/products"
          className="group flex items-center gap-4 rounded-3xl p-5 transition-all hover:-translate-y-1"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            boxShadow:
              '8px 8px 20px rgba(22,163,74,0.08), -6px -6px 18px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(22,163,74,0.02), inset 2px 2px 6px rgba(255,255,255,0.9)',
          }}
        >
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{
              background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
              boxShadow:
                '6px 6px 14px rgba(22,163,74,0.3), -3px -3px 10px rgba(255,255,255,0.5), inset -2px -2px 4px rgba(0,0,0,0.15), inset 2px 2px 4px rgba(255,255,255,0.25)',
            }}
          >
            <Package className="h-7 w-7 text-white" strokeWidth={2.5} />
          </div>
          <div className="flex-1">
            <p
              className="font-display text-2xl font-black"
              style={{ color: '#064e3b' }}
            >
              {products.length}
            </p>
            <p
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: '#a8a29e' }}
            >
              Products
            </p>
          </div>
          <ArrowRight
            className="h-5 w-5 transition-transform group-hover:translate-x-1"
            style={{ color: '#16a34a' }}
            strokeWidth={2.5}
          />
        </Link>

        {/* Categories Count */}
        <Link
          href="/categories"
          className="group flex items-center gap-4 rounded-3xl p-5 transition-all hover:-translate-y-1"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            boxShadow:
              '8px 8px 20px rgba(22,163,74,0.08), -6px -6px 18px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(22,163,74,0.02), inset 2px 2px 6px rgba(255,255,255,0.9)',
          }}
        >
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              boxShadow:
                '6px 6px 14px rgba(245,158,11,0.3), -3px -3px 10px rgba(255,255,255,0.5), inset -2px -2px 4px rgba(0,0,0,0.15), inset 2px 2px 4px rgba(255,255,255,0.25)',
            }}
          >
            <FolderTree className="h-7 w-7 text-white" strokeWidth={2.5} />
          </div>
          <div className="flex-1">
            <p
              className="font-display text-2xl font-black"
              style={{ color: '#064e3b' }}
            >
              {categories.length}
            </p>
            <p
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: '#a8a29e' }}
            >
              Categories
            </p>
          </div>
          <ArrowRight
            className="h-5 w-5 transition-transform group-hover:translate-x-1"
            style={{ color: '#16a34a' }}
            strokeWidth={2.5}
          />
        </Link>

        {/* Add New Product CTA */}
        <Link
          href="/products/new"
          className="group flex items-center gap-4 rounded-3xl p-5 transition-all hover:-translate-y-1"
          style={{
            background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
            boxShadow:
              '8px 8px 20px rgba(22,163,74,0.35), -4px -4px 16px rgba(255,255,255,0.4), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
          }}
        >
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{
              background: 'rgba(255,255,255,0.2)',
              boxShadow:
                'inset -2px -2px 4px rgba(0,0,0,0.1), inset 2px 2px 4px rgba(255,255,255,0.2)',
            }}
          >
            <Plus className="h-7 w-7 text-white" strokeWidth={3} />
          </div>
          <div className="flex-1">
            <p className="font-display text-base font-black text-white">
              Add Product
            </p>
            <p className="text-xs font-medium text-white/80">
              Photo + AI auto-fill
            </p>
          </div>
        </Link>
      </div>

      {/* ============================== QUICK ACTIONS ============================== */}
      <div className="mb-8">
        <h2
          className="mb-4 font-display text-lg font-black"
          style={{ color: '#064e3b' }}
        >
          ⚡ Quick Actions
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: '/products/new',
              label: 'Add Product',
              icon: Plus,
              color: '#22c55e',
              bg: '#ecfdf5',
            },
            {
              href: '/products/bulk',
              label: 'Bulk Upload',
              icon: Upload,
              color: '#7c3aed',
              bg: '#f5f3ff',
            },
            {
              href: '/products',
              label: 'All Products',
              icon: Package,
              color: '#16a34a',
              bg: '#ecfdf5',
            },
            {
              href: '/categories',
              label: 'Categories',
              icon: FolderTree,
              color: '#d97706',
              bg: '#fef3c7',
            },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex items-center gap-3 rounded-2xl p-4 transition-all hover:-translate-y-1"
              style={{
                background: `linear-gradient(135deg, ${action.bg} 0%, #ffffff 100%)`,
                boxShadow:
                  '4px 4px 12px rgba(22,163,74,0.06), -3px -3px 10px rgba(255,255,255,0.9), inset -1px -1px 3px rgba(22,163,74,0.02), inset 1px 1px 3px rgba(255,255,255,0.9)',
              }}
            >
              <action.icon
                className="h-5 w-5"
                style={{ color: action.color }}
                strokeWidth={2.5}
              />
              <span
                className="text-sm font-bold"
                style={{ color: '#064e3b' }}
              >
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* ============================== CATEGORIES PREVIEW ============================== */}
      {categories.length > 0 && (
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2
              className="font-display text-lg font-black"
              style={{ color: '#064e3b' }}
            >
              📂 Categories
            </h2>
            <Link
              href="/categories"
              className="text-xs font-bold hover:underline"
              style={{ color: '#16a34a' }}
            >
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.id}
                href="/categories"
                className="flex flex-col items-center gap-2 rounded-2xl p-3 transition-all hover:-translate-y-1"
                style={{
                  background:
                    'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
                  boxShadow:
                    '4px 4px 12px rgba(22,163,74,0.06), -3px -3px 10px rgba(255,255,255,0.9), inset -1px -1px 3px rgba(22,163,74,0.02), inset 1px 1px 3px rgba(255,255,255,0.9)',
                }}
              >
                <div
                  className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl text-2xl"
                  style={{
                    background:
                      'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                    boxShadow:
                      'inset -2px -2px 4px rgba(22,163,74,0.08), inset 2px 2px 4px rgba(255,255,255,0.7)',
                  }}
                >
                  {category.image_url ? (
                    <Image
                      src={category.image_url}
                      alt={category.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <span>{category.icon ?? '🛒'}</span>
                  )}
                </div>
                <span
                  className="line-clamp-1 text-center text-[10px] font-bold"
                  style={{ color: '#064e3b' }}
                >
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ============================== RECENT PRODUCTS ============================== */}
      {products.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2
              className="font-display text-lg font-black"
              style={{ color: '#064e3b' }}
            >
              📦 Recent Products
            </h2>
            <Link
              href="/products"
              className="text-xs font-bold hover:underline"
              style={{ color: '#16a34a' }}
            >
              View All →
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 6).map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}/edit`}
                className="group flex items-center gap-3 rounded-2xl p-3 transition-all hover:-translate-y-1"
                style={{
                  background:
                    'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
                  boxShadow:
                    '4px 4px 12px rgba(22,163,74,0.06), -3px -3px 10px rgba(255,255,255,0.9), inset -1px -1px 3px rgba(22,163,74,0.02), inset 1px 1px 3px rgba(255,255,255,0.9)',
                }}
              >
                {/* ⭐ Product Image — actual image with clay inset */}
                <div
                  className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl"
                  style={{
                    background:
                      'linear-gradient(135deg, #faf7f0 0%, #f5f0e6 100%)',
                    boxShadow:
                      'inset -2px -2px 6px rgba(255,255,255,0.8), inset 2px 2px 6px rgba(22,163,74,0.06)',
                  }}
                >
                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      sizes="56px"
                      className="object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xl">
                      🛒
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="min-w-0 flex-1">
                  <p
                    className="line-clamp-1 text-sm font-bold"
                    style={{ color: '#064e3b' }}
                  >
                    {product.name}
                  </p>
                  <p
                    className="mt-0.5 line-clamp-1 text-xs font-medium"
                    style={{ color: '#78716c' }}
                  >
                    {product.unit}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <p
                      className="text-sm font-black"
                      style={{ color: '#16a34a' }}
                    >
                      ₹{product.selling_price}
                    </p>
                    {product.discount_percent > 0 && (
                      <p
                        className="text-[10px] line-through"
                        style={{ color: '#a8a29e' }}
                      >
                        ₹{product.mrp}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status Badge */}
                <div
                  className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full"
                  style={
                    product.is_active
                      ? {
                          background:
                            'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
                          boxShadow:
                            '3px 3px 8px rgba(22,163,74,0.3), -2px -2px 6px rgba(255,255,255,0.9)',
                        }
                      : {
                          background:
                            'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
                          boxShadow:
                            '3px 3px 8px rgba(107,114,128,0.3), -2px -2px 6px rgba(255,255,255,0.9)',
                        }
                  }
                />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ============================== EMPTY STATE ============================== */}
      {products.length === 0 && categories.length === 0 && (
        <div
          className="rounded-3xl py-20 text-center"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            boxShadow:
              '8px 8px 24px rgba(22,163,74,0.08), -6px -6px 18px rgba(255,255,255,0.9)',
          }}
        >
          <div
            className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full"
            style={{
              background:
                'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
              boxShadow:
                'inset -3px -3px 8px rgba(22,163,74,0.08), inset 3px 3px 8px rgba(255,255,255,0.7)',
            }}
          >
            <ShoppingCart
              className="h-10 w-10"
              style={{ color: '#16a34a' }}
              strokeWidth={2}
            />
          </div>
          <h3
            className="font-display text-xl font-black"
            style={{ color: '#064e3b' }}
          >
            Welcome to your store!
          </h3>
          <p className="mt-2 text-sm" style={{ color: '#78716c' }}>
            Add your first product to get started
          </p>
          <Link
            href="/products/new"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm font-bold text-white transition-all hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
              boxShadow:
                '8px 8px 20px rgba(22,163,74,0.35), -4px -4px 16px rgba(255,255,255,0.4), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
            }}
          >
            <Plus className="h-4 w-4" strokeWidth={3} />
            Add First Product
          </Link>
        </div>
      )}
    </div>
  );
}