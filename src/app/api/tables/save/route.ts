import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { table_number, status, qr_code } = await request.json();

    if (!table_number) {
      return NextResponse.json({ error: 'Table number is required' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('tables')
      .insert({
        table_number,
        status: status || 'available',
        qr_code
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    console.error('Table Save Error:', err);
    return NextResponse.json({ error: 'Failed to save table' }, { status: 500 });
  }
}
