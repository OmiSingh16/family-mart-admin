import { z } from 'zod';

export const productSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(200, 'Name too long')
    .trim(),

  description: z
    .string()
    .max(1000, 'Description too long')
    .optional()
    .or(z.literal('')),

  category_id: z.string().uuid('Please select a category'),

  unit: z.string().min(1, 'Unit required').max(50).trim(),

  mrp: z.number({ error: 'MRP required' }).nonnegative('MRP cannot be negative'),

  selling_price: z
    .number({ error: 'Price required' })
    .nonnegative('Price cannot be negative'),

  stock_quantity: z.number().int().nonnegative().default(0),

  image_url: z.string().url('Invalid image URL').optional().or(z.literal('')),

  is_featured: z.boolean().default(false),
  is_offer: z.boolean().default(false),
  is_active: z.boolean().default(true),

  sku: z.string().optional().or(z.literal('')),
  barcode: z.string().optional().or(z.literal('')),
});

export type ProductInput = z.infer<typeof productSchema>;

export const aiSuggestionSchema = z.object({
  name: z.string(),
  category: z.string(),
  unit: z.string(),
  description: z.string(),
  labels: z.array(z.string()),
});

export type AISuggestion = z.infer<typeof aiSuggestionSchema>;