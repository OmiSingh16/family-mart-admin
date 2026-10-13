'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  MoreVertical,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { formatCurrency } from '@/src/lib/utils';
import type { Product } from '@/src/types/database';

interface Props {
  product: Product & {
    category?: {
      id: string;
      name: string;
      slug: string;
      icon: string | null;
    } | null;
  };
  onDeleted?: (id: string) => void;
  onToggled?: (id: string, is_active: boolean) => void;
}

export function ProductCard({ product, onDeleted, onToggled }: Props) {
  const [isActive, setIsActive] = useState(product.is_active);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleToggle = async () => {
    const newStatus = !isActive;
    setIsActive(newStatus);

    try {
      const res = await fetch('/api/admin/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: product.id, is_active: newStatus }),
      });

      if (!res.ok) throw new Error('Failed to update');

      toast.success(newStatus ? 'Product visible' : 'Product hidden');
      onToggled?.(product.id, newStatus);
    } catch {
      setIsActive(!newStatus);
      toast.error('Failed to update');
    }
    setMenuOpen(false);
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products?id=${product.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete');

      toast.success('Product deleted');
      onDeleted?.(product.id);
    } catch {
      toast.error('Failed to delete');
      setDeleting(false);
    }
    setMenuOpen(false);
  };

  return (
    <div
      className="group relative flex flex-col overflow-hidden rounded-3xl transition-all hover:-translate-y-1"
      style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
        boxShadow:
          '8px 8px 20px rgba(22,163,74,0.08), -6px -6px 18px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(22,163,74,0.02), inset 2px 2px 6px rgba(255,255,255,0.9)',
        opacity: isActive ? 1 : 0.65,
      }}
    >
      {/* Image */}
      <Link
        href={`/products/${product.id}/edit`}
        className="relative block aspect-square overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #faf7f0 0%, #f5f0e6 100%)',
        }}
      >
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">
            🛒
          </div>
        )}

        {/* Status badge — clay */}
        <div
          className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[10px] font-black uppercase tracking-wide"
          style={
            isActive
              ? {
                  background:
                    'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
                  color: '#ffffff',
                  boxShadow:
                    '4px 4px 10px rgba(22,163,74,0.3), inset -1px -1px 3px rgba(0,0,0,0.1), inset 1px 1px 3px rgba(255,255,255,0.2)',
                }
              : {
                  background:
                    'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
                  color: '#ffffff',
                  boxShadow:
                    '4px 4px 10px rgba(107,114,128,0.3), inset -1px -1px 3px rgba(0,0,0,0.1), inset 1px 1px 3px rgba(255,255,255,0.2)',
                }
          }
        >
          {isActive ? '● Active' : '○ Hidden'}
        </div>

        {/* Offer badge */}
        {product.is_offer && (
          <div
            className="absolute right-3 top-3 inline-flex items-center rounded-xl px-2.5 py-1 text-[10px] font-black uppercase tracking-wide"
            style={{
              background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              color: '#ffffff',
              boxShadow:
                '4px 4px 10px rgba(249,115,22,0.35), inset -1px -1px 3px rgba(0,0,0,0.1), inset 1px 1px 3px rgba(255,255,255,0.2)',
            }}
          >
            🔥 Offer
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link href={`/products/${product.id}/edit`}>
          <h3
            className="line-clamp-2 text-sm font-bold transition-colors hover:text-emerald-700"
            style={{ color: '#111827' }}
          >
            {product.name}
          </h3>
        </Link>

        <p className="text-xs font-medium" style={{ color: '#78716c' }}>
          {product.unit}
        </p>

        {/* Price */}
        <div className="mt-1 flex items-baseline gap-1.5">
          <span
            className="text-lg font-black"
            style={{ color: '#064e3b' }}
          >
            {formatCurrency(product.selling_price)}
          </span>
          {product.discount_percent > 0 && (
            <span
              className="text-xs line-through"
              style={{ color: '#a8a29e' }}
            >
              {formatCurrency(product.mrp)}
            </span>
          )}
        </div>

        {/* Category */}
        {product.category && (
          <p
            className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide"
            style={{ color: '#a8a29e' }}
          >
            {product.category.icon} {product.category.name}
          </p>
        )}
      </div>

      {/* Menu button — clay */}
      <div className="absolute right-3 bottom-3">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setMenuOpen(!menuOpen);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-xl transition-all hover:-translate-y-0.5"
          style={{
            background:
              'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            color: '#16a34a',
            boxShadow:
              '4px 4px 12px rgba(22,163,74,0.15), -3px -3px 10px rgba(255,255,255,1), inset -1px -1px 2px rgba(22,163,74,0.03), inset 1px 1px 2px rgba(255,255,255,0.9)',
          }}
          aria-label="Menu"
        >
          <MoreVertical className="h-4 w-4" strokeWidth={2.5} />
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
            />
            <div
              className="absolute bottom-12 right-0 z-20 w-44 overflow-hidden rounded-2xl"
              style={{
                background:
                  'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
                boxShadow:
                  '8px 8px 24px rgba(22,163,74,0.15), -4px -4px 16px rgba(255,255,255,0.9), inset -1px -1px 3px rgba(22,163,74,0.03), inset 1px 1px 3px rgba(255,255,255,0.9)',
              }}
            >
              <Link
                href={`/products/${product.id}/edit`}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-emerald-50"
                style={{ color: '#16a34a' }}
              >
                <Edit3 className="h-4 w-4" strokeWidth={2.5} />
                Edit Product
              </Link>

              <button
                onClick={handleToggle}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-amber-50"
                style={{ color: '#d97706' }}
              >
                {isActive ? (
                  <>
                    <EyeOff className="h-4 w-4" strokeWidth={2.5} />
                    Hide Product
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" strokeWidth={2.5} />
                    Show Product
                  </>
                )}
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex w-full items-center gap-2 border-t px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-red-50 disabled:opacity-60"
                style={{
                  color: '#dc2626',
                  borderColor: 'rgba(22,163,74,0.1)',
                }}
              >
                <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                {deleting ? 'Deleting...' : 'Delete Product'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}