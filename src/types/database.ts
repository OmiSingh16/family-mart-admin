export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  image_url: string | null;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category_id: string;
  brand_id: string | null;
  unit: string;
  mrp: number;
  selling_price: number;
  discount_percent: number;
  image_url: string | null;
  images: string[];
  stock_quantity: number;
  low_stock_threshold: number;
  is_featured: boolean;
  is_offer: boolean;
  is_active: boolean;
  sku: string | null;
  barcode: string | null;
  created_at: string;
  updated_at: string;
}

export interface AISuggestion {
  name: string;
  category: string;
  unit: string;
  description: string;
  labels: string[];
}