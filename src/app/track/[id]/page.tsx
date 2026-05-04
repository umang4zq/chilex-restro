'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Clock, ChefHat, Utensils, Loader2, ArrowLeft, LucideIcon, Plus, FileText, Download, Printer } from 'lucide-react';
import { supabase, OrderStatus } from '@/lib/supabase';
import Link from 'next/link';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

type ExtendedOrder = {
  id: string;
  table_id: string;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
  tables: { table_number: number } | null;
  order_items: {
    id: string;
    quantity: number;
    price: number;
    special_instructions: string | null;
    menu_items: { name: string } | null;
  }[];
};

const STATUS_STEPS: { status: OrderStatus; label: string; icon: LucideIcon; description: string }[] = [
  { 
    status: 'pending', 
    label: 'Received', 
    icon: Clock, 
    description: 'Your order has been received and is being reviewed by our chef.' 
  },
  { 
    status: 'cooking', 
    label: 'Preparing', 
    icon: ChefHat, 
    description: 'Our culinary team is meticulously preparing your selection.' 
  },
  { 
    status: 'ready', 
    label: 'Ready', 
    icon: CheckCircle2, 
    description: 'Your dish is plated to perfection and ready for service.' 
  },
  { 
    status: 'served', 
    label: 'Served', 
    icon: Utensils, 
    description: 'Bon appétit! We hope you enjoy your Chilex experience.' 
  },
];

export default function TrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<ExtendedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const fetchOrder = useCallback(async () => {
    try {
      const response = await fetch(`/api/orders/${id}`);
      const data = await response.json();
      if (data && !data.error) {
        setOrder(data);
      }
    } catch (err) {
      console.error('Fetch Order Error:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();

    const channel = supabase
      .channel(`order-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` },
        () => fetchOrder()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, fetchOrder]);

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;
    setIsDownloading(true);
    
    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        backgroundColor: '#FAF7F2',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`chilex-invoice-${id.toString().slice(0, 8)}.pdf`);
    } catch (error) {
      console.error('PDF Generation Error:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-accent-primary animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 text-center">
        <h1 className="text-2xl font-playfair mb-4 text-accent-primary">Order Not Found</h1>
        <Link href="/" className="text-foreground/60 flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Return Home
        </Link>
      </div>
    );
  }

  const currentStepIndex = STATUS_STEPS.findIndex(s => s.status === order.status);
  const isServed = order.status === 'served' || order.status === 'paid';
  
  const subtotal = order.order_items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const gst = subtotal * 0.05;
  const total = subtotal + gst;

  return (
    <div className="min-h-screen bg-background text-foreground p-6 font-sans pb-32">
      <header className="mb-12 pt-8 text-center">
        <Link href="/" className="inline-block mb-6 text-accent-primary uppercase tracking-[0.3em] text-[10px] border border-accent-primary/20 px-4 py-1 rounded-full">
          Chilex Luxury Dining
        </Link>
        <h1 className="text-4xl font-playfair mb-2 italic">Your Order</h1>
        <p className="text-foreground/50 font-cormorant text-lg italic">Ref #{id.toString().slice(0, 8)}</p>
      </header>

      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Progress Tracker */}
        <div className="space-y-12 relative">
          <div className="absolute left-[27px] top-4 bottom-4 w-[2px] bg-accent-primary/10" />
          <div 
            className="absolute left-[27px] top-4 w-[2px] bg-accent-primary transition-all duration-1000 ease-in-out" 
            style={{ height: `${Math.max(0, (currentStepIndex / (STATUS_STEPS.length - 1)) * 100)}%` }}
          />

          {STATUS_STEPS.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;

            return (
              <motion.div 
                key={step.status}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex gap-8 relative z-10 transition-colors duration-500 ${isCompleted ? 'text-foreground' : 'text-foreground/20'}`}
              >
                <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all duration-500 ${
                  isCurrent 
                    ? 'bg-accent-primary border-accent-primary shadow-[0_0_20px_rgba(212,160,23,0.3)]' 
                    : isCompleted 
                      ? 'bg-accent-primary/20 border-accent-primary text-accent-primary' 
                      : 'bg-black/40 border-accent-primary/10'
                }`}>
                  <Icon className={`w-6 h-6 ${isCurrent ? 'text-black' : ''}`} />
                </div>
                <div className="flex-1 pt-2">
                  <h3 className={`text-xl font-playfair leading-tight ${isCurrent ? 'text-accent-primary' : ''}`}>
                    {step.label}
                    {isCurrent && <span className="ml-3 text-[10px] uppercase tracking-widest bg-accent-primary/10 text-accent-primary px-2 py-1 rounded animate-pulse">Live</span>}
                  </h3>
                  {isCurrent && (
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-sm font-cormorant text-foreground/60 italic mt-2 leading-relaxed"
                    >
                      {step.description}
                    </motion.p>
                  )}
                </div>
              </motion.div>
            );
          })}

          <div className="pt-8">
            <Link 
              href={`/menu?table=${order.tables?.table_number}`}
              className="flex items-center justify-center gap-3 w-full bg-secondary border border-accent-primary/20 py-4 rounded-sm text-[10px] uppercase tracking-[0.2em] font-bold hover:bg-accent-primary/5 transition-all text-accent-primary"
            >
              <Plus size={14} /> Add More Items
            </Link>
          </div>
        </div>

        {/* Order Details / Receipt */}
        <div className="space-y-8">
          <AnimatePresence mode="wait">
            {isServed ? (
              <motion.div
                key="receipt"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-playfair italic">Final Invoice</h2>
                  <div className="flex gap-3">
                    <button 
                      onClick={handleDownloadPDF}
                      disabled={isDownloading}
                      className="p-3 bg-accent-primary/10 text-accent-primary rounded-full hover:bg-accent-primary/20 transition-all disabled:opacity-50"
                      title="Download PDF"
                    >
                      {isDownloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                    </button>
                    <button 
                      onClick={() => window.print()}
                      className="p-3 bg-accent-primary/10 text-accent-primary rounded-full hover:bg-accent-primary/20 transition-all"
                      title="Print"
                    >
                      <Printer size={16} />
                    </button>
                  </div>
                </div>

                <div 
                  ref={invoiceRef}
                  className="bg-white text-black p-10 rounded-sm shadow-2xl space-y-8 font-sans border-t-4 border-accent-primary print:shadow-none"
                >
                  <div className="text-center space-y-2 pb-8 border-b border-black/10">
                    <h2 className="text-3xl font-playfair tracking-[0.2em]">CHILEX</h2>
                    <p className="text-[10px] uppercase tracking-widest font-bold opacity-60">Atelier of Culinary Excellence</p>
                    <div className="pt-4 flex justify-between items-end">
                      <div className="text-left">
                        <p className="text-[9px] uppercase font-bold opacity-40">Invoice for</p>
                        <p className="text-lg font-playfair italic">Table {order.tables?.table_number}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] uppercase font-bold opacity-40">Date & Time</p>
                        <p className="text-xs font-bold">{new Date(order.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <table className="w-full">
                      <thead>
                        <tr className="text-[10px] uppercase font-bold opacity-40 border-b border-black/5">
                          <th className="text-left py-2">Item</th>
                          <th className="text-center py-2">Qty</th>
                          <th className="text-right py-2">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/5">
                        {order.order_items.map((item) => (
                          <tr key={item.id} className="text-sm">
                            <td className="py-4">
                              <span className="font-bold">{item.menu_items?.name}</span>
                              {item.special_instructions && <p className="text-[10px] opacity-60 italic mt-1">*{item.special_instructions}</p>}
                            </td>
                            <td className="py-4 text-center font-bold">x{item.quantity}</td>
                            <td className="py-4 text-right font-bold">₹{(item.quantity * item.price).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-8 border-t border-black/10 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="opacity-60">Subtotal</span>
                      <span className="font-bold">₹{subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="opacity-60">Luxury Tax (GST 5%)</span>
                      <span className="font-bold">₹{gst.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xl font-playfair pt-4 border-t border-black/5">
                      <span>Total Amount</span>
                      <span className="text-accent-primary">₹{total.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="text-center pt-10 opacity-40 text-[9px] uppercase tracking-[0.3em] font-bold">
                    Thank you for dining at Chilex
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="summary"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="luxury-card p-8 space-y-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <FileText className="text-accent-primary" />
                  <h2 className="text-2xl font-playfair italic">Current Selections</h2>
                </div>
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
                  {order.order_items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center py-3 border-b border-accent-primary/10">
                      <div>
                        <p className="font-playfair text-lg leading-tight">{item.menu_items?.name}</p>
                        <p className="text-xs text-foreground/40 font-sans font-bold uppercase tracking-widest mt-1">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-accent-primary font-sans font-bold">₹{(item.quantity * item.price).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-6 border-t border-accent-primary/20">
                  <div className="flex justify-between items-end">
                    <span className="text-[10px] text-accent-primary uppercase tracking-[0.3em] font-bold">Estimated Total</span>
                    <span className="text-3xl font-sans font-bold text-foreground">₹{order.total_amount.toLocaleString()}</span>
                  </div>
                  <p className="text-[10px] text-foreground/30 uppercase tracking-[0.2em] mt-2 font-bold italic">Excl. taxes & service fees</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
