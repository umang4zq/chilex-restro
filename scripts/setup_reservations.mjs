import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = fs.existsSync('.env.local') ? fs.readFileSync('.env.local', 'utf8') : '';
const getEnv = (key) => {
  if (process.env[key]) return process.env[key];
  const line = env.split(/\r?\n/).find(line => line.trim().startsWith(key));
  return line ? line.split('=')[1]?.trim() : null;
};

const supabaseUrl = getEnv('NEXT_PUBLIC_SUPABASE_URL');
const supabaseServiceKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');

console.log(`Supabase URL: ${supabaseUrl}`);
console.log(`Service Key Length: ${supabaseServiceKey?.length}`);

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const sql = `
CREATE TABLE IF NOT EXISTS reservations (
  id uuid default gen_random_uuid() primary key,
  full_name text,
  email text,
  phone text,
  date date,
  time text,
  party_size int,
  special_requests text,
  status text default 'pending',
  created_at timestamptz default now()
);
`;

async function run() {
  console.log('Fetching reservations schema...');
  const { data, error } = await supabase.from('reservations').select('*').limit(1);
  if (error) {
    console.error('Error:', error);
  } else {
    if (data && data.length > 0) {
      console.log('Row keys:', Object.keys(data[0]));
    } else {
      console.log('Table empty, checking information_schema...');
    }
  }
}

run();
