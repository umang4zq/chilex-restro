'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { MenuItem, MenuCategory } from '@/lib/supabase';
import { MenuSkeleton } from '@/components/SkeletonLoader';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';


export default function MenuManagement() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const response = await fetch('/api/menu');
      const data = await response.json();
      if (data.categories) setCategories(data.categories);
      if (data.items) setItems(data.items);
    } catch (error) {
      console.error('Error fetching menu data:', error);
    } finally {
      setLoading(false);
    }
  }

  const toggleAvailability = async (itemId: string, currentStatus: boolean) => {
    try {
      const response = await fetch('/api/menu/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: itemId, is_available: !currentStatus })
      });

      if (response.ok) {
        setItems(prev => prev.map(item => item.id === itemId ? { ...item, is_available: !currentStatus } : item));
      }
    } catch (error) {
      console.error('Error toggling availability:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground p-8 md:p-12 font-sans">
        <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="space-y-2">
            <span className="text-[10px] text-accent-primary uppercase tracking-[0.4em] font-bold">Inventory & Curation</span>
            <h1 className="text-5xl font-playfair tracking-tight">Menu Curation</h1>
          </div>
        </header>
        <MenuSkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8 md:p-12 font-sans selection:bg-accent-primary selection:text-black pb-32">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
        <div className="space-y-2">
          <Link href="/kitchen" className="text-accent-primary/60 hover:text-accent-primary transition-colors flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold mb-4">
            <ArrowLeft className="w-3 h-3" /> Back to Atelier
          </Link>
          <span className="text-[10px] text-accent-primary uppercase tracking-[0.4em] font-bold">Inventory & Curation</span>
          <h1 className="text-5xl font-playfair tracking-tight">Menu Curation</h1>
        </div>
        
        <div className="flex items-center gap-6">
          <ThemeToggle />
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
            <input 
              type="text" 
              placeholder="Search our collection..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-secondary/50 border border-accent-primary/10 rounded-full py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 transition-colors w-72 font-sans italic"
            />
          </div>
        </div>
      </header>

      {/* Categories Sections */}
      <div className="space-y-24">
        {categories.map((cat) => {
          const categoryItems = items.filter(i => i.category_id === cat.id && i.name.toLowerCase().includes(search.toLowerCase()));
          if (categoryItems.length === 0) return null;

          return (
            <section key={cat.id}>
              <div className="flex items-center gap-6 mb-12">
                <h2 className="text-3xl font-playfair italic whitespace-nowrap">{cat.name}</h2>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-accent-primary/20 to-transparent" />
                <span className="text-[10px] uppercase tracking-widest text-accent-primary/60 font-bold">{categoryItems.length} Selections</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence>
                  {categoryItems.map((item) => (
                    <motion.div
                      layout
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`luxury-card p-6 rounded-sm flex items-center gap-6 group transition-all duration-700 ${!item.is_available ? 'opacity-50 grayscale' : ''}`}
                    >
                      <div className="relative w-24 h-24 rounded-sm overflow-hidden flex-shrink-0">
                        <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                        <div className="absolute inset-0 ring-1 ring-inset ring-accent-primary/10" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-playfair text-xl mb-1 truncate">{item.name}</h3>
                        <p className="text-[11px] text-foreground/40 font-sans uppercase tracking-widest mb-4 font-bold">
                          ₹{Number(item.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        
                        <button
                          onClick={() => toggleAvailability(item.id, item.is_available)}
                          className={`flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold transition-colors ${
                            item.is_available 
                              ? 'text-accent-primary hover:text-accent-secondary' 
                              : 'text-foreground/40 hover:text-foreground/70'
                          }`}
                        >
                          {item.is_available ? (
                            <><Eye className="w-3 h-3" /> Available</>
                          ) : (
                            <><EyeOff className="w-3 h-3" /> Unavailable</>
                          )}
                        </button>
                      </div>

                      {!item.is_available && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/5 pointer-events-none">
                          <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-accent-primary/40 rotate-12 border border-accent-primary/20 px-4 py-2 bg-background/80 backdrop-blur-sm">Sold Out</span>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </section>
          );
        })}
      </div>

      {/* Footer Navigation */}
      <footer className="fixed bottom-0 left-0 right-0 p-8 flex justify-center pointer-events-none">
        <div className="bg-secondary/90 backdrop-blur-xl border border-accent-primary/20 rounded-full px-8 py-4 flex gap-12 pointer-events-auto shadow-2xl">
          <Link href="/kitchen" className="text-foreground/40 hover:text-accent-primary transition-colors font-sans font-bold uppercase tracking-widest text-[10px] flex items-center gap-2 pb-1">
            Orders Feed
          </Link>
          <button className="text-accent-primary font-sans font-bold uppercase tracking-widest text-[10px] flex items-center gap-2 border-b-2 border-accent-primary pb-1">
            Menu Management
          </button>
        </div>
      </footer>
    </div>
  );
}
