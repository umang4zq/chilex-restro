'use client';

import { motion } from 'framer-motion';
import { Sparkles, Users, Calendar, Loader2, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';

export default function EventsPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 2000);
  };

  if (isSubmitted) {
    return (
      <main className="min-h-screen flex items-center justify-center p-8 bg-background">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="luxury-card p-16 text-center space-y-8 max-w-2xl"
        >
          <div className="w-20 h-20 bg-accent-primary/10 rounded-full flex items-center justify-center mx-auto text-accent-primary">
            <CheckCircle2 size={40} />
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl font-playfair italic">Inquiry Received</h1>
            <p className="font-cormorant text-xl text-foreground/60 italic">
              &quot;Thank you for considering Chilex for your upcoming event. Our events concierge will review your request and contact you within 24 hours to begin the orchestration.&quot;
            </p>
          </div>
          <button 
            onClick={() => setIsSubmitted(false)}
            className="text-accent-primary uppercase tracking-widest text-xs font-bold border-b border-accent-primary/30 pb-1 hover:border-accent-primary transition-all"
          >
            Submit Another Inquiry
          </button>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-32 pb-24 px-8 max-w-7xl mx-auto space-y-32">
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-8"
      >
        <div className="space-y-4">
          <span className="text-accent-primary uppercase tracking-[0.4em] text-xs font-bold">Exquisite Gatherings</span>
          <h1 className="text-6xl md:text-8xl font-playfair italic">Private Events</h1>
        </div>
        <p className="max-w-3xl mx-auto font-cormorant text-2xl text-foreground/70 italic leading-relaxed">
          &quot;From intimate boutique celebrations to grand corporate galas, we transform your special moments into eternal memories through bespoke culinary orchestration.&quot;
        </p>
      </motion.section>

      {/* Event Types */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {[
          {
            title: 'Bespoke Celebrations',
            desc: 'Tailored for birthdays, anniversaries, and intimate milestones. A dedicated team will curate every detail of your evening.',
            img: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&q=80&w=800',
            icon: Sparkles
          },
          {
            title: 'Corporate Ensembles',
            desc: 'Sophisticated settings for executive dinners, product launches, and high-stakes networking events.',
            img: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=800',
            icon: Users
          }
        ].map((type, i) => (
          <motion.div 
            key={type.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.2 }}
            className="luxury-card group overflow-hidden"
          >
            <div className="relative h-64 overflow-hidden">
              <Image src={type.img} alt={type.title} fill className="object-cover transition-transform duration-1000 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/20" />
            </div>
            <div className="p-12 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent-primary/10 rounded-full flex items-center justify-center text-accent-primary">
                  <type.icon size={20} />
                </div>
                <h3 className="text-3xl font-playfair italic">{type.title}</h3>
              </div>
              <p className="font-cormorant text-xl text-foreground/60 italic leading-relaxed">{type.desc}</p>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Inquiry Form */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
        <div className="space-y-12">
          <div className="space-y-4">
            <span className="text-accent-primary uppercase tracking-[0.4em] text-xs font-bold">The Orchestration</span>
            <h2 className="text-5xl font-playfair">Begin the Curation</h2>
            <p className="font-cormorant text-xl text-foreground/60 italic leading-relaxed">
              Please share the vision for your event. Our concierge team will reach out to discuss how we can bring it to life with the signature Chilex touch.
            </p>
          </div>

          <div className="space-y-8">
            <div className="flex items-center gap-6">
              <div className="w-10 h-10 border border-accent-primary/20 rounded-full flex items-center justify-center text-accent-primary">
                <span className="text-xs font-bold">01</span>
              </div>
              <div>
                <h4 className="font-playfair text-xl">Initial Vision</h4>
                <p className="text-xs text-foreground/40 uppercase tracking-widest font-bold">Tell us your goals</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="w-10 h-10 border border-accent-primary/20 rounded-full flex items-center justify-center text-accent-primary">
                <span className="text-xs font-bold">02</span>
              </div>
              <div>
                <h4 className="font-playfair text-xl">Menu Curation</h4>
                <p className="text-xs text-foreground/40 uppercase tracking-widest font-bold">Bespoke culinary path</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="w-10 h-10 border border-accent-primary/20 rounded-full flex items-center justify-center text-accent-primary">
                <span className="text-xs font-bold">03</span>
              </div>
              <div>
                <h4 className="font-playfair text-xl">The Unveiling</h4>
                <p className="text-xs text-foreground/40 uppercase tracking-widest font-bold">An eternal memory</p>
              </div>
            </div>
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="luxury-card p-12"
        >
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Event Type</label>
                <select className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 px-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans">
                  <option>Bespoke Celebration</option>
                  <option>Corporate Ensemble</option>
                  <option>Wedding Banquet</option>
                  <option>Private Masterclass</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Date of Interest</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
                  <input type="date" className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans" required />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Guest Count</label>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
                <input type="number" placeholder="Estimated attendance" className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans italic" required />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Your Vision</label>
              <textarea placeholder="Describe the ambiance and requirements..." className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 px-6 text-sm focus:outline-none focus:border-accent-primary/40 font-cormorant italic h-32 resize-none" required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Full Name</label>
                <input type="text" className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 px-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans" required />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Email Address</label>
                <input type="email" className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 px-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans" required />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-accent-primary text-black py-6 rounded-sm font-sans font-bold uppercase tracking-[0.3em] text-xs hover:shadow-[0_0_40px_rgba(212,160,23,0.3)] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <><Sparkles size={18} /> Send Inquiry</>}
            </button>
          </form>
        </motion.div>
      </section>
    </main>
  );
}
