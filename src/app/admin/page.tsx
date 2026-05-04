'use client';

import { motion } from 'framer-motion';
import { Utensils, ShieldCheck, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function AdminLandingPage() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-secondary/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
        {/* Header Section - Full Width on Mobile */}
        <div className="md:col-span-2 text-center space-y-4 mb-8">
          <span className="text-accent-primary uppercase tracking-[0.4em] text-[10px] font-bold">Staff Portal</span>
          <h1 className="text-5xl md:text-6xl font-playfair italic">Management Suite</h1>
          <p className="font-cormorant text-xl text-foreground/60 italic max-w-lg mx-auto">
            &quot;Precision in every plate, excellence in every detail. Select your atelier to proceed.&quot;
          </p>
        </div>

        {/* Kitchen Atelier Option */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Link href="/kitchen" className="group block h-full">
            <div className="luxury-card p-12 h-full flex flex-col items-center text-center space-y-6 hover:border-accent-primary/30 transition-all duration-500">
              <div className="w-20 h-20 bg-accent-primary/10 rounded-full flex items-center justify-center text-accent-primary group-hover:scale-110 transition-transform duration-500">
                <Utensils size={40} />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-playfair tracking-tight">Kitchen Atelier</h2>
                <p className="text-xs uppercase tracking-widest text-foreground/40 font-bold">Culinary Operations</p>
              </div>
              <p className="font-cormorant text-lg text-foreground/60 italic leading-relaxed">
                Live order orchestration and real-time status management for the culinary team.
              </p>
              <div className="pt-4 flex items-center gap-2 text-accent-primary text-[10px] uppercase tracking-[0.3em] font-bold">
                Enter Atelier <ChevronRight size={12} />
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Executive Admin Option */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Link href="/admin/dashboard" className="group block h-full">
            <div className="luxury-card p-12 h-full flex flex-col items-center text-center space-y-6 hover:border-accent-primary/30 transition-all duration-500">
              <div className="w-20 h-20 bg-accent-secondary/10 rounded-full flex items-center justify-center text-accent-secondary group-hover:scale-110 transition-transform duration-500">
                <ShieldCheck size={40} />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-playfair tracking-tight">Executive Admin</h2>
                <p className="text-xs uppercase tracking-widest text-foreground/40 font-bold">Business Intelligence</p>
              </div>
              <p className="font-cormorant text-lg text-foreground/60 italic leading-relaxed">
                Comprehensive analytics, menu architecture, and table orchestration controls.
              </p>
              <div className="pt-4 flex items-center gap-2 text-accent-secondary text-[10px] uppercase tracking-[0.3em] font-bold">
                Access Suite <ChevronRight size={12} />
              </div>
            </div>
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
