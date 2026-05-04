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

async function resetMenu() {
  console.log('Cleaning up existing menu data...');
  
  const { error: delItemsErr } = await supabase.from('menu_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (delItemsErr) console.error('Error deleting items:', delItemsErr);

  const { error: delCatsErr } = await supabase.from('menu_categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (delCatsErr) console.error('Error deleting categories:', delCatsErr);

  console.log('Inserting new categories...');
  const categories = [
    { name: 'Veg Italian', icon: 'Utensils', sort_order: 1 },
    { name: 'Veg Mexican', icon: 'Flame', sort_order: 2 },
    { name: 'Veg Chinese', icon: 'Soup', sort_order: 3 },
    { name: 'Veg Punjabi', icon: 'Heart', sort_order: 4 },
    { name: 'Veg Beverages', icon: 'Coffee', sort_order: 5 },
    { name: 'Desserts', icon: 'IceCream', sort_order: 6 },
  ];

  const { data: insertedCats, error: insCatsErr } = await supabase
    .from('menu_categories')
    .insert(categories)
    .select();

  if (insCatsErr) {
    console.error('Error inserting categories:', insCatsErr);
    return;
  }

  console.log('Inserting menu items...');
  const catMap = Object.fromEntries(insertedCats.map(c => [c.name, c.id]));

  const items = [
    // Italian
    { category_id: catMap['Veg Italian'], name: 'Margherita Pizza', description: 'Fresh mozzarella, basil, and San Marzano tomato sauce on a hand-stretched crust.', price: 549, image_url: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Veg Italian'], name: 'Truffle Mushroom Risotto', description: 'Creamy arborio rice slow-cooked with wild forest mushrooms and aromatic truffle oil.', price: 649, image_url: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Veg Italian'], name: 'Pesto Pasta', description: 'Fettuccine tossed in a vibrant, creamy basil pesto sauce topped with toasted pine nuts.', price: 499, image_url: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400&h=300&fit=crop', is_available: true },
    
    // Mexican
    { category_id: catMap['Veg Mexican'], name: 'Classic Nachos', description: 'Crispy corn tortilla chips topped with melted sharp cheddar, jalapeños, and fresh pico de gallo.', price: 399, image_url: 'https://images.unsplash.com/photo-1513456852971-30ccb66533da?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Veg Mexican'], name: 'Veg Quesadilla', description: 'Grilled flour tortillas stuffed with sautéed bell peppers, onions, and a blend of Mexican cheeses.', price: 449, image_url: 'https://images.unsplash.com/photo-1599974579688-8dbdd335c7b8?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Veg Mexican'], name: 'Bean Burrito', description: 'Hearty burrito filled with seasoned black beans, lime rice, guacamole, and sour cream.', price: 499, image_url: 'https://images.unsplash.com/photo-1584031036380-3fb6f2d51882?w=400&h=300&fit=crop', is_available: true },

    // Chinese
    { category_id: catMap['Veg Chinese'], name: 'Veg Manchurian', description: 'Crispy vegetable dumplings simmered in a bold and spicy soy-garlic-ginger sauce.', price: 349, image_url: 'https://images.unsplash.com/photo-1512058560366-cd2429bb5c63?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Veg Chinese'], name: 'Hakka Noodles', description: 'Thin wok-tossed noodles with colorful julienned vegetables and oriental spices.', price: 329, image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Veg Chinese'], name: 'Schezwan Fried Rice', description: 'Spicy aromatic rice stir-fried with seasonal vegetables in a pungent Schezwan sauce.', price: 379, image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=300&fit=crop', is_available: true },

    // Punjabi
    { category_id: catMap['Veg Punjabi'], name: 'Paneer Butter Masala', description: 'Succulent cubes of cottage cheese in a rich, velvety tomato and cashew nut gravy.', price: 449, image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Veg Punjabi'], name: 'Dal Makhani', description: 'Whole black lentils slow-cooked overnight with butter and cream for an authentic taste.', price: 399, image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Veg Punjabi'], name: 'Aloo Paratha', description: 'Traditional whole wheat flatbread stuffed with a spicy mashed potato filling, served with butter.', price: 149, image_url: 'https://images.unsplash.com/photo-1601050690597-df056fb1ce24?w=400&h=300&fit=crop', is_available: true },

    // Beverages
    { category_id: catMap['Veg Beverages'], name: 'Masala Chai', description: 'Authentic Indian tea brewed with milk and a secret blend of fragrant spices.', price: 99, image_url: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Veg Beverages'], name: 'Mango Lassi', description: 'A thick, chilled yogurt drink blended with sweet Alphonso mango pulp.', price: 149, image_url: 'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Veg Beverages'], name: 'Fresh Lime Soda', description: 'Zesty and refreshing lemon drink served sweet, salted, or mixed over ice.', price: 129, image_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&h=300&fit=crop', is_available: true },

    // Desserts
    { category_id: catMap['Desserts'], name: 'Gulab Jamun', description: 'Warm, syrup-soaked milk dumplings infused with cardamom and saffron.', price: 199, image_url: 'https://images.unsplash.com/photo-1589119908995-c6837fa14848?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Desserts'], name: 'Chocolate Lava Cake', description: 'Decadent warm chocolate cake with a gooey, molten chocolate center.', price: 299, image_url: 'https://images.unsplash.com/photo-1624353365286-3f8d62da911b?w=400&h=300&fit=crop', is_available: true },
    { category_id: catMap['Desserts'], name: 'New York Cheesecake', description: 'Rich and creamy classic cheesecake served with a tangy wild berry compote.', price: 349, image_url: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&h=300&fit=crop', is_available: true },
  ];

  const { error: insItemsErr } = await supabase.from('menu_items').insert(items);
  if (insItemsErr) {
    console.error('Error inserting items:', insItemsErr);
  } else {
    console.log('Successfully repopulated menu with 18 items.');
  }
}

resetMenu();
