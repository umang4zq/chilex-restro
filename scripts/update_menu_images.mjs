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

const unsplashIds = [
  'photo-1541529086526-db283c563270',
  'photo-1599481238505-b8b0537a3f77',
  'photo-1511690656952-34342bb7c2f2',
  'photo-1547592166-23ac45744acd',
  'photo-1545093149-618ce3bcf49d',
  'photo-1594007654729-407eedc4be65',
  'photo-1546241072-48010ad28c2c',
  'photo-1532639193859-bbfffa978dc2',
  'photo-1516100882582-76c978828919',
  'photo-1488477181946-6428a0291777',
  'photo-1579954115545-a95591f28bee',
  'photo-1571877227200-a0d98ea607e9'
];

async function updateImages() {
  const { data: items, error } = await supabase.from('menu_items').select('id').order('name');
  
  if (error) {
    console.error('Error fetching items:', error);
    return;
  }

  console.log(`Updating ${items.length} items...`);

  for (let i = 0; i < items.length; i++) {
    const photoId = unsplashIds[i % unsplashIds.length];
    const imageUrl = `https://images.unsplash.com/${photoId}?w=400&h=300&fit=crop`;
    
    const { error: updateError } = await supabase
      .from('menu_items')
      .update({ image_url: imageUrl })
      .eq('id', items[i].id);
    
    if (updateError) {
      console.error(`Error updating item ${items[i].id}:`, updateError);
    } else {
      console.log(`Updated item ${items[i].id} with ${imageUrl}`);
    }
  }
}

updateImages();
