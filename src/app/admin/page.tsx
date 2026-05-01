'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  DollarSign, 
  ArrowUpRight, 
  Loader2,
  Calendar
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Stats = {
  revenueToday: number;
  totalOrders: number;
  activeTables: number;
  popularItems: { name: string; count: number }[];
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayISO = today.toISOString();

      // 1. Revenue & Orders Today
      const { data: ordersToday } = await supabase
        .from('orders')
        .select('total_amount')
        .gte('created_at', todayISO);

      const revenueToday = ordersToday?.reduce((sum, o) => sum + Number(o.total_amount), 0) || 0;
      const totalOrders = ordersToday?.length || 0;

      // 2. Active Tables
      const { count: activeTables } = await supabase
        .from('tables')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'occupied');

      // 3. Popular Items (Aggregated)
      const { data: popularData } = await supabase
        .from('order_items')
        .select(`
          quantity,
          menu_items (name)
        `);

      const itemCounts: Record<string, number> = {};
      interface PopularDataItem {
        quantity: number;
        menu_items: { name: string } | { name: string }[] | null;
      }
      (popularData as unknown as PopularDataItem[])?.forEach((oi) => {
        const menuItem = Array.isArray(oi.menu_items) ? oi.menu_items[0] : oi.menu_items;
        const name = menuItem?.name;
        if (name) {
          itemCounts[name] = (itemCounts[name] || 0) + oi.quantity;
        }
      });

      const popularItems = Object.entries(itemCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setStats({
        revenueToday,
        totalOrders,
        activeTables: activeTables || 0,
        popularItems
      });
      setLoading(false);
    }

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-accent-primary animate-spin" />
      </div>
    );
  }

  const statCards = [
    { label: 'Revenue Today', value: `$${stats?.revenueToday.toFixed(2)}`, icon: DollarSign, trend: '+12.5%' },
    { label: 'Total Orders', value: stats?.totalOrders, icon: ShoppingBag, trend: '+5' },
    { label: 'Active Tables', value: stats?.activeTables, icon: Users, trend: 'Live' },
    { label: 'Average Check', value: `$${stats && stats.totalOrders > 0 ? (stats.revenueToday / stats.totalOrders).toFixed(2) : '0.00'}`, icon: TrendingUp, trend: 'Stable' },
  ];

  return (
    <div className="space-y-12">
      <header className="flex justify-between items-end">
        <div className="space-y-2">
          <span className="text-[10px] text-accent-primary uppercase tracking-[0.4em] font-bold">Performance Summary</span>
          <h1 className="text-5xl font-playfair tracking-tight italic">The State of Chilex</h1>
        </div>
        <div className="flex items-center gap-3 bg-secondary/50 px-6 py-3 rounded-full border border-accent-primary/10">
          <Calendar className="w-4 h-4 text-accent-primary" />
          <span className="text-xs font-sans font-bold uppercase tracking-widest text-foreground/60">
            {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
      </header>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
        {statCards.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="luxury-card p-8 group overflow-hidden relative"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <stat.icon size={64} className="text-accent-primary" />
            </div>
            <span className="block text-[10px] text-foreground/40 uppercase tracking-[0.2em] font-bold mb-4">{stat.label}</span>
            <div className="flex items-baseline gap-4">
              <span className="text-4xl font-sans font-bold tracking-tighter">{stat.value}</span>
              <span className="text-[10px] text-accent-primary font-bold flex items-center gap-1">
                <ArrowUpRight size={10} /> {stat.trend}
              </span>
            </div>
            <div className="mt-6 h-[1px] w-12 bg-accent-primary/30 group-hover:w-full transition-all duration-700" />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Popular Items Chart (Custom Elegant SVG) */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="luxury-card p-10 space-y-8"
        >
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-playfair italic">Popular Selections</h2>
            <span className="text-[10px] uppercase tracking-widest text-accent-primary font-bold">All Time Demand</span>
          </div>

          <div className="space-y-10 pt-4">
            {stats?.popularItems.map((item, idx) => {
              const maxCount = Math.max(...stats.popularItems.map(i => i.count));
              const percentage = (item.count / maxCount) * 100;
              
              return (
                <div key={item.name} className="space-y-3">
                  <div className="flex justify-between text-sm font-sans font-bold tracking-tight">
                    <span className="text-foreground/80">{item.name}</span>
                    <span className="text-accent-primary">{item.count} orders</span>
                  </div>
                  <div className="h-[2px] w-full bg-accent-primary/5 relative overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1.5, delay: idx * 0.2, ease: "circOut" }}
                      className="absolute inset-0 bg-accent-primary shadow-[0_0_10px_rgba(212,160,23,0.5)]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Realtime Snapshot Placeholder / Secondary Metric */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="luxury-card p-10 flex flex-col justify-center text-center space-y-6 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-accent-primary/[0.02] pointer-events-none" />
          <div className="space-y-2 relative z-10">
            <h3 className="text-3xl font-playfair">Signature Excellence</h3>
            <p className="text-sm font-cormorant text-foreground/60 italic leading-relaxed max-w-xs mx-auto">
              &quot;To run a Michelin-star establishment is to master the art of data as precisely as the art of the sauce.&quot;
            </p>
          </div>
          <div className="flex justify-center gap-12 relative z-10 pt-4">
            <div>
              <span className="block text-[10px] text-accent-primary uppercase tracking-[0.2em] font-bold mb-1">Kitchen Load</span>
              <span className="text-2xl font-sans font-bold italic">Optimal</span>
            </div>
            <div className="w-[1px] bg-accent-primary/10 h-10 self-center" />
            <div>
              <span className="block text-[10px] text-accent-primary uppercase tracking-[0.2em] font-bold mb-1">Service Quality</span>
              <span className="text-2xl font-sans font-bold italic">98.4%</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
