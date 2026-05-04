import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select(`
        *,
        tables (table_number),
        order_items (
          id,
          quantity,
          price,
          special_instructions,
          menu_items (name)
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    return NextResponse.json(data);
  } catch (err) {
    console.error('Order GET Error:', err);
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}
