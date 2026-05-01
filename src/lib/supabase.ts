import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Table = {
  id: string;
  table_number: number;
  qr_code?: string;
  status: 'available' | 'occupied' | 'reserved';
};

export type MenuCategory = {
  id: string;
  name: string;
  icon: string;
  sort_order: number;
};

export type MenuItem = {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
};

export type OrderStatus = 'pending' | 'cooking' | 'ready' | 'served' | 'paid';

export type Order = {
  id: string;
  table_id: string;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  menu_item_id: string;
  quantity: number;
  price: number;
  special_instructions?: string;
};
