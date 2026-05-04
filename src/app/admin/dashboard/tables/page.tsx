'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  ExternalLink,
  Table as TableIcon,
  X,
  Smartphone
} from 'lucide-react';
import { Table } from '@/lib/supabase';
import { TableSkeleton } from '@/components/SkeletonLoader';
import Image from 'next/image';

export default function TableOrchestration() {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTableNum, setNewTableNum] = useState<number | ''>('');

  useEffect(() => {
    fetchTables();
  }, []);

  async function fetchTables() {
    setLoading(true);
    try {
      const response = await fetch('/api/tables');
      const data = await response.json();
      if (Array.isArray(data)) {
        setTables(data);
      }
    } catch (error) {
      console.error('Error fetching tables:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNum) return;

    const qrUrl = `${window.location.origin}/menu?table=${newTableNum}`;
    try {
      const response = await fetch('/api/tables/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          table_number: newTableNum,
          qr_code: qrUrl,
          status: 'available'
        })
      });

      if (response.ok) {
        setIsAddOpen(false);
        setNewTableNum('');
        fetchTables();
      }
    } catch (error) {
      console.error('Error adding table:', error);
    }
  };

  const handleDeleteTable = async (id: string) => {
    if (!confirm('Relinquish this table from the floor plan?')) return;
    try {
      const response = await fetch('/api/tables/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });

      if (response.ok) {
        fetchTables();
      }
    } catch (error) {
      console.error('Error deleting table:', error);
    }
  };

  const getQRCodeImage = (url: string) => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}&bgcolor=FAF7F2&color=D4A017`;
  };

  return (
    <div className="space-y-12 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-2">
          <span className="text-[10px] text-accent-primary uppercase tracking-[0.4em] font-bold">Floor Orchestration</span>
          <h1 className="text-5xl font-playfair tracking-tight italic">Dining Ensembles</h1>
        </div>
        
        <button 
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 bg-accent-primary text-black px-8 py-4 rounded-sm text-[10px] uppercase tracking-[0.2em] font-bold hover:shadow-[0_0_30px_rgba(212,160,23,0.2)] transition-all"
        >
          <Plus size={16} /> Commission New Table
        </button>
      </header>

      {loading ? (
        <TableSkeleton />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {tables.map((table) => (
            <motion.div 
              layout
              key={table.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="luxury-card p-8 group relative overflow-hidden"
            >
              <div className="flex justify-between items-start mb-8">
                <div className="w-12 h-12 bg-accent-primary/10 rounded-full flex items-center justify-center text-accent-primary">
                  <TableIcon size={20} />
                </div>
                <span className={`text-[8px] uppercase tracking-[0.2em] font-bold px-3 py-1 rounded-full border ${
                  table.status === 'available' ? 'border-accent-primary/20 text-accent-primary' : 'border-accent-secondary/20 text-accent-secondary'
                }`}>
                  {table.status}
                </span>
              </div>

              <div className="space-y-6 text-center">
                <h3 className="text-4xl font-playfair italic">Table {table.table_number}</h3>
                
                <div className="relative mx-auto w-32 h-32 p-2 bg-white rounded-sm border border-accent-primary/10 group-hover:border-accent-primary/40 transition-colors">
                  <Image 
                    src={getQRCodeImage(table.qr_code || '')} 
                    alt="QR Code" 
                    fill 
                    className="object-contain p-2 grayscale group-hover:grayscale-0 transition-all duration-700" 
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                    <a href={table.qr_code || ''} target="_blank" rel="noreferrer" className="p-2 bg-accent-primary text-black rounded-full shadow-xl">
                      <ExternalLink size={16} />
                    </a>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-center gap-6">
                  <div className="flex flex-col items-center gap-1">
                    <Smartphone size={14} className="text-accent-primary/40" />
                    <span className="text-[9px] uppercase tracking-widest text-foreground/40 font-bold">Digital Ready</span>
                  </div>
                  <div className="w-[1px] h-6 bg-accent-primary/10" />
                  <button 
                    onClick={() => handleDeleteTable(table.id)}
                    className="text-[9px] uppercase tracking-widest text-accent-secondary font-bold hover:underline"
                  >
                    Decommission
                  </button>
                </div>
              </div>

              {/* Decorative Accent */}
              <div className="absolute -bottom-8 -right-8 w-16 h-16 bg-accent-primary/5 rounded-full blur-xl group-hover:bg-accent-primary/10 transition-colors" />
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Table Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsAddOpen(false)} className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100]" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="fixed inset-0 m-auto h-fit max-w-md w-full luxury-card p-12 z-[101]">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-playfair italic">New Ensemble</h2>
                <button onClick={() => setIsAddOpen(false)} className="p-2 hover:bg-accent-primary/10 rounded-full text-accent-primary transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleAddTable} className="space-y-8">
                <div className="space-y-2 text-center">
                  <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">Table Assignment Number</label>
                  <input 
                    type="number" 
                    value={newTableNum} 
                    onChange={(e) => setNewTableNum(parseInt(e.target.value))}
                    className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-6 text-center text-4xl font-playfair focus:outline-none focus:border-accent-primary/40 transition-all"
                    placeholder="00"
                    required
                  />
                </div>

                <p className="text-xs font-cormorant text-foreground/40 italic text-center leading-relaxed px-4">
                  Upon commissioning, a unique digital signature (QR Code) will be generated for the guest experience at this table.
                </p>

                <button 
                  type="submit"
                  className="w-full bg-accent-primary text-black py-5 rounded-sm font-sans font-bold uppercase tracking-[0.3em] text-xs hover:shadow-[0_0_40px_rgba(212,160,23,0.3)] transition-all"
                >
                  Commission Table
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
