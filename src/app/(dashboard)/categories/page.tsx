'use client';

import { useEffect, useState } from 'react';
import { Loader2, FolderTree } from 'lucide-react';
import type { Category } from '@/src/types/database';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/categories')
      .then((r) => r.json())
      .then((d) => {
        setCategories(d.data ?? []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1
          className="font-display text-3xl font-black tracking-tight md:text-4xl"
          style={{
            color: '#064e3b',
            textShadow:
              '2px 2px 0px rgba(255,255,255,0.8), 4px 4px 12px rgba(6,78,59,0.15)',
          }}
        >
          Categories
        </h1>
        <p className="mt-1.5 text-sm font-medium" style={{ color: '#78716c' }}>
          {loading
            ? 'Loading...'
            : `${categories.length} categories in your store`}
        </p>
      </div>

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
      ) : categories.length === 0 ? (
        <div
          className="rounded-3xl py-20 text-center"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            boxShadow:
              '8px 8px 24px rgba(22,163,74,0.08), -6px -6px 18px rgba(255,255,255,0.9)',
          }}
        >
          <FolderTree
            className="mx-auto mb-4 h-12 w-12"
            style={{ color: '#16a34a' }}
          />
          <h3
            className="font-display text-xl font-black"
            style={{ color: '#064e3b' }}
          >
            No categories
          </h3>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex flex-col items-center gap-3 rounded-3xl p-5 transition-all hover:-translate-y-1"
              style={{
                background:
                  'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
                boxShadow:
                  '8px 8px 20px rgba(22,163,74,0.08), -6px -6px 18px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(22,163,74,0.02), inset 2px 2px 6px rgba(255,255,255,0.9)',
              }}
            >
              {/* Icon in clay square */}
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
                style={{
                  background:
                    'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                  boxShadow:
                    'inset -2px -2px 6px rgba(22,163,74,0.08), inset 2px 2px 6px rgba(255,255,255,0.7)',
                }}
              >
                {category.icon ?? '🛒'}
              </div>

              {/* Name */}
              <span
                className="line-clamp-2 text-center text-xs font-bold sm:text-sm"
                style={{ color: '#064e3b' }}
              >
                {category.name}
              </span>

              {/* Count badge */}
              <span
                className="rounded-xl px-2.5 py-1 text-[10px] font-black"
                style={{
                  background:
                    'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                  color: '#92400e',
                  boxShadow:
                    'inset -1px -1px 3px rgba(217,119,6,0.1), inset 1px 1px 3px rgba(255,255,255,0.8)',
                }}
              >
                #{category.display_order}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}