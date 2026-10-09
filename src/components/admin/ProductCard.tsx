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
      className={`group relative flex flex-col overflow-hidden rounded-xl border bg-white transition-all hover:shadow-lg ${
        !isActive ? 'opacity-60' : ''
      }`}
    >
      {/* Image */}
      <Link
        href={`/products/${product.id}/edit`}
        className="relative block aspect-square overflow-hidden bg-gray-50"
      >
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">
            🛒
          </div>
        )}

        {/* Status badge */}
        <div
          className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            isActive
              ? 'bg-emerald-500 text-white'
              : 'bg-gray-400 text-white'
          }`}
        >
          {isActive ? '● Active' : '○ Hidden'}
        </div>

        {/* Offer badge */}
        {product.is_offer && (
          <div className="absolute right-2 top-2 rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-bold text-white">
            OFFER
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-gray-900">
          {product.name}
        </h3>

        <p className="text-xs text-gray-500">{product.unit}</p>

        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="text-base font-bold text-gray-900">
            {formatCurrency(product.selling_price)}
          </span>
          {product.discount_percent > 0 && (
            <span className="text-xs text-gray-400 line-through">
              {formatCurrency(product.mrp)}
            </span>
          )}
        </div>

        {product.category && (
          <p className="mt-0.5 text-[10px] text-gray-400">
            {product.category.icon} {product.category.name}
          </p>
        )}
      </div>

      {/* Menu button */}
      <div className="absolute right-2 bottom-2">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setMenuOpen(!menuOpen);
          }}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-600 shadow-md transition hover:bg-gray-100"
        >
          <MoreVertical className="h-4 w-4" />
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute bottom-10 right-0 z-20 w-40 overflow-hidden rounded-lg border bg-white shadow-lg">
              <Link
                href={`/products/${product.id}/edit`}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Link>
              <button
                onClick={handleToggle}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                {isActive ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Show
                  </>
                )}
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex w-full items-center gap-2 border-t px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}