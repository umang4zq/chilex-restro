import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('tables')
      .select('*')
      .order('table_number');

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    console.error('Tables GET Error:', err);
    return NextResponse.json({ error: 'Failed to fetch tables' }, { status: 500 });
  }
}
