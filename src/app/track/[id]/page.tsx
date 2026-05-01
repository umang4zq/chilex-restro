'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, ChefHat, Utensils, Loader2, ArrowLeft, LucideIcon } from 'lucide-react';
import { supabase, Order, OrderStatus } from '@/lib/supabase';
import Link from 'next/link';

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
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrder() {
      const { data } = await supabase.from('orders').select('*').eq('id', id).single();
      if (data) setOrder(data);
      setLoading(false);
    }

    fetchOrder();

    // Subscribe to realtime updates
    const channel = supabase
      .channel(`order-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` },
        (payload) => {
          setOrder(payload.new as Order);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0D0D0D]">
        <Loader2 className="w-8 h-8 text-accent-primary animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0D0D0D] p-6 text-center">
        <h1 className="text-2xl font-playfair mb-4 text-accent-primary">Order Not Found</h1>
        <Link href="/" className="text-foreground/60 flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Return Home
        </Link>
      </div>
    );
  }

  const currentStepIndex = STATUS_STEPS.findIndex(s => s.status === order.status);

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-foreground p-6 font-sans">
      <header className="mb-12 pt-8 text-center">
        <Link href="/" className="inline-block mb-6 text-accent-primary uppercase tracking-[0.3em] text-[10px] border border-accent-primary/20 px-4 py-1 rounded-full">
          Chilex Luxury Dining
        </Link>
        <h1 className="text-4xl font-playfair mb-2 italic">Live Tracking</h1>
        <p className="text-foreground/50 font-cormorant text-lg italic">Order #{id.toString().slice(0, 8)}</p>
      </header>

      <div className="max-w-md mx-auto space-y-12 relative">
        {/* Progress Line */}
        <div className="absolute left-[27px] top-4 bottom-4 w-[2px] bg-accent-primary/10" />
        <div 
          className="absolute left-[27px] top-4 w-[2px] bg-accent-primary transition-all duration-1000 ease-in-out" 
          style={{ height: `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%` }}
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
      </div>

      <footer className="mt-24 text-center border-t border-accent-primary/10 pt-12">
        <div className="luxury-card p-6 inline-block">
          <p className="font-cormorant text-lg mb-1">Total Amount Paid</p>
          <p className="text-2xl font-sans font-bold text-accent-primary">${Number(order.total_amount).toFixed(2)}</p>
        </div>
        <p className="mt-8 text-xs text-foreground/30 uppercase tracking-[0.2em]">Thank you for choosing Chilex</p>
      </footer>
    </div>
  );
}
