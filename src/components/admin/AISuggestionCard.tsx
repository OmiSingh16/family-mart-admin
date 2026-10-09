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
      className="rounded-xl border-2 p-4"
      style={{
        borderColor: '#a855f7',
        background: 'linear-gradient(135deg, #faf5ff, #f3e8ff)',
      }}
    >
      <div className="mb-3 flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-purple-600" />
        <h3 className="font-semibold text-purple-900">AI Suggestions</h3>
        <button
          onClick={onDismiss}
          className="ml-auto text-gray-400 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-2 text-sm">
        <div>
          <span className="text-gray-600">Name:</span>{' '}
          <span className="font-medium">{suggestion.name}</span>
        </div>
        <div>
          <span className="text-gray-600">Category:</span>{' '}
          <span className="font-medium">{suggestion.category}</span>
        </div>
        <div>
          <span className="text-gray-600">Unit:</span>{' '}
          <span className="font-medium">{suggestion.unit}</span>
        </div>
        <div>
          <span className="text-gray-600">Description:</span>{' '}
          <span className="font-medium">{suggestion.description}</span>
        </div>
        <div className="flex gap-4">
          <div>
            <span className="text-gray-600">MRP:</span>{' '}
            <span className="font-medium">₹{suggestion.mrp}</span>
          </div>
          <div>
            <span className="text-gray-600">Price:</span>{' '}
            <span className="font-medium">₹{suggestion.sellingPrice}</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onAccept}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700"
      >
        <Check className="h-4 w-4" />
        Accept All Suggestions
      </button>
    </div>
  );
}