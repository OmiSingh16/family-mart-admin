'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Loader2,
  Save,
  Trash2,
  ScanLine,
  Keyboard,
} from 'lucide-react';
import { PhotoUploader } from '@/src/components/admin/PhotoUploader';
import { AISuggestionCard } from '@/src/components/admin/AISuggestionCard';
import { BarcodeScanner } from '@/src/components/admin/BarcodeScanner';
import { toast } from 'sonner';
import type { Category } from '@/src/types/database';

interface FormData {
  name: string;
  description: string;
  category_id: string;
  unit: string;
  mrp: string;
  selling_price: string;
  stock_quantity: string;
  image_url: string;
  is_featured: boolean;
  is_offer: boolean;
  is_active: boolean;
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [form, setForm] = useState<FormData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [suggestion, setSuggestion] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [barcodeLoading, setBarcodeLoading] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [productRes, categoriesRes] = await Promise.all([
          fetch(`/api/admin/products/${id}`),
          fetch('/api/admin/categories'),
        ]);

        if (!productRes.ok) {
          setNotFound(true);
          setLoading(false);
          return;
        }

        const productData = await productRes.json();
        const categoriesData = await categoriesRes.json();

        const p = productData.data;

        setForm({
          name: p.name ?? '',
          description: p.description ?? '',
          category_id: p.category_id ?? '',
          unit: p.unit ?? '',
          mrp: String(p.mrp ?? ''),
          selling_price: String(p.selling_price ?? ''),
          stock_quantity: String(p.stock_quantity ?? '0'),
          image_url: p.image_url ?? '',
          is_featured: p.is_featured ?? false,
          is_offer: p.is_offer ?? false,
          is_active: p.is_active ?? true,
        });

        setCategories(categoriesData.data ?? []);
      } catch (error) {
        console.error('Load error:', error);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const update = (field: keyof FormData, value: any) => {
    if (!form) return;
    setForm({ ...form, [field]: value });
  };

  const handleAnalyze = async (imageUrl: string) => {
    setAnalyzing(true);
    setSuggestion(null);

    try {
      const res = await fetch('/api/ai/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          categories: categories.map((c) => c.name),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'AI failed');
      }

      const { data: ai } = await res.json();
      setSuggestion(ai);
      toast.success('AI analyzed! Review suggestions');
    } catch (error: any) {
      console.error('AI error:', error);
      toast.error(error.message ?? 'AI analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleBarcodeDetected = async (barcode: string) => {
    setScannerOpen(false);
    setBarcodeLoading(true);

    try {
      const res = await fetch('/api/barcode/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ barcode }),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error ?? 'Product not found');
        toast.info('Please fill details manually', { duration: 4000 });
        setBarcodeLoading(false);
        return;
      }

      const { data } = await res.json();
      if (!form) return;

      const matchedCategory = categories.find(
        (c) =>
          c.name.toLowerCase() === data.category.toLowerCase() ||
          c.name.toLowerCase().includes(data.category.toLowerCase())
      );

      setForm({
        ...form,
        name: data.name || form.name,
        description: data.description || form.description,
        category_id: matchedCategory?.id || form.category_id,
        unit: data.quantity || form.unit,
        image_url: data.imageUrl || form.image_url,
      });

      toast.success('Product found! Review and edit details');
    } catch (error) {
      console.error('Barcode error:', error);
      toast.error('Lookup failed');
    } finally {
      setBarcodeLoading(false);
    }
  };

  const handleManualBarcode = () => {
    const code = prompt('Enter barcode number:');
    if (code && code.trim()) {
      handleBarcodeDetected(code.trim());
    }
  };

  const acceptSuggestion = () => {
    if (!suggestion || !form) return;

    const matchedCategory = categories.find(
      (c) =>
        c.name.toLowerCase() === suggestion.category.toLowerCase() ||
        c.name.toLowerCase().includes(suggestion.category.toLowerCase())
    );

    setForm({
      ...form,
      name: suggestion.name || form.name,
      description: suggestion.description || form.description,
      category_id: matchedCategory?.id || form.category_id,
      unit: suggestion.unit || form.unit,
      mrp: suggestion.mrp?.toString() || form.mrp,
      selling_price: suggestion.sellingPrice?.toString() || form.selling_price,
    });

    setSuggestion(null);
    toast.success('Suggestions applied!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    if (!form.name.trim()) return toast.error('Name required');
    if (!form.category_id) return toast.error('Category required');
    if (!form.unit.trim()) return toast.error('Unit required');
    if (!form.mrp || Number(form.mrp) <= 0)
      return toast.error('Valid MRP required');
    if (!form.selling_price || Number(form.selling_price) <= 0)
      return toast.error('Valid price required');

    setSaving(true);

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
          category_id: form.category_id,
          unit: form.unit.trim(),
          mrp: Number(form.mrp),
          selling_price: Number(form.selling_price),
          stock_quantity: Number(form.stock_quantity) || 0,
          image_url: form.image_url,
          is_featured: form.is_featured,
          is_offer: form.is_offer,
          is_active: form.is_active,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Failed');
      }

      toast.success('Product updated!');
      router.push('/products');
    } catch (error: any) {
      console.error('Save error:', error);
      toast.error(error.message ?? 'Failed to save');
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!form) return;

    if (!confirm(`Delete "${form.name}"? This cannot be undone.`)) return;

    setDeleting(true);

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete');

      toast.success('Product deleted');
      router.push('/products');
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error('Failed to delete');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (notFound || !form) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <div className="mb-4 text-6xl">🔍</div>
        <h1 className="font-bold text-2xl">Product not found</h1>
        <p className="mt-2 text-gray-600">This product may have been deleted</p>
        <Link
          href="/products"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg px-6 text-sm font-semibold text-white"
          style={{ backgroundColor: '#16a34a' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl pt-4">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Link
          href="/products"
          className="flex h-10 w-10 items-center justify-center rounded-lg border bg-white transition hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <h1 className="font-bold text-2xl text-gray-900">Edit Product</h1>
          <p className="truncate text-sm text-gray-600">{form.name}</p>
        </div>

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex h-10 items-center gap-2 rounded-lg border-2 border-red-200 bg-white px-4 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
        >
          {deleting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
          Delete
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* LEFT: Photo + Barcode */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Product Image
            </label>

            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              disabled={barcodeLoading}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-purple-300 bg-purple-50 px-4 py-3 text-sm font-semibold text-purple-700 transition hover:border-purple-400 hover:bg-purple-100 disabled:opacity-60"
            >
              {barcodeLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Looking up...
                </>
              ) : (
                <>
                  <ScanLine className="h-4 w-4" />
                  📷 Scan Barcode (Faster)
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleManualBarcode}
              disabled={barcodeLoading}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg border bg-white px-4 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
            >
              <Keyboard className="h-3.5 w-3.5" />
              Enter barcode manually
            </button>

            <div className="my-3 flex items-center gap-2">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-400">OR</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <PhotoUploader
              value={form.image_url}
              onChange={(url) => update('image_url', url)}
              onAnalyze={handleAnalyze}
              analyzing={analyzing}
            />
            <p className="mt-2 text-xs text-gray-500">
              💡 Upload new photo to re-analyze with AI
            </p>
          </div>

          {/* RIGHT: Form */}
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                Product Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="e.g., Aashirvaad Atta 5 KG"
                className="h-10 w-full rounded-lg border px-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                Category *
              </label>
              <select
                value={form.category_id}
                onChange={(e) => update('category_id', e.target.value)}
                className="h-10 w-full rounded-lg border px-3 text-sm outline-none focus:border-emerald-500"
              >
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                Unit *
              </label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => update('unit', e.target.value)}
                placeholder="e.g., 5 KG, 1 L, 500 g"
                className="h-10 w-full rounded-lg border px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder="Short description"
                rows={2}
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {suggestion && (
          <AISuggestionCard
            suggestion={suggestion}
            onAccept={acceptSuggestion}
            onDismiss={() => setSuggestion(null)}
          />
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              MRP (₹) *
            </label>
            <input
              type="number"
              value={form.mrp}
              onChange={(e) => update('mrp', e.target.value)}
              placeholder="320"
              min="0"
              step="0.01"
              className="h-10 w-full rounded-lg border px-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              Selling Price (₹) *
            </label>
            <input
              type="number"
              value={form.selling_price}
              onChange={(e) => update('selling_price', e.target.value)}
              placeholder="285"
              min="0"
              step="0.01"
              className="h-10 w-full rounded-lg border px-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Stock</label>
            <input
              type="number"
              value={form.stock_quantity}
              onChange={(e) => update('stock_quantity', e.target.value)}
              placeholder="50"
              min="0"
              className="h-10 w-full rounded-lg border px-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 rounded-xl border bg-white p-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => update('is_active', e.target.checked)}
              className="h-4 w-4"
            />
            Active (visible on site)
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => update('is_featured', e.target.checked)}
              className="h-4 w-4"
            />
            Featured
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_offer}
              onChange={(e) => update('is_offer', e.target.checked)}
              className="h-4 w-4"
            />
            On Offer
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t pt-4">
          <Link
            href="/products"
            className="inline-flex h-11 items-center rounded-lg border bg-white px-6 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center gap-2 rounded-lg px-6 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: '#16a34a' }}
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>

      {/* Barcode Scanner Modal */}
      {scannerOpen && (
        <BarcodeScanner
          onDetected={handleBarcodeDetected}
          onClose={() => setScannerOpen(false)}
        />
      )}
    </div>
  );
}