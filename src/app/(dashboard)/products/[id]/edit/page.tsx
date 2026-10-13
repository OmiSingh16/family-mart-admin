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

    // ✅ Safe JSON parse — response might be HTML on error
    let data: any = null;
    try {
      data = await res.json();
    } catch {
      // Response was not JSON (probably HTML error page)
      data = null;
    }

    // Handle non-OK responses
    if (!res.ok) {
      // 503 = AI busy
      if (res.status === 503) {
        throw new Error(
          data?.error ??
            'AI is currently busy. Please try again in a moment.'
        );
      }

      // Other errors
      throw new Error(data?.error ?? `AI failed (${res.status})`);
    }

    // ✅ Validate response structure
    if (!data?.data) {
      throw new Error('AI returned empty response');
    }

    // Success
    setSuggestion(data.data);
    toast.success('AI analyzed! Review suggestions below');
  } catch (error: any) {
    console.error('AI error:', error);

    const message =
      error?.message ?? 'AI analysis failed — please fill details manually';

    // Show toast with manual fallback hint
    toast.error(message, {
      duration: 7000,
      description: '⚠️ You can still add the product manually below.',
    });

    // Optional: Focus the name field for quick manual entry
    setTimeout(() => {
      const nameInput = document.getElementById('name') as HTMLInputElement;
      if (nameInput) {
        nameInput.focus();
        nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 500);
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

  if (notFound || !form) {
    return (
      <div
        className="mx-auto max-w-md rounded-3xl p-10 py-20 text-center"
        style={{
          background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
          boxShadow:
            '12px 12px 32px rgba(22,163,74,0.1), -8px -8px 24px rgba(255,255,255,0.9)',
        }}
      >
        <div className="mb-5 text-6xl">🔍</div>
        <h1
          className="font-display text-2xl font-black"
          style={{ color: '#064e3b' }}
        >
          Product not found
        </h1>
        <p className="mt-2 text-sm" style={{ color: '#78716c' }}>
          This product may have been deleted
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm font-bold text-white transition-all hover:-translate-y-0.5"
          style={{
            background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
            boxShadow:
              '8px 8px 20px rgba(22,163,74,0.35), -4px -4px 16px rgba(255,255,255,0.4), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
          }}
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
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
          aria-label="Back to products"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2.5} />
        </Link>

        <div className="min-w-0 flex-1">
          <h1
            className="font-display text-2xl font-black tracking-tight md:text-3xl"
            style={{
              color: '#064e3b',
              textShadow:
                '2px 2px 0px rgba(255,255,255,0.8), 4px 4px 12px rgba(6,78,59,0.15)',
            }}
          >
            Edit Product
          </h1>
          <p
            className="mt-1 truncate text-sm font-medium"
            style={{ color: '#78716c' }}
          >
            {form.name}
          </p>
        </div>

        {/* Delete button — clay red */}
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-bold transition-all hover:-translate-y-0.5 disabled:opacity-60"
          style={{
            background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
            color: '#dc2626',
            border: '2px solid rgba(220,38,38,0.2)',
            boxShadow:
              '4px 4px 12px rgba(220,38,38,0.1), -3px -3px 10px rgba(255,255,255,0.9)',
          }}
        >
          {deleting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" strokeWidth={2.5} />
          )}
          <span className="hidden sm:inline">Delete</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* LEFT: Photo + Barcode */}
          <div>
            <label
              className="mb-3 block text-sm font-bold"
              style={{ color: '#064e3b' }}
            >
              Product Image
            </label>

            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              disabled={barcodeLoading}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-sm font-bold transition-all hover:-translate-y-0.5 disabled:opacity-60"
              style={{
                background:
                  'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
                color: '#7c3aed',
                border: '2px dashed #a855f7',
                boxShadow:
                  '6px 6px 16px rgba(168,85,247,0.15), -4px -4px 12px rgba(255,255,255,0.9), inset -2px -2px 4px rgba(168,85,247,0.05), inset 2px 2px 4px rgba(255,255,255,0.8)',
              }}
            >
              {barcodeLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Looking up...
                </>
              ) : (
                <>
                  <ScanLine className="h-5 w-5" strokeWidth={2.5} />
                  📷 Scan Barcode
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleManualBarcode}
              disabled={barcodeLoading}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all hover:-translate-y-0.5 disabled:opacity-60"
              style={{
                background:
                  'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
                color: '#78716c',
                boxShadow:
                  '3px 3px 8px rgba(22,163,74,0.06), -2px -2px 6px rgba(255,255,255,1), inset -1px -1px 2px rgba(22,163,74,0.02), inset 1px 1px 2px rgba(255,255,255,0.9)',
              }}
            >
              <Keyboard className="h-3.5 w-3.5" strokeWidth={2.5} />
              Enter barcode manually
            </button>

            <div className="my-4 flex items-center gap-3">
              <div
                className="h-px flex-1"
                style={{ background: 'rgba(22,163,74,0.15)' }}
              />
              <span
                className="text-xs font-bold"
                style={{ color: '#a8a29e' }}
              >
                OR
              </span>
              <div
                className="h-px flex-1"
                style={{ background: 'rgba(22,163,74,0.15)' }}
              />
            </div>

            <PhotoUploader
              value={form.image_url}
              onChange={(url) => update('image_url', url)}
              onAnalyze={handleAnalyze}
              analyzing={analyzing}
            />
            <p
              className="mt-3 text-xs font-medium"
              style={{ color: '#78716c' }}
            >
              💡 Upload new photo to re-analyze with AI
            </p>
          </div>

          {/* RIGHT: Form */}
          <div className="space-y-4">
            <div>
              <label
                className="mb-2 block text-sm font-bold"
                style={{ color: '#064e3b' }}
              >
                Product Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className="clay-input"
              />
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-bold"
                style={{ color: '#064e3b' }}
              >
                Category *
              </label>
              <select
                value={form.category_id}
                onChange={(e) => update('category_id', e.target.value)}
                className="clay-input cursor-pointer"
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
              <label
                className="mb-2 block text-sm font-bold"
                style={{ color: '#064e3b' }}
              >
                Unit *
              </label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => update('unit', e.target.value)}
                className="clay-input"
              />
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-bold"
                style={{ color: '#064e3b' }}
              >
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                rows={3}
                className="clay-input resize-none"
              />
            </div>
          </div>
        </div>

        {/* AI Suggestion */}
        {suggestion && (
          <AISuggestionCard
            suggestion={suggestion}
            onAccept={acceptSuggestion}
            onDismiss={() => setSuggestion(null)}
          />
        )}

        {/* Pricing */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              className="mb-2 block text-sm font-bold"
              style={{ color: '#064e3b' }}
            >
              MRP (₹) *
            </label>
            <input
              type="number"
              value={form.mrp}
              onChange={(e) => update('mrp', e.target.value)}
              min="0"
              step="0.01"
              className="clay-input"
            />
          </div>
          <div>
            <label
              className="mb-2 block text-sm font-bold"
              style={{ color: '#064e3b' }}
            >
              Selling Price (₹) *
            </label>
            <input
              type="number"
              value={form.selling_price}
              onChange={(e) => update('selling_price', e.target.value)}
              min="0"
              step="0.01"
              className="clay-input"
            />
          </div>
          <div>
            <label
              className="mb-2 block text-sm font-bold"
              style={{ color: '#064e3b' }}
            >
              Stock
            </label>
            <input
              type="number"
              value={form.stock_quantity}
              onChange={(e) => update('stock_quantity', e.target.value)}
              min="0"
              className="clay-input"
            />
          </div>
        </div>

        {/* Toggles */}
        <div
          className="flex flex-wrap gap-4 rounded-3xl p-5"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            boxShadow:
              '6px 6px 16px rgba(22,163,74,0.06), -4px -4px 12px rgba(255,255,255,0.9), inset -1px -1px 3px rgba(22,163,74,0.02), inset 1px 1px 3px rgba(255,255,255,0.9)',
          }}
        >
          {[
            { key: 'is_active', label: 'Active (visible on site)' },
            { key: 'is_featured', label: 'Featured' },
            { key: 'is_offer', label: 'On Offer' },
          ].map((toggle) => (
            <label
              key={toggle.key}
              className="flex cursor-pointer items-center gap-3 text-sm font-semibold"
              style={{ color: '#374151' }}
            >
              <input
                type="checkbox"
                checked={form[toggle.key as keyof FormData] as boolean}
                onChange={(e) => update(toggle.key as any, e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-600"
              />
              {toggle.label}
            </label>
          ))}
        </div>

        {/* Submit */}
        <div
          className="flex items-center justify-end gap-3 pt-6"
          style={{ borderTop: '1px solid rgba(22,163,74,0.15)' }}
        >
          <Link
            href="/products"
            className="inline-flex h-12 items-center rounded-2xl px-6 text-sm font-bold transition-all hover:-translate-y-0.5"
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
              color: '#78716c',
              boxShadow:
                '4px 4px 12px rgba(22,163,74,0.06), -3px -3px 10px rgba(255,255,255,1), inset -1px -1px 3px rgba(22,163,74,0.02), inset 1px 1px 3px rgba(255,255,255,0.9)',
            }}
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm font-bold text-white transition-all hover:-translate-y-0.5 disabled:opacity-60"
            style={{
              background:
                'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
              boxShadow:
                '8px 8px 20px rgba(22,163,74,0.35), -4px -4px 16px rgba(255,255,255,0.4), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
            }}
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" strokeWidth={2.5} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>

      {scannerOpen && (
        <BarcodeScanner
          onDetected={handleBarcodeDetected}
          onClose={() => setScannerOpen(false)}
        />
      )}
    </div>
  );
}