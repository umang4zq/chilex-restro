'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ChefHat, CheckCircle2, Utensils, Search } from 'lucide-react';
import { supabase, Order, OrderStatus } from '@/lib/supabase';
import { ThemeToggle } from '@/components/ThemeToggle';
import { KitchenSkeleton } from '@/components/SkeletonLoader';

type ExtendedOrder = Order & {
  tables: { table_number: number } | null;
  order_items: {
    id: string;
    quantity: number;
    special_instructions: string | null;
    menu_items: { name: string } | null;
  }[];
};

const STATUS_FLOW: OrderStatus[] = ['pending', 'cooking', 'ready', 'served', 'paid'];

export default function KitchenDashboard() {
  const [orders, setOrders] = useState<ExtendedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('');

  useEffect(() => {
    fetchOrders();

    const channel = supabase
      .channel('kitchen-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => fetchOrders()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchOrders() {
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();
      
      if (Array.isArray(data)) {
        setOrders(data as ExtendedOrder[]);
      } else {
        console.error('Kitchen: Unexpected data format:', data);
      }
    } catch (error) {
      console.error('Kitchen: Fetch error:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateStatus = async (orderId: string, currentStatus: OrderStatus) => {
    const currentIndex = STATUS_FLOW.indexOf(currentStatus);
    const nextStatus = STATUS_FLOW[currentIndex + 1];

    if (nextStatus) {
      await supabase
        .from('orders')
        .update({ status: nextStatus })
        .eq('id', orderId);
      
      // Local update for immediate feedback
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: nextStatus } : o));
    }
  };

  const getTimeElapsed = (createdAt: string) => {
    const start = new Date(createdAt).getTime();
    const now = new Date().getTime();
    const diff = Math.floor((now - start) / 60000);
    return diff;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground p-8 md:p-12 font-sans">
        <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="space-y-2">
            <span className="text-[10px] text-accent-primary uppercase tracking-[0.4em] font-bold">Culinary Excellence</span>
            <h1 className="text-5xl font-playfair tracking-tight">Kitchen Atelier</h1>
          </div>
        </header>
        <KitchenSkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8 md:p-12 font-sans selection:bg-accent-primary selection:text-black">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
        <div className="space-y-2">
          <span className="text-[10px] text-accent-primary uppercase tracking-[0.4em] font-bold">Culinary Excellence</span>
          <h1 className="text-5xl font-playfair tracking-tight">Kitchen Atelier</h1>
        </div>
        
        <div className="flex items-center gap-6">
          <ThemeToggle />
          <div className="h-10 w-[1px] bg-accent-primary/10" />
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
            <input 
              type="text" 
              placeholder="Filter by Table..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-secondary/50 border border-accent-primary/10 rounded-full py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 transition-colors w-64 font-sans italic"
            />
          </div>
          <div className="h-10 w-[1px] bg-accent-primary/10" />
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-accent-primary animate-pulse shadow-[0_0_10px_rgba(212,160,23,0.5)]" />
            <span className="text-[10px] uppercase tracking-widest font-bold text-accent-primary/60">Live Feed</span>
          </div>
        </div>
      </header>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        <AnimatePresence mode="popLayout">
          {orders
            .filter(o => !filter || o.tables?.table_number.toString().includes(filter))
            .map((order) => (
            <motion.div
              layout
              key={order.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`luxury-card p-8 rounded-sm relative group overflow-hidden ${
                order.status === 'ready' ? 'border-accent-primary/40' : ''
              }`}
            >
              {/* Status Indicator Bar */}
              <div className={`absolute top-0 left-0 right-0 h-[3px] transition-colors duration-500 ${
                order.status === 'pending' ? 'bg-accent-secondary/30' : 
                order.status === 'cooking' ? 'bg-accent-primary/40' : 
                'bg-accent-primary shadow-[0_0_15px_rgba(212,160,23,0.5)]'
              }`} />

              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-3xl font-playfair italic mb-1">Table {order.tables?.table_number}</h2>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-foreground/40 font-sans">
                    <Clock className="w-3 h-3" />
                    {getTimeElapsed(order.created_at)} mins ago
                  </div>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] uppercase tracking-widest text-accent-primary font-bold mb-1">Status</span>
                  <span className="text-sm font-sans font-bold capitalize italic">{order.status}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-4 mb-10 min-h-[120px]">
                {order.order_items.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <div className="flex justify-between items-baseline gap-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-sans font-bold text-accent-primary bg-accent-primary/10 w-6 h-6 rounded flex items-center justify-center">
                          {item.quantity}
                        </span>
                        <span className="font-cormorant text-xl text-foreground/80 italic">{item.menu_items?.name}</span>
                      </div>
                      <div className="h-[1px] flex-1 border-b border-dotted border-accent-primary/10" />
                    </div>
                    {item.special_instructions && (
                      <p className="text-[10px] text-accent-secondary uppercase tracking-widest font-bold ml-9 italic">
                        * {item.special_instructions}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-accent-primary/10">
                <div className="space-y-1">
                  <span className="block text-[10px] text-foreground/30 uppercase tracking-[0.2em] font-bold">Total Val.</span>
                  <span className="text-lg font-sans font-bold text-accent-primary">₹{Number(order.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>

                <button
                  onClick={() => handleUpdateStatus(order.id, order.status)}
                  className="bg-accent-primary text-black px-6 py-3 rounded-sm font-sans font-bold uppercase tracking-widest text-[10px] hover:shadow-[0_0_20px_rgba(212,160,23,0.3)] transition-all active:scale-95 flex items-center gap-3"
                >
                  {order.status === 'pending' && <><ChefHat className="w-4 h-4" /> Start Cooking</>}
                  {order.status === 'cooking' && <><CheckCircle2 className="w-4 h-4" /> Set Ready</>}
                  {order.status === 'ready' && <><Utensils className="w-4 h-4" /> Mark Served</>}
                  {order.status === 'served' && <><CheckCircle2 className="w-4 h-4" /> Complete</>}
                </button>
              </div>

              {/* Decorative Accent */}
              <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-accent-primary/5 rounded-full blur-2xl group-hover:bg-accent-primary/10 transition-colors duration-700" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Footer Navigation */}
      <footer className="fixed bottom-0 left-0 right-0 p-8 flex justify-center pointer-events-none">
        <div className="bg-secondary/90 backdrop-blur-xl border border-accent-primary/20 rounded-full px-8 py-4 flex gap-12 pointer-events-auto shadow-2xl">
          <button className="text-accent-primary font-sans font-bold uppercase tracking-widest text-[10px] flex items-center gap-2 border-b-2 border-accent-primary pb-1">
            Orders Feed
          </button>
          <a href="/kitchen/menu" className="text-foreground/40 hover:text-accent-primary transition-colors font-sans font-bold uppercase tracking-widest text-[10px] flex items-center gap-2 pb-1">
            Menu Management
          </a>
        </div>
      </footer>
    </div>
  );
}
