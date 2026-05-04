import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = fs.readFileSync('.env.local', 'utf8');
const getEnv = (key) => {
  const line = env.split(/\r?\n/).find(line => line.trim().startsWith(key));
  return line ? line.split('=')[1]?.trim() : null;
};

const supabaseUrl = getEnv('NEXT_PUBLIC_SUPABASE_URL');
const supabaseAnonKey = getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY');

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  console.log('Fetching categories with ANON key...');
  const { data: cats, error: catsError } = await supabase.from('menu_categories').select('*');
  console.log('Categories result:', { count: cats?.length, error: catsError });

  console.log('Fetching items with ANON key...');
  const { data: items, error: itemsError } = await supabase.from('menu_items').select('*');
  console.log('Items result:', { count: items?.length, error: itemsError });

  console.log('Fetching tables with ANON key...');
  const { data: tables, error: tablesError } = await supabase.from('tables').select('*');
  console.log('Tables result:', { count: tables?.length, error: tablesError });
}

run();
