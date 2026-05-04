import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { type, data } = await request.json();

    if (!type || !data) {
      return NextResponse.json({ error: 'Missing type or data' }, { status: 400 });
    }

    const table = type === 'item' ? 'menu_items' : 'menu_categories';
    
    let result;
    if (data.id) {
      // Update - remove ID from payload to avoid Supabase error
      const { id, ...updateData } = data;
      result = await supabaseAdmin
        .from(table)
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
    } else {
      // Insert
      result = await supabaseAdmin
        .from(table)
        .insert(data)
        .select()
        .single();
    }

    if (result.error) {
      console.error(`Error saving menu ${type}:`, result.error);
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (err) {
    console.error('Menu Save API Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
