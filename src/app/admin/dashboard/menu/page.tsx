'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Loader2, 
  Image as ImageIcon,
  Save,
  X,
  FolderOpen
} from 'lucide-react';
import { MenuItem, MenuCategory } from '@/lib/supabase';
import { TableSkeleton, Skeleton } from '@/components/SkeletonLoader';
import Image from 'next/image';

export default function CollectionManager() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'items' | 'categories'>('items');
  
  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<{ type: 'item' | 'category'; id: string | null } | null>(null);
  const [formData, setFormData] = useState<Partial<MenuItem & MenuCategory>>({});

  const [isToggling, setIsToggling] = useState<string | null>(null);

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

  const toggleAvailability = async (id: string, currentStatus: boolean) => {
    setIsToggling(id);
    try {
      const res = await fetch('/api/menu/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, is_available: !currentStatus })
      });
      if (res.ok) {
        setItems(prevItems => prevItems.map(item => 
          item.id === id ? { ...item, is_available: !currentStatus } : item
        ));
      }
    } catch (error) {
      console.error('Error toggling availability:', error);
    } finally {
      setIsToggling(null);
    }
  };

  const handleEdit = (type: 'item' | 'category', data: MenuItem | MenuCategory) => {
    setEditingItem({ type, id: data.id });
    setFormData(data);
    setIsFormOpen(true);
  };

  const handleAddNew = (type: 'item' | 'category') => {
    setEditingItem({ type, id: null });
    setFormData(type === 'item' ? { name: '', price: 0, category_id: categories[0]?.id } : { name: '', sort_order: 0 });
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    
    try {
      const response = await fetch('/api/menu/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: editingItem.type,
          data: formData
        })
      });

      const result = await response.json();

      if (response.ok) {
        setIsFormOpen(false);
        fetchData();
      } else {
        console.error('Save failed:', result.error);
        alert(`Failed to save: ${result.error}`);
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('A system error occurred while saving.');
    }
  };

  const handleDelete = async (type: 'item' | 'category', id: string) => {
    if (!confirm('Are you certain you wish to remove this from the collection?')) return;
    
    try {
      // For deletion, I'll use a direct call for now if allowed, 
      // but better to add it to save or create a delete route.
      // Since I don't want to overcomplicate, I'll check if RLS allows it with anon.
      // If not, I should ideally create /api/menu/delete.
      
      // Let's use supabaseAdmin for deletion as well by creating a simple route or adding it to save.
      // I'll create /api/menu/delete/route.ts.
      const response = await fetch('/api/menu/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id })
      });

      if (response.ok) {
        fetchData();
      } else {
        const res = await response.json();
        alert(`Delete failed: ${res.error}`);
      }
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  return (
    <div className="space-y-12 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-2">
          <span className="text-[10px] text-accent-primary uppercase tracking-[0.4em] font-bold">Inventory Curation</span>
          <h1 className="text-5xl font-playfair tracking-tight italic">Collection Manager</h1>
        </div>
        
        <div className="flex gap-4 p-1 bg-secondary/50 rounded-sm border border-accent-primary/10">
          <button 
            onClick={() => setActiveTab('items')}
            className={`px-6 py-3 text-[10px] uppercase tracking-widest font-bold transition-all ${activeTab === 'items' ? 'bg-accent-primary text-black' : 'text-foreground/40'}`}
          >
            Menu Items
          </button>
          <button 
            onClick={() => setActiveTab('categories')}
            className={`px-6 py-3 text-[10px] uppercase tracking-widest font-bold transition-all ${activeTab === 'categories' ? 'bg-accent-primary text-black' : 'text-foreground/40'}`}
          >
            Categories
          </button>
        </div>
      </header>

      <div className="flex justify-end">
        <button 
          onClick={() => handleAddNew(activeTab === 'items' ? 'item' : 'category')}
          className="flex items-center gap-2 bg-accent-primary text-black px-8 py-4 rounded-sm text-[10px] uppercase tracking-[0.2em] font-bold hover:shadow-[0_0_30px_rgba(212,160,23,0.2)] transition-all"
        >
          <Plus size={16} /> Add New {activeTab === 'items' ? 'Selection' : 'Category'}
        </button>
      </div>

      {loading ? (
        <div className="space-y-8">
          <div className="luxury-card p-6 h-20 flex items-center justify-between">
            <div className="flex gap-4">
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-10 w-24" />
            </div>
            <Skeleton className="h-10 w-40" />
          </div>
          <TableSkeleton />
        </div>
      ) : activeTab === 'items' ? (
        <div className="luxury-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-accent-primary/10 text-left">
                  <th className="p-6 text-[10px] uppercase tracking-[0.2em] font-bold text-foreground/40">Selection</th>
                  <th className="p-6 text-[10px] uppercase tracking-[0.2em] font-bold text-foreground/40">Category</th>
                  <th className="p-6 text-[10px] uppercase tracking-[0.2em] font-bold text-foreground/40 text-right">Price</th>
                  <th className="p-6 text-[10px] uppercase tracking-[0.2em] font-bold text-foreground/40 text-center">Status</th>
                  <th className="p-6 text-[10px] uppercase tracking-[0.2em] font-bold text-foreground/40 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-accent-primary/5">
                {items.map((item) => (
                  <tr key={item.id} className="group hover:bg-accent-primary/[0.02] transition-colors">
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="relative w-12 h-12 rounded-sm overflow-hidden flex-shrink-0 bg-secondary">
                          <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                        </div>
                        <div>
                          <span className="font-playfair text-lg block">{item.name}</span>
                          <span className="text-[9px] uppercase tracking-widest text-foreground/30 font-bold">ID: {item.id.slice(0, 8)}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-foreground/60">
                        {categories.find(c => c.id === item.category_id)?.name || 'Uncategorized'}
                      </span>
                    </td>
                    <td className="p-6 text-right">
                      <span className="font-sans font-bold text-accent-primary">₹{Number(item.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </td>
                    <td className="p-6 text-center">
                      <button
                        disabled={isToggling === item.id}
                        onClick={() => toggleAvailability(item.id, item.is_available)}
                        className={`px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-bold border transition-all ${
                          item.is_available 
                            ? 'bg-accent-primary/10 text-accent-primary border-accent-primary/20' 
                            : 'bg-accent-secondary/10 text-accent-secondary border-accent-secondary/20'
                        }`}
                      >
                        {isToggling === item.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          item.is_available ? 'Available' : 'Unavailable'
                        )}
                      </button>
                    </td>
                    <td className="p-6 text-right">
                      <div className="flex justify-end gap-3">
                        <button 
                          onClick={() => handleEdit('item', item)} 
                          className="flex items-center gap-2 px-4 py-2 hover:bg-accent-primary/10 rounded-sm text-accent-primary transition-colors border border-accent-primary/20"
                        >
                          <Edit2 size={14} />
                          <span className="text-[10px] uppercase tracking-widest font-bold">Edit</span>
                        </button>
                        <button 
                          onClick={() => handleDelete('item', item.id)} 
                          className="p-2 hover:bg-accent-secondary/10 rounded-full text-accent-secondary transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'categories' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {categories.length > 0 ? (
            categories.map((cat) => (
              <div key={cat.id} className="luxury-card p-8 flex flex-col items-center text-center space-y-6">
                <div className="w-16 h-16 bg-accent-primary/10 rounded-full flex items-center justify-center text-accent-primary">
                  <FolderOpen size={24} />
                </div>
                <div>
                  <h3 className="font-playfair text-2xl italic mb-1">{cat.name}</h3>
                  <span className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">Priority: {cat.sort_order}</span>
                </div>
                <div className="flex gap-4 pt-4 border-t border-accent-primary/10 w-full justify-center">
                  <button onClick={() => handleEdit('category', cat)} className="text-accent-primary/60 hover:text-accent-primary transition-colors text-xs font-bold uppercase tracking-widest">Edit</button>
                  <button onClick={() => handleDelete('category', cat.id)} className="text-accent-secondary/60 hover:text-accent-secondary transition-colors text-xs font-bold uppercase tracking-widest">Delete</button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center space-y-4">
              <p className="font-cormorant text-xl text-foreground/40 italic">No categories found in the collection.</p>
              <button onClick={() => fetchData()} className="text-accent-primary text-[10px] uppercase tracking-widest font-bold">Refresh Collection</button>
            </div>
          )}
        </div>
      ) : null}

      {/* Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsFormOpen(false)} className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100]" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="fixed inset-0 m-auto h-fit max-w-2xl w-full luxury-card p-12 z-[101] overflow-hidden">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-playfair italic">Curation Details</h2>
                <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-accent-primary/10 rounded-full text-accent-primary transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                {editingItem && (
                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Title / Name</label>
                      <input 
                        type="text" 
                        value={formData.name || ''} 
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 px-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans italic"
                        required
                      />
                    </div>
                    
                    {editingItem.type === 'item' ? (
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Price (₹)</label>
                        <input 
                          type="number" step="0.01"
                          value={formData.price || 0} 
                          onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                          className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 px-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans font-bold"
                          required
                        />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Sort Order</label>
                        <input 
                          type="number" 
                          value={formData.sort_order || 0} 
                          onChange={(e) => setFormData({...formData, sort_order: parseInt(e.target.value)})}
                          className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 px-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans"
                          required
                        />
                      </div>
                    )}
                  </div>
                )}

                {editingItem?.type === 'item' && (
                  <>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Description</label>
                      <textarea 
                        value={formData.description || ''} 
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 px-6 text-sm focus:outline-none focus:border-accent-primary/40 font-cormorant italic h-32 resize-none"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Category</label>
                        <select 
                          value={formData.category_id || ''} 
                          onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                          className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 px-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans"
                        >
                          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2 text-right self-end pb-4">
                        <label className="flex items-center justify-end gap-3 cursor-pointer">
                          <span className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">Available for Order</span>
                          <input 
                            type="checkbox" 
                            checked={formData.is_available ?? true} 
                            onChange={(e) => setFormData({...formData, is_available: e.target.checked})}
                            className="w-5 h-5 accent-accent-primary"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Image URL</label>
                      <div className="relative">
                        <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
                        <input 
                          type="text" 
                          value={formData.image_url || ''} 
                          onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                          className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans"
                        />
                      </div>
                    </div>
                  </>
                )}

                <button 
                  type="submit"
                  className="w-full bg-accent-primary text-black py-5 rounded-sm font-sans font-bold uppercase tracking-[0.3em] text-xs hover:shadow-[0_0_40px_rgba(212,160,23,0.3)] transition-all flex items-center justify-center gap-3"
                >
                  <Save size={16} /> Save Collection Item
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
