'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Upload,
  Loader2,
  Check,
  X,
  Trash2,
  Sparkles,
  AlertCircle,
  Save,
} from 'lucide-react';
import { uploadImage } from '@/src/lib/imagekit';
import { toast } from 'sonner';
import type { Category } from '@/src/types/database';

interface BulkItem {
  id: string;
  file: File;
  previewUrl: string;
  imageUrl: string | null;
  status: 'uploading' | 'analyzing' | 'ready' | 'error';
  error?: string;
  name: string;
  description: string;
  category_id: string;
  unit: string;
  mrp: string;
  selling_price: string;
  stock_quantity: string;
  editing: boolean;
}

export default function BulkUploadPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<BulkItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.data ?? []))
      .catch(console.error);
  }, []);

  const handleFiles = async (files: FileList) => {
    const imageFiles = Array.from(files).filter((f) =>
      f.type.startsWith('image/')
    );

    if (imageFiles.length === 0) {
      toast.error('Please select image files');
      return;
    }

    if (imageFiles.length > 30) {
      toast.error('Maximum 30 photos at once');
      return;
    }

    const newItems: BulkItem[] = imageFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
      imageUrl: null,
      status: 'uploading',
      name: '',
      description: '',
      category_id: '',
      unit: '',
      mrp: '',
      selling_price: '',
      stock_quantity: '0',
      editing: false,
    }));

    setItems((prev) => [...prev, ...newItems]);

    for (const item of newItems) {
      await processItem(item.id, item.file);
    }
  };

  const processItem = async (itemId: string, file: File) => {
    try {
      const { url } = await uploadImage(file, '/products');

      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId
            ? { ...i, imageUrl: url, status: 'analyzing' }
            : i
        )
      );

      const aiRes = await fetch('/api/ai/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: url,
          categories: categories.map((c) => c.name),
        }),
      });

      if (!aiRes.ok) throw new Error('AI failed');

      const { data: ai } = await aiRes.json();

      const matchedCategory = categories.find(
        (c) =>
          c.name.toLowerCase() === ai.category.toLowerCase() ||
          c.name.toLowerCase().includes(ai.category.toLowerCase())
      );

      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId
            ? {
                ...i,
                status: 'ready',
                name: ai.name ?? '',
                description: ai.description ?? '',
                category_id: matchedCategory?.id ?? '',
                unit: ai.unit ?? '',
                mrp: String(ai.mrp ?? ''),
                selling_price: String(ai.sellingPrice ?? ''),
              }
            : i
        )
      );
    } catch (error: any) {
      console.error('Process error:', error);
      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId
            ? {
                ...i,
                status: 'error',
                error: error.message ?? 'Failed to process',
              }
            : i
        )
      );
    }
  };

  const updateItem = (id: string, field: keyof BulkItem, value: any) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const retryItem = async (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, status: 'uploading', error: undefined } : i
      )
    );

    await processItem(id, item.file);
  };

  const readyItems = items.filter(
    (i) =>
      i.status === 'ready' &&
      i.name &&
      i.category_id &&
      i.mrp &&
      i.selling_price
  );

  const canSave = readyItems.length > 0 && !saving;

  const handleSaveAll = async () => {
    if (readyItems.length === 0) {
      toast.error('No valid products to save');
      return;
    }

    setSaving(true);

    try {
      const products = readyItems.map((item) => ({
        name: item.name.trim(),
        description: item.description.trim(),
        category_id: item.category_id,
        unit: item.unit.trim(),
        mrp: Number(item.mrp),
        selling_price: Number(item.selling_price),
        stock_quantity: Number(item.stock_quantity) || 0,
        image_url: item.imageUrl ?? '',
        is_active: true,
      }));

      const res = await fetch('/api/admin/products/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Failed to save');
      }

      const { data } = await res.json();

      toast.success(`${data.created} products added!`);
      router.push('/products');
    } catch (error: any) {
      console.error('Save error:', error);
      toast.error(error.message ?? 'Failed to save');
      setSaving(false);
    }
  };

  const clearAll = () => {
    if (items.length === 0) return;
    if (!confirm('Remove all items?')) return;
    setItems([]);
  };

  return (
    <div className="mx-auto max-w-7xl">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <Link
          href="/products"
          className="flex h-11 w-11 items-center justify-center rounded-2xl transition-all hover:-translate-y-0.5"
          style={{
            background:
              'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            color: '#16a34a',
            boxShadow:
              '4px 4px 12px rgba(22,163,74,0.1), -3px -3px 10px rgba(255,255,255,1), inset -1px -1px 3px rgba(22,163,74,0.03), inset 1px 1px 3px rgba(255,255,255,0.9)',
          }}
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2.5} />
        </Link>
        <div className="flex-1">
          <h1
            className="font-display text-2xl font-black tracking-tight md:text-3xl"
            style={{
              color: '#064e3b',
              textShadow:
                '2px 2px 0px rgba(255,255,255,0.8), 4px 4px 12px rgba(6,78,59,0.15)',
            }}
          >
            Bulk Upload Products
          </h1>
          <p className="mt-1 text-sm font-medium" style={{ color: '#78716c' }}>
            Upload multiple photos — AI fills details for each
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={clearAll}
            className="inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-bold transition-all hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
              color: '#dc2626',
              border: '2px solid rgba(220,38,38,0.2)',
              boxShadow:
                '4px 4px 12px rgba(220,38,38,0.1), -3px -3px 10px rgba(255,255,255,0.9)',
            }}
          >
            <Trash2 className="h-4 w-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">Clear All</span>
          </button>
        )}
      </div>

      {/* Upload zone */}
      {items.length === 0 ? (
        <label
          className="flex cursor-pointer flex-col items-center justify-center gap-5 rounded-3xl py-20 transition-all hover:-translate-y-1"
          style={{
            background:
              'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            border: '2px dashed rgba(22,163,74,0.3)',
            boxShadow:
              '8px 8px 24px rgba(22,163,74,0.08), -6px -6px 18px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(22,163,74,0.02), inset 2px 2px 6px rgba(255,255,255,0.9)',
          }}
        >
          <div
            className="flex h-24 w-24 items-center justify-center rounded-3xl"
            style={{
              background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
              boxShadow:
                'inset -3px -3px 8px rgba(22,163,74,0.08), inset 3px 3px 8px rgba(255,255,255,0.7)',
            }}
          >
            <Upload
              className="h-11 w-11"
              style={{ color: '#16a34a' }}
              strokeWidth={2}
            />
          </div>

          <div className="text-center">
            <p
              className="font-display text-xl font-black"
              style={{ color: '#064e3b' }}
            >
              Drop 10-30 photos here
            </p>
            <p className="mt-2 text-sm font-medium" style={{ color: '#78716c' }}>
              Or click to select • JPG, PNG • Max 10 MB each
            </p>
          </div>

          <div
            className="mt-2 inline-flex h-11 items-center gap-2 rounded-2xl px-6 text-sm font-bold text-white"
            style={{
              background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
              boxShadow:
                '6px 6px 16px rgba(22,163,74,0.35), -4px -4px 12px rgba(255,255,255,0.4), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
            }}
          >
            <Upload className="h-4 w-4" strokeWidth={2.5} />
            Select Photos
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files) {
                handleFiles(e.target.files);
              }
            }}
            className="hidden"
          />
        </label>
      ) : (
        <>
          {/* Add more */}
          <label
            className="mb-5 flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold transition-all hover:-translate-y-0.5"
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
              color: '#16a34a',
              border: '2px dashed rgba(22,163,74,0.3)',
              boxShadow:
                '4px 4px 12px rgba(22,163,74,0.06), -3px -3px 10px rgba(255,255,255,0.9)',
            }}
          >
            <Upload className="h-4 w-4" strokeWidth={2.5} />
            Add More Photos
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                if (e.target.files) {
                  handleFiles(e.target.files);
                }
              }}
              className="hidden"
            />
          </label>

          {/* Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <BulkItemCard
                key={item.id}
                item={item}
                categories={categories}
                onUpdate={updateItem}
                onRemove={removeItem}
                onRetry={retryItem}
              />
            ))}
          </div>

          {/* Summary bar */}
          <div
            className="sticky bottom-4 mt-6 rounded-3xl p-5"
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
              boxShadow:
                '12px 12px 32px rgba(22,163,74,0.15), -8px -8px 24px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(22,163,74,0.03), inset 2px 2px 6px rgba(255,255,255,0.9)',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ background: '#22c55e' }}
                  />
                  <span className="font-bold" style={{ color: '#064e3b' }}>
                    {readyItems.length} Ready
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ background: '#f59e0b' }}
                  />
                  <span className="font-medium" style={{ color: '#78716c' }}>
                    {
                      items.filter(
                        (i) =>
                          i.status === 'uploading' ||
                          i.status === 'analyzing'
                      ).length
                    }{' '}
                    Processing
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ background: '#dc2626' }}
                  />
                  <span className="font-medium" style={{ color: '#78716c' }}>
                    {items.filter((i) => i.status === 'error').length} Failed
                  </span>
                </div>
              </div>

              <button
                onClick={handleSaveAll}
                disabled={!canSave}
                className="inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm font-bold text-white transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                style={{
                  background: canSave
                    ? 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)'
                    : 'linear-gradient(135deg, #d1d5db 0%, #9ca3af 100%)',
                  boxShadow: canSave
                    ? '8px 8px 20px rgba(22,163,74,0.35), -4px -4px 16px rgba(255,255,255,0.4), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)'
                    : '4px 4px 12px rgba(0,0,0,0.1), -2px -2px 8px rgba(255,255,255,0.5)',
                }}
              >
                {saving ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Saving {readyItems.length} products...
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5" strokeWidth={2.5} />
                    Approve & Save {readyItems.length} Products
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// =====================================================
// Bulk Item Card
// =====================================================
interface BulkItemCardProps {
  item: BulkItem;
  categories: Category[];
  onUpdate: (id: string, field: keyof BulkItem, value: any) => void;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
}

function BulkItemCard({
  item,
  categories,
  onUpdate,
  onRemove,
  onRetry,
}: BulkItemCardProps) {
  const isValid =
    item.name && item.category_id && item.mrp && item.selling_price;

  return (
    <div
      className="relative overflow-hidden rounded-3xl transition-all hover:-translate-y-1"
      style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
        boxShadow:
          item.status === 'error'
            ? '8px 8px 20px rgba(220,38,38,0.15), -6px -6px 18px rgba(255,255,255,0.9)'
            : item.status === 'ready' && isValid
            ? '8px 8px 20px rgba(22,163,74,0.12), -6px -6px 18px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(22,163,74,0.03), inset 2px 2px 6px rgba(255,255,255,0.9)'
            : '8px 8px 20px rgba(22,163,74,0.06), -6px -6px 18px rgba(255,255,255,0.9)',
      }}
    >
      {/* Image preview */}
      <div
        className="relative aspect-square overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #faf7f0 0%, #f5f0e6 100%)',
        }}
      >
        <Image
          src={item.imageUrl ?? item.previewUrl}
          alt={item.name || 'Product'}
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover"
          unoptimized={!item.imageUrl}
        />

        {item.status === 'uploading' && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center"
            style={{
              background:
                'linear-gradient(135deg, rgba(22,163,74,0.9) 0%, rgba(21,128,61,0.9) 100%)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <Loader2 className="mb-2 h-8 w-8 animate-spin text-white" />
            <span className="text-xs font-bold text-white">Uploading...</span>
          </div>
        )}

        {item.status === 'analyzing' && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center"
            style={{
              background:
                'linear-gradient(135deg, rgba(168,85,247,0.9) 0%, rgba(126,34,206,0.9) 100%)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <Sparkles className="mb-2 h-8 w-8 animate-pulse text-white" />
            <span className="text-xs font-bold text-white">
              AI analyzing...
            </span>
          </div>
        )}

        {item.status === 'error' && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center"
            style={{
              background:
                'linear-gradient(135deg, rgba(220,38,38,0.9) 0%, rgba(153,27,27,0.9) 100%)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <AlertCircle className="mb-2 h-8 w-8 text-white" />
            <span className="mb-2 text-xs font-bold text-white">
              {item.error}
            </span>
            <button
              onClick={() => onRetry(item.id)}
              className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-red-600"
            >
              Retry
            </button>
          </div>
        )}

        {/* Remove button — clay red */}
        {item.status === 'ready' && (
          <button
            onClick={() => onRemove(item.id)}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-xl transition-all hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
              color: '#ffffff',
              boxShadow:
                '4px 4px 12px rgba(220,38,38,0.4), inset -2px -2px 4px rgba(0,0,0,0.15), inset 2px 2px 4px rgba(255,255,255,0.2)',
            }}
            aria-label="Remove"
          >
            <X className="h-3.5 w-3.5" strokeWidth={3} />
          </button>
        )}

        {/* Valid badge */}
        {item.status === 'ready' && (
          <div
            className="absolute left-3 top-3 flex h-7 w-7 items-center justify-center rounded-xl"
            style={
              isValid
                ? {
                    background:
                      'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
                    color: '#ffffff',
                    boxShadow:
                      '3px 3px 8px rgba(22,163,74,0.3), inset -1px -1px 3px rgba(0,0,0,0.1), inset 1px 1px 3px rgba(255,255,255,0.2)',
                  }
                : {
                    background:
                      'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    color: '#ffffff',
                    boxShadow:
                      '3px 3px 8px rgba(245,158,11,0.3), inset -1px -1px 3px rgba(0,0,0,0.1), inset 1px 1px 3px rgba(255,255,255,0.2)',
                  }
            }
          >
            {isValid ? (
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            ) : (
              <AlertCircle className="h-3.5 w-3.5" strokeWidth={3} />
            )}
          </div>
        )}
      </div>

      {/* Form fields */}
      {item.status === 'ready' && (
        <div className="space-y-2 p-4">
          <input
            type="text"
            value={item.name}
            onChange={(e) => onUpdate(item.id, 'name', e.target.value)}
            placeholder="Product name *"
            className="clay-input text-xs"
            style={{ padding: '0.5rem 0.75rem' }}
          />

          <select
            value={item.category_id}
            onChange={(e) => onUpdate(item.id, 'category_id', e.target.value)}
            className="clay-input cursor-pointer text-xs"
            style={{ padding: '0.5rem 0.75rem' }}
          >
            <option value="">Category *</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={item.unit}
            onChange={(e) => onUpdate(item.id, 'unit', e.target.value)}
            placeholder="Unit (e.g., 5 KG)"
            className="clay-input text-xs"
            style={{ padding: '0.5rem 0.75rem' }}
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              value={item.mrp}
              onChange={(e) => onUpdate(item.id, 'mrp', e.target.value)}
              placeholder="MRP ₹"
              className="clay-input text-xs"
              style={{ padding: '0.5rem 0.75rem' }}
            />
            <input
              type="number"
              value={item.selling_price}
              onChange={(e) =>
                onUpdate(item.id, 'selling_price', e.target.value)
              }
              placeholder="Price ₹"
              className="clay-input text-xs"
              style={{ padding: '0.5rem 0.75rem' }}
            />
          </div>

          <input
            type="number"
            value={item.stock_quantity}
            onChange={(e) => onUpdate(item.id, 'stock_quantity', e.target.value)}
            placeholder="Stock"
            className="clay-input text-xs"
            style={{ padding: '0.5rem 0.75rem' }}
          />
        </div>
      )}
    </div>
  );
}