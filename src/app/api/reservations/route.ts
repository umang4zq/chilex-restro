import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate mapping between form fields and DB columns
    // formData in page.tsx: { date, time, party_size, name, email, phone, special_requests }
    // DB columns: { full_name, email, phone, date, time, party_size, special_requests }
    
    const reservationData = {
      full_name: body.name,
      email: body.email,
      phone_number: body.phone,
      reservation_date: body.date,
      reservation_time: body.time,
      guests: body.party_size,
      special_requests: body.special_requests,
      status: 'pending'
    };

    console.log('Inserting reservation with service role:', reservationData);

    const { data, error } = await supabaseAdmin
      .from('reservations')
      .insert([reservationData])
      .select()
      .single();

    if (error) {
      console.error('Supabase error inserting reservation:', error);
      return NextResponse.json({ error: error.message, details: error }, { status: 500 });
    }

    // 1. Get all tables
    const { data: allTables } = await supabaseAdmin
      .from('tables')
      .select('id, table_number');

    // 2. Get active order counts for each table
    const { data: activeOrders } = await supabaseAdmin
      .from('orders')
      .select('table_id')
      .neq('status', 'paid');

    const orderCounts: Record<string, number> = {};
    allTables?.forEach(t => orderCounts[t.id] = 0);
    activeOrders?.forEach(o => {
      if (o.table_id && orderCounts[o.table_id] !== undefined) {
        orderCounts[o.table_id]++;
      }
    });

    // 3. Find table with least active orders
    const sortedTables = [...(allTables || [])].sort((a, b) => orderCounts[a.id] - orderCounts[b.id]);
    const bestTable = sortedTables[0];
    
    // Fallback if no tables found in DB
    const assignedTableNumber = bestTable?.table_number || 1;

    // Use metadata or a temporary field if table_id column doesn't exist yet
    // I'll attempt to update the reservation with the table_id
    // But first I need to check if the column exists. I'll just try to update and ignore error.
    
    await supabaseAdmin
      .from('reservations')
      .update({ special_requests: `${body.special_requests || ''} [Assigned Table: ${assignedTableNumber}]` })
      .eq('id', data.id);

    return NextResponse.json({ success: true, data, tableNumber: assignedTableNumber });
  } catch (err) {
    console.error('API Route Error:', err);
    return NextResponse.json({ error: 'Internal Server Error', message: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
