import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { barcode } = await request.json();

    if (!barcode || typeof barcode !== 'string') {
      return NextResponse.json(
        { error: 'Barcode required' },
        { status: 400 }
      );
    }

    const cleanBarcode = barcode.trim().replace(/\D/g, '');

    if (cleanBarcode.length < 8) {
      return NextResponse.json(
        { error: 'Invalid barcode format' },
        { status: 400 }
      );
    }

    // Open Food Facts API
    const url = `https://world.openfoodfacts.org/api/v2/product/${cleanBarcode}.json?fields=product_name,brands,categories,quantity,image_url,image_front_url,ingredients_text,nutriments,generic_name`;

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'FamilyMart-Admin/1.0 (contact@familymart.local)',
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Product not found in database' },
        { status: 404 }
      );
    }

    const data = await res.json();

    if (data.status !== 1 || !data.product) {
      return NextResponse.json(
        { error: 'Product not found in Open Food Facts' },
        { status: 404 }
      );
    }

    const p = data.product;

    // Build name
    const brand = p.brands?.split(',')[0]?.trim() ?? '';
    const name = p.product_name?.trim() ?? p.generic_name?.trim() ?? '';
    const fullName = [brand, name].filter(Boolean).join(' ') || 'Unknown Product';

    // Category mapping
    const categoriesText = (p.categories ?? '').toLowerCase();
    const suggestedCategory = mapCategory(categoriesText);

    // Build result
    const result = {
      barcode: cleanBarcode,
      name: fullName,
      brand: brand || null,
      quantity: p.quantity ?? null,
      category: suggestedCategory,
      description: p.generic_name ?? null,
      imageUrl: p.image_front_url ?? p.image_url ?? null,
      ingredients: p.ingredients_text?.slice(0, 200) ?? null,
      found: true,
    };

    return NextResponse.json({ data: result });
  } catch (error) {
    console.error('Barcode lookup error:', error);
    return NextResponse.json(
      { error: 'Lookup failed' },
      { status: 500 }
    );
  }
}

// Map Open Food Facts categories to our shop categories
function mapCategory(text: string): string {
  if (text.includes('oil') || text.includes('spice')) return 'Oil & Spices';
  if (text.includes('atta') || text.includes('flour') || text.includes('rice') || text.includes('dal') || text.includes('cereal'))
    return 'Atta / Rice / Dal';
  if (text.includes('snack') || text.includes('biscuit') || text.includes('cookie') || text.includes('chips'))
    return 'Snacks & Biscuits';
  if (text.includes('beverage') || text.includes('drink') || text.includes('juice') || text.includes('tea') || text.includes('coffee'))
    return 'Beverages';
  if (text.includes('dairy') || text.includes('milk') || text.includes('cheese') || text.includes('yogurt') || text.includes('butter'))
    return 'Dairy';
  if (text.includes('soap') || text.includes('shampoo') || text.includes('personal care') || text.includes('toothpaste'))
    return 'Personal Care';
  if (text.includes('clean') || text.includes('detergent') || text.includes('household'))
    return 'Household Cleaning';
  if (text.includes('beauty') || text.includes('cosmetic') || text.includes('cream'))
    return 'Beauty & Cosmetics';
  if (text.includes('baby')) return 'Baby Care';
  if (text.includes('stationery') || text.includes('pen') || text.includes('notebook'))
    return 'Stationery';
  return 'Daily Grocery';
}