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
  console.log('Checking if ai_recommendations table exists...');
  
  // We'll try to query it. If it fails with 42P01, it doesn't exist.
  const { error } = await supabase.from('ai_recommendations').select('id').limit(1);
  
  if (error && error.code === '42P01') {
    console.log('Table does not exist. Please run the following SQL in your Supabase SQL Editor:');
    console.log(`
CREATE TABLE ai_recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    menu_item_id UUID REFERENCES menu_items(id) ON DELETE CASCADE,
    recommendations JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Allow public read access" ON ai_recommendations
    FOR SELECT USING (true);
    `);
  } else if (error) {
    console.error('Error checking table:', error);
  } else {
    console.log('Table already exists.');
  }
}

run();
