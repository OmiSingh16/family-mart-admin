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
  // Form fields
  name: string;
  description: string;
  category_id: string;
  unit: string;
  mrp: string;
  selling_price: string;
  stock_quantity: string;
  // UI
  editing: boolean;
}

export default function BulkUploadPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<BulkItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  // Load categories
  useEffect(() => {
    fetch('/api/admin/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.data ?? []))
      .catch(console.error);
  }, []);

  // Handle multiple files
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

    // Add items to state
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

    // Process each item
    for (const item of newItems) {
      await processItem(item.id, item.file);
    }
  };

  // Process single item: upload + AI analyze
  const processItem = async (itemId: string, file: File) => {
    try {
      // Step 1: Upload to ImageKit
      const { url } = await uploadImage(file, '/products');

      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId
            ? { ...i, imageUrl: url, status: 'analyzing' }
            : i
        )
      );

      // Step 2: AI analyze
      const aiRes = await fetch('/api/ai/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: url,
          categories: categories.map((c) => c.name),
        }),
      });

      if (!aiRes.ok) {
        throw new Error('AI failed');
      }

      const { data: ai } = await aiRes.json();

      // Match category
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

  // Validation
  const readyItems = items.filter(
    (i) => i.status === 'ready' && i.name && i.category_id && i.mrp && i.selling_price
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
    <div className="mx-auto max-w-7xl pt-4">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Link
          href="/products"
          className="flex h-10 w-10 items-center justify-center rounded-lg border bg-white transition hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <h1 className="font-bold text-2xl text-gray-900">
            Bulk Upload Products
          </h1>
          <p className="text-sm text-gray-600">
            Upload multiple photos — AI fills details for each
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={clearAll}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            Clear All
          </button>
        )}
      </div>

      {/* Upload zone */}
      {items.length === 0 ? (
        <label className="flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 py-20 transition hover:border-emerald-400 hover:bg-emerald-50">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <Upload className="h-10 w-10" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-lg text-gray-900">
              Drop 10-30 photos here
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Or click to select • JPG, PNG • Max 10 MB each
            </p>
          </div>
          <div className="mt-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-emerald-700 shadow-sm">
            📸 Select Photos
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
          {/* Add more button */}
          <label className="mb-4 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 bg-white py-3 text-sm font-medium text-gray-700 transition hover:border-emerald-400 hover:bg-emerald-50">
            <Upload className="h-4 w-4" />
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

          {/* Summary + Save */}
          <div className="sticky bottom-4 mt-6 rounded-xl border bg-white p-4 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="flex h-3 w-3 items-center justify-center">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  </div>
                  <span className="font-medium">{readyItems.length} Ready</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex h-3 w-3 items-center justify-center">
                    <div className="h-2 w-2 rounded-full bg-amber-500" />
                  </div>
                  <span className="text-gray-600">
                    {items.filter((i) => i.status === 'uploading' || i.status === 'analyzing').length}{' '}
                    Processing
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex h-3 w-3 items-center justify-center">
                    <div className="h-2 w-2 rounded-full bg-red-500" />
                  </div>
                  <span className="text-gray-600">
                    {items.filter((i) => i.status === 'error').length} Failed
                  </span>
                </div>
              </div>

              <button
                onClick={handleSaveAll}
                disabled={!canSave}
                className="inline-flex h-11 items-center gap-2 rounded-lg px-6 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                style={{ backgroundColor: canSave ? '#16a34a' : '#9ca3af' }}
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving {readyItems.length} products...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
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
// Item Card Component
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
      className={`relative overflow-hidden rounded-xl border bg-white transition ${
        item.status === 'error'
          ? 'border-red-300'
          : item.status === 'ready' && isValid
          ? 'border-emerald-300'
          : 'border-gray-200'
      }`}
    >
      {/* Image preview */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <Image
          src={item.imageUrl ?? item.previewUrl}
          alt={item.name || 'Product'}
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover"
          unoptimized={!item.imageUrl}
        />

        {/* Status overlay */}
        {item.status === 'uploading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 text-white">
            <Loader2 className="mb-2 h-8 w-8 animate-spin" />
            <span className="text-xs">Uploading...</span>
          </div>
        )}

        {item.status === 'analyzing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-purple-600/80 text-white">
            <Sparkles className="mb-2 h-8 w-8 animate-pulse" />
            <span className="text-xs">AI analyzing...</span>
          </div>
        )}

        {item.status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-600/80 p-2 text-center text-white">
            <AlertCircle className="mb-2 h-8 w-8" />
            <span className="mb-2 text-xs">{item.error}</span>
            <button
              onClick={() => onRetry(item.id)}
              className="rounded bg-white px-3 py-1 text-xs font-medium text-red-600"
            >
              Retry
            </button>
          </div>
        )}

        {/* Remove button */}
        {item.status === 'ready' && (
          <button
            onClick={() => onRemove(item.id)}
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white transition hover:bg-red-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Valid badge */}
        {item.status === 'ready' && (
          <div
            className={`absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-white ${
              isValid ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          >
            {isValid ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5" />
            )}
          </div>
        )}
      </div>

      {/* Form fields */}
      {item.status === 'ready' && (
        <div className="space-y-2 p-3">
          <input
            type="text"
            value={item.name}
            onChange={(e) => onUpdate(item.id, 'name', e.target.value)}
            placeholder="Product name *"
            className="w-full rounded border px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
          />

          <select
            value={item.category_id}
            onChange={(e) => onUpdate(item.id, 'category_id', e.target.value)}
            className="w-full rounded border px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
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
            className="w-full rounded border px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              value={item.mrp}
              onChange={(e) => onUpdate(item.id, 'mrp', e.target.value)}
              placeholder="MRP ₹"
              className="w-full rounded border px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
            />
            <input
              type="number"
              value={item.selling_price}
              onChange={(e) =>
                onUpdate(item.id, 'selling_price', e.target.value)
              }
              placeholder="Price ₹"
              className="w-full rounded border px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
            />
          </div>

          <input
            type="number"
            value={item.stock_quantity}
            onChange={(e) => onUpdate(item.id, 'stock_quantity', e.target.value)}
            placeholder="Stock"
            className="w-full rounded border px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
          />
        </div>
      )}
    </div>
  );
}