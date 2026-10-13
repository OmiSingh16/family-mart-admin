'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Camera, Loader2, Sparkles, X, Upload } from 'lucide-react';
import { uploadImage } from '@/src/lib/imagekit';
import { toast } from 'sonner';

interface Props {
  value: string | null;
  onChange: (url: string) => void;
  onAnalyze?: (url: string) => Promise<void>;
  analyzing?: boolean;
}

export function PhotoUploader({
  value,
  onChange,
  onAnalyze,
  analyzing,
}: Props) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be less than 10 MB');
      return;
    }

    setUploading(true);
    try {
      const { url } = await uploadImage(file, '/products');
      onChange(url);
      toast.success('Image uploaded!');

      if (onAnalyze) {
        await onAnalyze(url);
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleRemove = () => {
    onChange('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      {value ? (
        <div
          className="relative aspect-square w-full max-w-xs overflow-hidden rounded-3xl"
          style={{
            background: 'linear-gradient(135deg, #faf7f0 0%, #f5f0e6 100%)',
            boxShadow:
              '8px 8px 20px rgba(22,163,74,0.1), -6px -6px 18px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(22,163,74,0.03), inset 2px 2px 6px rgba(255,255,255,0.9)',
          }}
        >
          <Image
            src={value}
            alt="Product"
            fill
            sizes="320px"
            className="object-cover"
          />

          {analyzing && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center"
              style={{
                background:
                  'linear-gradient(135deg, rgba(168,85,247,0.9) 0%, rgba(126,34,206,0.9) 100%)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <Sparkles className="mb-3 h-10 w-10 animate-pulse text-white" />
              <span className="text-sm font-bold text-white">
                ✨ AI analyzing...
              </span>
              <span className="mt-1 text-xs text-white/80">
                ~30 seconds
              </span>
            </div>
          )}

          {/* Remove button — clay red */}
          <button
            type="button"
            onClick={handleRemove}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-2xl transition-all hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
              color: '#ffffff',
              boxShadow:
                '4px 4px 12px rgba(220,38,38,0.4), -2px -2px 8px rgba(255,255,255,0.3), inset -2px -2px 4px rgba(0,0,0,0.15), inset 2px 2px 4px rgba(255,255,255,0.2)',
            }}
            aria-label="Remove image"
          >
            <X className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      ) : (
        <label
          className="flex aspect-square w-full max-w-xs cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl transition-all hover:-translate-y-1"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            border: '2px dashed rgba(22,163,74,0.3)',
            boxShadow:
              '6px 6px 16px rgba(22,163,74,0.08), -4px -4px 12px rgba(255,255,255,0.9), inset -1px -1px 3px rgba(22,163,74,0.02), inset 1px 1px 3px rgba(255,255,255,0.9)',
          }}
        >
          {uploading ? (
            <>
              <div
                className="flex h-16 w-16 items-center justify-center rounded-3xl"
                style={{
                  background:
                    'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
                  boxShadow:
                    '6px 6px 16px rgba(22,163,74,0.35), -4px -4px 12px rgba(255,255,255,0.4), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
                }}
              >
                <Loader2 className="h-7 w-7 animate-spin text-white" />
              </div>
              <span className="text-sm font-bold" style={{ color: '#065f46' }}>
                Uploading...
              </span>
            </>
          ) : (
            <>
              <div
                className="flex h-16 w-16 items-center justify-center rounded-3xl"
                style={{
                  background:
                    'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                  boxShadow:
                    'inset -2px -2px 6px rgba(22,163,74,0.08), inset 2px 2px 6px rgba(255,255,255,0.7)',
                }}
              >
                <Camera
                  className="h-7 w-7"
                  style={{ color: '#16a34a' }}
                  strokeWidth={2}
                />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold" style={{ color: '#064e3b' }}>
                  Take Photo / Upload
                </p>
                <p className="mt-1 text-xs" style={{ color: '#a8a29e' }}>
                  JPG, PNG • Max 10 MB
                </p>
              </div>
            </>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}