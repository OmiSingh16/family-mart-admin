'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Camera, Loader2, Sparkles, X } from 'lucide-react';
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

      // Auto-trigger AI analysis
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
        <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-xl border bg-gray-50">
          <Image
            src={value}
            alt="Product"
            fill
            sizes="320px"
            className="object-cover"
          />

          {analyzing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white">
              <Sparkles className="mb-2 h-8 w-8 animate-pulse" />
              <span className="text-sm font-medium">AI analyzing...</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRemove}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition hover:bg-red-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="flex aspect-square w-full max-w-xs cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 transition hover:border-emerald-400 hover:bg-emerald-50">
          {uploading ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
              <span className="text-sm text-gray-600">Uploading...</span>
            </>
          ) : (
            <>
              <Camera className="h-8 w-8 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">
                📸 Take Photo / Upload
              </span>
              <span className="text-xs text-gray-400">JPG, PNG • Max 10 MB</span>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}