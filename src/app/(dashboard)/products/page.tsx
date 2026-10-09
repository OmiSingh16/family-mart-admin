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

  // Initial fetch
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Debounced search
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
    <div className="pt-4">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-bold text-3xl text-gray-900">Products</h1>
          <p className="mt-1 text-sm text-gray-600">
            {loading
              ? 'Loading...'
              : `${products.length} product${products.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex h-10 w-10 items-center justify-center rounded-lg border bg-white text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            aria-label="Refresh"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            />
          </button>

          <Link
            href="/products/bulk"
            className="inline-flex h-10 items-center gap-2 rounded-lg border bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <Upload className="h-4 w-4" />
            Bulk Upload
          </Link>

          <Link
            href="/products/new"
            className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition hover:opacity-90"
            style={{ backgroundColor: '#16a34a' }}
          >
            <Plus className="h-4 w-4" />
            Add New
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="h-10 w-full rounded-lg border bg-white pl-9 pr-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* Status filter */}
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as any)}
          className="h-10 rounded-lg border bg-white px-3 text-sm outline-none transition focus:border-emerald-500"
        >
          <option value="all">All Products</option>
          <option value="active">Active Only</option>
          <option value="hidden">Hidden Only</option>
        </select>

        {/* Sort */}
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="h-10 rounded-lg border bg-white px-3 text-sm outline-none transition focus:border-emerald-500"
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
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-white py-20 text-center">
          <Package className="mx-auto mb-4 h-12 w-12 text-gray-300" />
          <h3 className="font-semibold text-lg text-gray-900">
            No products found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {search
              ? `No results for "${search}"`
              : 'Add your first product to get started'}
          </p>
          {!search && (
            <Link
              href="/products/new"
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white"
              style={{ backgroundColor: '#16a34a' }}
            >
              <Plus className="h-4 w-4" />
              Add First Product
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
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