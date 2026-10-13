'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Upload,
  Loader2,
  Package,
  RefreshCw,
  X,
} from 'lucide-react';
import { ProductCard } from '@/src/components/admin/ProductCard';
import type { Product } from '@/src/types/database';

type ProductWithCategory = Product & {
  category?: {
    id: string;
    name: string;
    slug: string;
    icon: string | null;
  } | null;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'hidden'>('all');
  const [sort, setSort] = useState('newest');
  const [refreshing, setRefreshing] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (status !== 'all') params.set('status', status);
      if (sort) params.set('sort', sort);

      const res = await fetch(`/api/admin/products?${params.toString()}`);
      const data = await res.json();
      setProducts(data.data ?? []);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, status, sort]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 400);
    return () => clearTimeout(timer);
  }, [search, status, sort, fetchProducts]);

  const handleDeleted = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleToggled = (id: string, is_active: boolean) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, is_active } : p))
    );
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1
            className="font-display text-3xl font-black tracking-tight md:text-4xl"
            style={{
              color: '#064e3b',
              textShadow:
                '2px 2px 0px rgba(255,255,255,0.8), 4px 4px 12px rgba(6,78,59,0.15)',
            }}
          >
            Products
          </h1>
          <p
            className="mt-1.5 text-sm font-medium"
            style={{ color: '#78716c' }}
          >
            {loading
              ? 'Loading...'
              : `${products.length} product${products.length !== 1 ? 's' : ''} in your store`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Refresh — clay */}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex h-11 w-11 items-center justify-center rounded-2xl transition-all hover:-translate-y-0.5 disabled:opacity-50"
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
              color: '#16a34a',
              boxShadow:
                '4px 4px 12px rgba(22,163,74,0.1), -3px -3px 10px rgba(255,255,255,1), inset -1px -1px 3px rgba(22,163,74,0.03), inset 1px 1px 3px rgba(255,255,255,0.9)',
            }}
            aria-label="Refresh"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
              strokeWidth={2.5}
            />
          </button>

          {/* Bulk Upload — clay outline */}
          <Link
            href="/products/bulk"
            className="inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-bold transition-all hover:-translate-y-0.5"
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
              color: '#16a34a',
              border: '2px solid rgba(22,163,74,0.3)',
              boxShadow:
                '4px 4px 12px rgba(22,163,74,0.08), -3px -3px 10px rgba(255,255,255,0.9)',
            }}
          >
            <Upload className="h-4 w-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">Bulk Upload</span>
          </Link>

          {/* Add New — clay green */}
          <Link
            href="/products/new"
            className="inline-flex h-11 items-center gap-2 rounded-2xl px-5 text-sm font-bold text-white transition-all hover:-translate-y-0.5"
            style={{
              background:
                'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
              boxShadow:
                '6px 6px 16px rgba(22,163,74,0.35), -4px -4px 12px rgba(255,255,255,0.4), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
            }}
          >
            <Plus className="h-4 w-4" strokeWidth={3} />
            Add New
          </Link>
        </div>
      </div>

      {/* Filters — clay bar */}
      <div
        className="mb-6 flex flex-col gap-3 rounded-3xl p-4 sm:flex-row"
        style={{
          background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
          boxShadow:
            '6px 6px 20px rgba(22,163,74,0.06), -4px -4px 16px rgba(255,255,255,0.9), inset -1px -1px 3px rgba(22,163,74,0.02), inset 1px 1px 3px rgba(255,255,255,0.9)',
        }}
      >
        {/* Search */}
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: '#16a34a' }}
            strokeWidth={2.5}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="clay-input pl-11 pr-10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-xl transition hover:-translate-y-1/2 hover:scale-110"
              style={{
                background:
                  'linear-gradient(135deg, #f5f0e6 0%, #ece5d5 100%)',
                color: '#78716c',
                boxShadow:
                  '2px 2px 6px rgba(0,0,0,0.06), -2px -2px 5px rgba(255,255,255,0.9)',
              }}
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Status filter — clay select */}
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as any)}
          className="clay-input cursor-pointer sm:w-44"
          style={{ paddingRight: '2rem' }}
        >
          <option value="all">All Products</option>
          <option value="active">Active Only</option>
          <option value="hidden">Hidden Only</option>
        </select>

        {/* Sort */}
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="clay-input cursor-pointer sm:w-48"
          style={{ paddingRight: '2rem' }}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name_asc">Name (A-Z)</option>
          <option value="price_asc">Price (Low → High)</option>
          <option value="price_desc">Price (High → Low)</option>
        </select>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-3xl"
            style={{
              background:
                'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
              boxShadow:
                '8px 8px 20px rgba(22,163,74,0.35), -4px -4px 16px rgba(255,255,255,0.4), inset -2px -2px 6px rgba(0,0,0,0.15), inset 2px 2px 6px rgba(255,255,255,0.25)',
            }}
          >
            <Loader2 className="h-7 w-7 animate-spin text-white" />
          </div>
        </div>
      ) : products.length === 0 ? (
        <div
          className="rounded-3xl py-20 text-center"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            boxShadow:
              '8px 8px 24px rgba(22,163,74,0.08), -6px -6px 18px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(22,163,74,0.02), inset 2px 2px 6px rgba(255,255,255,0.9)',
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
            <Package
              className="h-10 w-10"
              style={{ color: '#16a34a' }}
              strokeWidth={2}
            />
          </div>

          <h3
            className="font-display text-xl font-black"
            style={{ color: '#064e3b' }}
          >
            No products found
          </h3>
          <p className="mt-2 text-sm" style={{ color: '#78716c' }}>
            {search
              ? `No results for "${search}"`
              : 'Add your first product to get started'}
          </p>

          {!search && (
            <Link
              href="/products/new"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm font-bold text-white transition-all hover:-translate-y-0.5"
              style={{
                background:
                  'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
                boxShadow:
                  '6px 6px 16px rgba(22,163,74,0.35), -4px -4px 12px rgba(255,255,255,0.4), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
              }}
            >
              <Plus className="h-4 w-4" strokeWidth={3} />
              Add First Product
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onDeleted={handleDeleted}
              onToggled={handleToggled}
            />
          ))}
        </div>
      )}
    </div>
  );
}