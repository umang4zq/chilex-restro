import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { data: categories, error: catsError } = await supabaseAdmin
      .from('menu_categories')
      .select('*')
      .order('sort_order');

    if (catsError) {
      console.error('Error fetching categories:', catsError);
      return NextResponse.json({ error: catsError.message }, { status: 500 });
    }

    const { data: items, error: itemsError } = await supabaseAdmin
      .from('menu_items')
      .select('*');

    if (itemsError) {
      console.error('Error fetching items:', itemsError);
      return NextResponse.json({ error: itemsError.message }, { status: 500 });
    }

    return NextResponse.json({ categories, items });
  } catch (err) {
    console.error('Menu API Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
