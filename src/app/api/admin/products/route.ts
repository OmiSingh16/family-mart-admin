import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/src/lib/supabase/admin';

export const dynamic = 'force-dynamic';

// GET — List products
export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient(); // ⭐ Admin client (bypass RLS)
    const searchParams = request.nextUrl.searchParams;

    const search = searchParams.get('q') ?? '';
    const status = searchParams.get('status') ?? 'all';
    const sort = searchParams.get('sort') ?? 'newest';

    let query = supabase
      .from('products')
      .select(
        `
        *,
        category:categories(id, name, slug, icon)
      `
      );

    if (search.trim()) {
      query = query.ilike('name', `%${search.trim()}%`);
    }

    if (status === 'active') {
      query = query.eq('is_active', true);
    } else if (status === 'hidden') {
      query = query.eq('is_active', false);
    }

    switch (sort) {
      case 'name_asc':
        query = query.order('name', { ascending: true });
        break;
      case 'price_asc':
        query = query.order('selling_price', { ascending: true });
        break;
      case 'price_desc':
        query = query.order('selling_price', { ascending: false });
        break;
      case 'oldest':
        query = query.order('created_at', { ascending: true });
        break;
      case 'newest':
      default:
        query = query.order('created_at', { ascending: false });
        break;
    }

    const { data, error } = await query;

    if (error) {
      console.error('Products fetch error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch products' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: data ?? [] });
  } catch (error) {
    console.error('GET /api/admin/products error:', error);
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}

// POST — Create product
export async function POST(request: NextRequest) {
  try {
    const supabase = createAdminClient(); // ⭐ Admin client
    const body = await request.json();

    const slug =
      body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
      '-' +
      Date.now().toString(36);

    const { data, error } = await supabase
      .from('products')
      .insert({
        name: body.name,
        slug,
        description: body.description || null,
        category_id: body.category_id,
        unit: body.unit,
        mrp: body.mrp,
        selling_price: body.selling_price,
        stock_quantity: body.stock_quantity ?? 0,
        image_url: body.image_url || null,
        is_featured: body.is_featured ?? false,
        is_offer: body.is_offer ?? false,
        is_active: body.is_active ?? true,
        sku: body.sku || null,
        barcode: body.barcode || null,
      })
      .select()
      .single();

    if (error) {
      console.error('Product create error:', error);
      return NextResponse.json(
        { error: 'Failed to create product' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/products error:', error);
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}

// PATCH — Toggle active status
export async function PATCH(request: NextRequest) {
  try {
    const supabase = createAdminClient(); // ⭐ Admin client
    const body = await request.json();
    const { id, is_active } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Product ID required' },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('products')
      .update({ is_active })
      .eq('id', id);

    if (error) {
      console.error('Product update error:', error);
      return NextResponse.json(
        { error: 'Failed to update product' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('PATCH /api/admin/products error:', error);
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}

// DELETE — Delete product
export async function DELETE(request: NextRequest) {
  try {
    const supabase = createAdminClient(); // ⭐ Admin client
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Product ID required' },
        { status: 400 }
      );
    }

    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      console.error('Product delete error:', error);
      return NextResponse.json(
        { error: 'Failed to delete product' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/admin/products error:', error);
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}