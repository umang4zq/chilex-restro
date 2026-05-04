import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = fs.readFileSync('.env.local', 'utf8');
const getEnv = (key) => {
  const line = env.split(/\r?\n/).find(line => line.trim().startsWith(key));
  return line ? line.split('=')[1]?.trim() : null;
};

const supabaseUrl = getEnv('NEXT_PUBLIC_SUPABASE_URL');
const supabaseServiceKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function run() {
  console.log('Attempting to add table_id column to reservations...');
  
  // Try common SQL execution RPC names
  const sql = 'ALTER TABLE reservations ADD COLUMN IF NOT EXISTS table_id UUID REFERENCES tables(id);';
  
  const { error: e1 } = await supabase.rpc('exec_sql', { query: sql });
  if (!e1) { console.log('Success with exec_sql'); return; }
  
  const { error: e2 } = await supabase.rpc('execute_sql', { sql });
  if (!e2) { console.log('Success with execute_sql'); return; }

  console.log('Could not run SQL directly. Checking if table_id already exists...');
  const { data, error } = await supabase.from('reservations').select('*').limit(1);
  if (data && data.length > 0 && data[0].table_id !== undefined) {
    console.log('table_id column already exists!');
  } else {
    console.error('table_id column does not exist and could not be added.');
  }
}

run();
