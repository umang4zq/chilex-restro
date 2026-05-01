'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, 
  Filter, 
  Search, 
  ChevronDown, 
  Loader2,
  Calendar,
  FileText
} from 'lucide-react';
import { supabase, OrderStatus } from '@/lib/supabase';

type ExtendedOrder = {
  id: string;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
  tables: { table_number: number } | { table_number: number }[] | null;
};

export default function OrderArchives() {
  const [orders, setOrders] = useState<ExtendedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  async function fetchOrders() {
    setLoading(true);
    let query = supabase
      .from('orders')
      .select(`
        id,
        status,
        total_amount,
        created_at,
        tables (table_number)
      `)
      .order('created_at', { ascending: false });

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const { data } = await query;
    if (data) setOrders(data as ExtendedOrder[]);
    setLoading(false);
  }

  const exportToCSV = () => {
    const headers = ['Order ID', 'Table', 'Status', 'Amount', 'Date'];
    const rows = orders.map(o => {
      const tableNum = Array.isArray(o.tables) ? o.tables[0]?.table_number : o.tables?.table_number;
      return [
        o.id,
        tableNum || 'N/A',
        o.status,
        o.total_amount,
        new Date(o.created_at).toLocaleString()
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `chilex_orders_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  const filteredOrders = orders.filter(o => {
    const tableNum = Array.isArray(o.tables) ? o.tables[0]?.table_number : o.tables?.table_number;
    return (
      o.id.toLowerCase().includes(search.toLowerCase()) || 
      tableNum?.toString().includes(search)
    );
  });

  return (
    <div className="space-y-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-2">
          <span className="text-[10px] text-accent-primary uppercase tracking-[0.4em] font-bold">Historical Data</span>
          <h1 className="text-5xl font-playfair tracking-tight">Order Archives</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 bg-secondary/50 border border-accent-primary/10 px-6 py-3 rounded-sm text-[10px] uppercase tracking-widest font-bold hover:bg-accent-primary/5 transition-colors"
          >
            <Download size={14} className="text-accent-primary" />
            Export Collection (CSV)
          </button>
        </div>
      </header>

      {/* Filters Bar */}
      <div className="luxury-card p-6 flex flex-wrap items-center gap-8">
        <div className="flex items-center gap-4 flex-1 min-w-[300px]">
          <Search className="text-accent-primary/40 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search by ID or Table..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none focus:outline-none text-sm font-sans italic w-full"
          />
        </div>
        
        <div className="h-8 w-[1px] bg-accent-primary/10 hidden md:block" />

        <div className="flex items-center gap-4">
          <Filter className="text-accent-primary/40 w-4 h-4" />
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent text-[10px] uppercase tracking-widest font-bold focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="cooking">Cooking</option>
            <option value="ready">Ready</option>
            <option value="served">Served</option>
            <option value="paid">Paid</option>
          </select>
          <ChevronDown className="text-accent-primary/40 w-3 h-3" />
        </div>
      </div>

      {/* Orders Table */}
      <div className="luxury-card overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-accent-primary/10 bg-accent-primary/[0.02]">
              <th className="px-8 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-accent-primary">Reference</th>
              <th className="px-8 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-accent-primary">Table</th>
              <th className="px-8 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-accent-primary">Status</th>
              <th className="px-8 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-accent-primary">Amount</th>
              <th className="px-8 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-accent-primary text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-accent-primary/5">
            <AnimatePresence mode="popLayout">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center">
                    <Loader2 className="w-8 h-8 text-accent-primary animate-spin mx-auto" />
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center font-cormorant italic text-lg text-foreground/40">
                    No records found in the current selection.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <motion.tr 
                    key={order.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-accent-primary/[0.01] transition-colors"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <FileText size={14} className="text-accent-primary/30" />
                        <span className="font-sans text-xs font-bold tracking-tight">#{order.id.slice(0, 8)}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 font-playfair italic">
                      Table {Array.isArray(order.tables) ? order.tables[0]?.table_number : order.tables?.table_number}
                    </td>
                    <td className="px-8 py-6">
                      <span className={`text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded-full border ${
                        order.status === 'paid' ? 'border-accent-primary text-accent-primary bg-accent-primary/5' : 'border-foreground/10 text-foreground/40'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 font-sans font-bold text-sm tracking-tight text-accent-primary">
                      ${Number(order.total_amount).toFixed(2)}
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2 text-xs font-sans text-foreground/60">
                          <Calendar size={12} className="text-accent-primary/40" />
                          {new Date(order.created_at).toLocaleDateString()}
                        </div>
                        <span className="text-[10px] font-sans text-foreground/30">{new Date(order.created_at).toLocaleTimeString()}</span>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}
