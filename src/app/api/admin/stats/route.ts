import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayISO = today.toISOString();

    // 1. Orders Today
    const { data: ordersToday, error: ordersError } = await supabaseAdmin
      .from('orders')
      .select('total_amount, status')
      .gte('created_at', todayISO);

    if (ordersError) throw ordersError;

    const revenueToday = ordersToday?.reduce((sum, o) => sum + Number(o.total_amount), 0) || 0;
    const totalOrders = ordersToday?.length || 0;

    // 2. Active Tables (Occupied)
    const { count: activeTables, error: tablesError } = await supabaseAdmin
      .from('tables')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'occupied');

    if (tablesError) throw tablesError;

    // 3. Popular Items (Top 5)
    const { data: popularData, error: itemsError } = await supabaseAdmin
      .from('order_items')
      .select(`
        quantity,
        menu_items (name)
      `);

    if (itemsError) throw itemsError;

    const itemCounts: Record<string, number> = {};
    interface PopularItemData {
      quantity: number;
      menu_items: { name: string } | null;
    }

    (popularData as unknown as PopularItemData[])?.forEach((oi) => {
      const name = oi.menu_items?.name;
      if (name) {
        itemCounts[name] = (itemCounts[name] || 0) + oi.quantity;
      }
    });

    const popularItems = Object.entries(itemCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return NextResponse.json({
      revenueToday,
      totalOrders,
      activeTables: activeTables || 0,
      popularItems
    });
  } catch (err) {
    console.error('Stats API Error:', err);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
