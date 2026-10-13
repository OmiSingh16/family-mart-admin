'use client';

import { Sparkles, Check, X } from 'lucide-react';

interface Suggestion {
  name: string;
  category: string;
  unit: string;
  description: string;
  mrp: number;
  sellingPrice: number;
}

interface Props {
  suggestion: Suggestion;
  onAccept: () => void;
  onDismiss: () => void;
}

export function AISuggestionCard({
  suggestion,
  onAccept,
  onDismiss,
}: Props) {
  return (
    <div
      className="rounded-3xl p-5"
      style={{
        background:
          'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
        boxShadow:
          '8px 8px 24px rgba(168,85,247,0.15), -6px -6px 18px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(168,85,247,0.05), inset 2px 2px 6px rgba(255,255,255,0.7)',
      }}
    >
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-2xl"
          style={{
            background:
              'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
            boxShadow:
              '5px 5px 14px rgba(168,85,247,0.4), -3px -3px 10px rgba(255,255,255,0.6), inset -2px -2px 4px rgba(0,0,0,0.15), inset 2px 2px 4px rgba(255,255,255,0.25)',
          }}
        >
          <Sparkles className="h-5 w-5 text-white" strokeWidth={2.5} />
        </div>
        <div className="flex-1">
          <h3
            className="font-display text-base font-black"
            style={{ color: '#581c87' }}
          >
            ✨ AI Suggestions
          </h3>
          <p className="text-xs font-medium" style={{ color: '#7c3aed' }}>
            Review and accept
          </p>
        </div>
        <button
          onClick={onDismiss}
          className="flex h-9 w-9 items-center justify-center rounded-2xl transition-all hover:-translate-y-0.5"
          style={{
            background:
              'linear-gradient(135deg, #ffffff 0%, #faf5ff 100%)',
            color: '#7c3aed',
            boxShadow:
              '3px 3px 8px rgba(168,85,247,0.1), -2px -2px 6px rgba(255,255,255,1)',
          }}
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>

      {/* Content */}
      <div className="space-y-3">
        {[
          { label: 'Name', value: suggestion.name },
          { label: 'Category', value: suggestion.category },
          { label: 'Unit', value: suggestion.unit },
          { label: 'Description', value: suggestion.description },
        ].map((field) => (
          <div
            key={field.label}
            className="rounded-2xl p-3"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(250,245,255,0.8) 100%)',
              boxShadow:
                'inset -1px -1px 3px rgba(168,85,247,0.05), inset 1px 1px 3px rgba(255,255,255,0.9)',
            }}
          >
            <p
              className="mb-1 text-[10px] font-bold uppercase tracking-widest"
              style={{ color: '#a855f7' }}
            >
              {field.label}
            </p>
            <p
              className="text-sm font-semibold"
              style={{ color: '#581c87' }}
            >
              {field.value}
            </p>
          </div>
        ))}

        {/* Price row */}
        <div className="grid grid-cols-2 gap-3">
          <div
            className="rounded-2xl p-3"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(250,245,255,0.8) 100%)',
              boxShadow:
                'inset -1px -1px 3px rgba(168,85,247,0.05), inset 1px 1px 3px rgba(255,255,255,0.9)',
            }}
          >
            <p
              className="mb-1 text-[10px] font-bold uppercase tracking-widest"
              style={{ color: '#a855f7' }}
            >
              MRP
            </p>
            <p
              className="text-sm font-black"
              style={{ color: '#581c87' }}
            >
              ₹{suggestion.mrp}
            </p>
          </div>
          <div
            className="rounded-2xl p-3"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(250,245,255,0.8) 100%)',
              boxShadow:
                'inset -1px -1px 3px rgba(168,85,247,0.05), inset 1px 1px 3px rgba(255,255,255,0.9)',
            }}
          >
            <p
              className="mb-1 text-[10px] font-bold uppercase tracking-widest"
              style={{ color: '#a855f7' }}
            >
              Price
            </p>
            <p
              className="text-sm font-black"
              style={{ color: '#16a34a' }}
            >
              ₹{suggestion.sellingPrice}
            </p>
          </div>
        </div>
      </div>

      {/* Accept button — purple clay */}
      <button
        type="button"
        onClick={onAccept}
        className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white transition-all hover:-translate-y-0.5"
        style={{
          background:
            'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
          boxShadow:
            '8px 8px 20px rgba(168,85,247,0.35), -4px -4px 16px rgba(255,255,255,0.5), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
        }}
      >
        <Check className="h-5 w-5" strokeWidth={3} />
        Accept All Suggestions
      </button>
    </div>
  );
}