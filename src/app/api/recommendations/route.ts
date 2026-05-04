import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { itemId, itemName, category } = await request.json();

    if (!itemId || !itemName) {
      return NextResponse.json({ error: 'Item ID and Name are required' }, { status: 400 });
    }

    // 1. Check cache
    const { data: cached } = await supabaseAdmin
      .from('ai_recommendations')
      .select('recommendations')
      .eq('menu_item_id', itemId)
      .single();

    if (cached) {
      // recommendations is a JSONB array of full item objects
      return NextResponse.json({ recommendations: cached.recommendations });
    }

    // 2. Fetch all menu items to provide names to Gemini
    const { data: allItems } = await supabaseAdmin
      .from('menu_items')
      .select('name, is_available')
      .eq('is_available', true);

    if (!allItems) {
      return NextResponse.json({ error: 'Could not fetch menu items' }, { status: 500 });
    }

    const allMenuItemNames = allItems.map(i => i.name).join(', ');

    // 3. Call Gemini
    const prompt = `We have a luxury vegetarian restaurant. A customer is viewing '${itemName}' from '${category}' category. Suggest 2-3 complementary dishes they might enjoy. Return ONLY a JSON array of item names from this list: [${allMenuItemNames}]. No explanation, just the JSON array.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Gemini API Error: ${errorData.error?.message || response.statusText}`);
    }

    const result = await response.json();
    const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!responseText) {
      throw new Error('Empty response from Gemini');
    }
    
    // Extract JSON array
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Could not parse Gemini response');
    }
    
    const recommendedNames: string[] = JSON.parse(jsonMatch[0]);

    // 4. Find the matching menu_items by name
    const { data: recommendedItems } = await supabaseAdmin
      .from('menu_items')
      .select('*')
      .in('name', recommendedNames)
      .eq('is_available', true);

    if (!recommendedItems || recommendedItems.length === 0) {
      // Fallback: if names didn't match perfectly, return empty or try a broader search
      return NextResponse.json({ recommendations: [] });
    }

    // 5. Save to cache
    try {
      await supabaseAdmin
        .from('ai_recommendations')
        .insert({
          menu_item_id: itemId,
          recommendations: recommendedItems
        });
    } catch (cacheErr) {
      console.warn('Could not save to recommendation cache:', cacheErr);
    }

    return NextResponse.json({ recommendations: recommendedItems });

  } catch (err) {
    const error = err as Error;
    console.error('Recommendations API Error:', error);
    return NextResponse.json({ error: error.message, recommendations: [] }, { status: 500 });
  }
}
