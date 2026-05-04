'use client';

import { motion, Variants } from 'framer-motion';
import { Play, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8 } },
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-background text-foreground">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="max-w-4xl space-y-8"
      >
        <motion.div variants={item} className="space-y-2">
          <span className="text-accent-primary uppercase tracking-[0.3em] text-sm font-sans">Experience Excellence</span>
          <h1 className="text-6xl md:text-8xl font-playfair text-foreground">
            CHILEX
          </h1>
        </motion.div>

        <motion.p variants={item} className="text-xl md:text-2xl font-cormorant text-foreground/80 max-w-2xl mx-auto italic">
          &quot;Where every flavor tells a story of elegance and precision, crafted for the most discerning palates.&quot;
        </motion.p>

        <motion.div variants={item} className="flex flex-col sm:flex-row gap-6 justify-center items-center pt-8">
          <Link href="/reservations">
            <button className="btn-primary flex items-center gap-2 group">
              Reserve a Table
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </Link>
          <Link href="/about">
            <button className="px-6 py-2 border border-accent-primary/30 text-accent-primary hover:bg-accent-primary/5 transition-colors font-sans uppercase tracking-widest text-sm flex items-center gap-2">
              <Play className="w-4 h-4 fill-accent-primary" />
              Watch our Story
            </button>
          </Link>
        </motion.div>

        <motion.div variants={item} className="pt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: 'Fine Dining', desc: 'Curated tasting menus', href: '/menu' },
            { title: 'Private Events', desc: 'Exquisite boutique gatherings', href: '/events' },
            { title: 'Wine Cellar', desc: 'Rare vintages from around the world', href: '/wine' },
          ].map((feature, i) => (
            <Link key={i} href={feature.href}>
              <div className="luxury-card p-8 text-left space-y-4 h-full cursor-pointer hover:border-accent-primary/60 transition-colors">
                <h3 className="text-2xl font-playfair">{feature.title}</h3>
                <p className="font-cormorant text-lg text-foreground/70">{feature.desc}</p>
                <div className="w-12 h-[1px] bg-accent-primary/40" />
              </div>
            </Link>
          ))}
        </motion.div>
      </motion.div>
    </main>
  );
}
