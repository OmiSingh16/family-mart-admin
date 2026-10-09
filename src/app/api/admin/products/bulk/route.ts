import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/src/lib/supabase/admin';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

interface BulkProduct {
  name: string;
  description?: string;
  category_id: string;
  unit: string;
  mrp: number;
  selling_price: number;
  stock_quantity?: number;
  image_url: string;
  is_active?: boolean;
  is_featured?: boolean;
  is_offer?: boolean;
  sku?: string;
  barcode?: string;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createAdminClient();
    const body = await request.json();

    const products: BulkProduct[] = body.products ?? [];

    if (!Array.isArray(products) || products.length === 0) {
      return NextResponse.json(
        { error: 'No products to create' },
        { status: 400 }
      );
    }

    // Generate slug for each
    const now = Date.now();
    const productsToInsert = products.map((p, index) => {
      const baseSlug = p.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const slug = `${baseSlug}-${(now + index).toString(36)}`;

      return {
        name: p.name,
        slug,
        description: p.description || null,
        category_id: p.category_id,
        unit: p.unit,
        mrp: p.mrp,
        selling_price: p.selling_price,
        stock_quantity: p.stock_quantity ?? 0,
        image_url: p.image_url || null,
        is_featured: p.is_featured ?? false,
        is_offer: p.is_offer ?? false,
        is_active: p.is_active ?? true,
        sku: p.sku || null,
        barcode: p.barcode || null,
      };
    });

    const { data, error } = await supabase
      .from('products')
      .insert(productsToInsert)
      .select('id, name');

    if (error) {
      console.error('Bulk insert error:', error);
      return NextResponse.json(
        { error: 'Failed to create products' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        data: {
          created: data?.length ?? 0,
          products: data ?? [],
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Bulk upload error:', error);
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}