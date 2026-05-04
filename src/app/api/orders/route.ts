import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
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
      .neq('status', 'paid')
      .order('created_at', { ascending: true });

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    console.error('Orders GET Error:', err);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { tableNumber, cart, totalPrice } = await request.json();

    if (!tableNumber || !cart || cart.length === 0) {
      return NextResponse.json({ error: 'Invalid order data' }, { status: 400 });
    }

    // 1. Get table ID
    const { data: tableData, error: tableError } = await supabaseAdmin
      .from('tables')
      .select('id')
      .eq('table_number', tableNumber)
      .single();

    if (tableError || !tableData) {
      console.error('Error finding table:', tableError);
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    // 2. Create order
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        table_id: tableData.id,
        total_amount: totalPrice,
        status: 'pending'
      })
      .select()
      .single();

    if (orderError || !order) {
      console.error('Error creating order:', orderError);
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }

    // 3. Create order items
    interface CartItem {
      id: string;
      quantity: number;
      price: number;
      special_instructions?: string;
    }

    const orderItemsData = cart.map((item: CartItem) => ({
      order_id: order.id,
      menu_item_id: item.id,
      quantity: item.quantity,
      price: item.price,
      special_instructions: item.special_instructions || null
    }));

    const { error: itemsError } = await supabaseAdmin
      .from('order_items')
      .insert(orderItemsData);

    if (itemsError) {
      console.error('Error creating order items:', itemsError);
      // We don't necessarily want to fail the whole thing if the items fail but order was created, 
      // but in this case it's a critical failure.
      return NextResponse.json({ error: 'Failed to create order items' }, { status: 500 });
    }

    return NextResponse.json({ success: true, orderId: order.id });
  } catch (err) {
    console.error('Order API Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
