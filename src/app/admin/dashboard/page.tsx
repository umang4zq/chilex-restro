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
import { MenuItem, MenuCategory } from '@/lib/supabase';
import { AdminDashboardSkeleton } from '@/components/SkeletonLoader';

type Stats = {
  revenueToday: number;
  totalOrders: number;
  activeTables: number;
  popularItems: { name: string; count: number }[];
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isToggling, setIsToggling] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Stats from API
      const statsRes = await fetch('/api/admin/stats');
      const statsData = await statsRes.json();
      if (!statsData.error) {
        setStats(statsData);
      }

      // 2. Menu Items & Categories
      const menuRes = await fetch('/api/menu');
      const menuData = await menuRes.json();
      if (menuData.items) setMenuItems(menuData.items);
      if (menuData.categories) setCategories(menuData.categories);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleAvailability = async (id: string, currentStatus: boolean) => {
    setIsToggling(id);
    try {
      const res = await fetch('/api/menu/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, is_available: !currentStatus })
      });
      if (res.ok) {
        setMenuItems(items => items.map(item => 
          item.id === id ? { ...item, is_available: !currentStatus } : item
        ));
      }
    } catch (error) {
      console.error('Error toggling availability:', error);
    } finally {
      setIsToggling(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-12">
        <header className="flex justify-between items-end">
          <div className="space-y-2">
            <span className="text-[10px] text-accent-primary uppercase tracking-[0.4em] font-bold">Performance Summary</span>
            <h1 className="text-5xl font-playfair tracking-tight italic">The State of Chilex</h1>
          </div>
        </header>
        <AdminDashboardSkeleton />
      </div>
    );
  }

  const statCards = [
    { label: 'Revenue Today', value: `₹${stats?.revenueToday.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: DollarSign, trend: '+12.5%' },
    { label: 'Total Orders', value: stats?.totalOrders, icon: ShoppingBag, trend: '+5' },
    { label: 'Active Tables', value: stats?.activeTables, icon: Users, trend: 'Live' },
    { label: 'Average Check', value: `₹${stats && stats.totalOrders > 0 ? (stats.revenueToday / stats.totalOrders).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}`, icon: TrendingUp, trend: 'Stable' },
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
        {/* Popular Items Chart */}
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

        {/* Realtime Snapshot */}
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

      {/* Menu Items Orchestration Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="luxury-card p-10 space-y-8"
      >
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <h2 className="text-2xl font-playfair italic">Menu Items Orchestration</h2>
            <p className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">Manage Live Collection Visibility</p>
          </div>
          <div className="w-12 h-12 bg-accent-primary/5 rounded-full flex items-center justify-center text-accent-primary">
            <ShoppingBag size={24} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-accent-primary/10 text-left">
                <th className="pb-6 text-[10px] uppercase tracking-[0.2em] font-bold text-foreground/40">Selection</th>
                <th className="pb-6 text-[10px] uppercase tracking-[0.2em] font-bold text-foreground/40">Category</th>
                <th className="pb-6 text-[10px] uppercase tracking-[0.2em] font-bold text-foreground/40 text-right">Price</th>
                <th className="pb-6 text-[10px] uppercase tracking-[0.2em] font-bold text-foreground/40 text-center">Status</th>
                <th className="pb-6 text-[10px] uppercase tracking-[0.2em] font-bold text-foreground/40 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-accent-primary/5">
              {menuItems.map((item) => (
                <tr key={item.id} className="group hover:bg-accent-primary/[0.02] transition-colors">
                  <td className="py-6 pr-4">
                    <span className="font-playfair text-lg block">{item.name}</span>
                    <span className="text-[9px] uppercase tracking-widest text-foreground/30 font-bold">ID: {item.id.slice(0, 8)}</span>
                  </td>
                  <td className="py-6 pr-4">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-foreground/60">
                      {categories.find(c => c.id === item.category_id)?.name || 'Uncategorized'}
                    </span>
                  </td>
                  <td className="py-6 pr-4 text-right">
                    <span className="font-sans font-bold text-accent-primary">₹{Number(item.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </td>
                  <td className="py-6 px-4 text-center">
                    <div className="flex justify-center">
                      {item.is_available ? (
                        <span className="px-3 py-1 bg-accent-primary/10 text-accent-primary text-[9px] uppercase tracking-widest font-bold rounded-full border border-accent-primary/20">
                          Available
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-accent-secondary/10 text-accent-secondary text-[9px] uppercase tracking-widest font-bold rounded-full border border-accent-secondary/20">
                          Unavailable
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-6 text-right">
                    <button
                      disabled={isToggling === item.id}
                      onClick={() => toggleAvailability(item.id, item.is_available)}
                      className={`
                        px-4 py-2 rounded-sm text-[9px] uppercase tracking-widest font-bold transition-all
                        ${item.is_available 
                          ? 'border border-accent-secondary/30 text-accent-secondary hover:bg-accent-secondary hover:text-white' 
                          : 'bg-accent-primary text-black hover:shadow-[0_0_20px_rgba(212,160,23,0.3)]'}
                        disabled:opacity-50
                      `}
                    >
                      {isToggling === item.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : item.is_available ? (
                        'Deactivate'
                      ) : (
                        'Activate'
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.section>
    </div>
  );
}
