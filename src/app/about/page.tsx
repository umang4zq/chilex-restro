'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

export default function AboutPage() {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8 } },
  };

  return (
    <main className="min-h-screen pt-32 pb-24 px-8 max-w-7xl mx-auto space-y-32">
      {/* Hero Section */}
      <motion.section 
        variants={container}
        initial="hidden"
        animate="show"
        className="text-center space-y-8"
      >
        <motion.div variants={item} className="space-y-4">
          <span className="text-accent-primary uppercase tracking-[0.4em] text-xs font-bold">Our Heritage</span>
          <h1 className="text-6xl md:text-8xl font-playfair italic">The Chilex Story</h1>
        </motion.div>
        <motion.p variants={item} className="max-w-3xl mx-auto font-cormorant text-2xl text-foreground/70 italic leading-relaxed">
          &quot;A legacy of taste, crafted in the heart of the city, where every dish is a masterpiece of precision and every moment is an occasion.&quot;
        </motion.p>
      </motion.section>

      {/* History Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="space-y-8"
        >
          <h2 className="text-4xl font-playfair">A Vision of Elegance</h2>
          <div className="space-y-6 font-sans text-foreground/70 leading-relaxed">
            <p>
              Founded in 2012 by visionary restaurateur Marcus Vane, Chilex began as a small boutique dining room with a single goal: to redefine the parameters of the culinary experience. Marcus believed that a meal should not just be sustenance, but a symphony of sensory delights.
            </p>
            <p>
              Over the last decade, Chilex has evolved into an internationally recognized destination for gourmands. Our commitment to sourcing only the finest ingredients—from hand-foraged truffles in the Piedmont region to sustainable seafood from the Atlantic—remains at our core.
            </p>
          </div>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="relative aspect-square rounded-sm overflow-hidden"
        >
          <Image 
            src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=800" 
            alt="Restaurant Interior" 
            fill 
            className="object-cover"
          />
          <div className="absolute inset-0 ring-1 ring-inset ring-accent-primary/20" />
        </motion.div>
      </section>

      {/* Chef Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <motion.div 
          initial={{ opacity: 0, order: 2 }}
          whileInView={{ opacity: 1, order: 2 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="md:order-2 space-y-8"
        >
          <h2 className="text-4xl font-playfair">The Architect of Flavor</h2>
          <div className="space-y-6 font-sans text-foreground/70 leading-relaxed">
            <p>
              Executive Chef Elena Rossi brings over twenty years of experience from Michelin-starred kitchens across Europe. Her philosophy is simple: honor the ingredient.
            </p>
            <p>
              &quot;My kitchen is a laboratory of tradition and innovation,&quot; says Rossi. &quot;We use modern techniques to amplify ancient flavors, creating a bridge between what was and what could be.&quot;
            </p>
            <div className="pt-4">
              <span className="font-playfair italic text-2xl text-accent-primary">— Chef Elena Rossi</span>
            </div>
          </div>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="md:order-1 relative aspect-[3/4] rounded-sm overflow-hidden"
        >
          <Image 
            src="https://images.unsplash.com/photo-1583394293235-4815c15160aa?auto=format&fit=crop&q=80&w=800" 
            alt="Executive Chef" 
            fill 
            className="object-cover"
          />
          <div className="absolute inset-0 ring-1 ring-inset ring-accent-primary/20" />
        </motion.div>
      </section>

      {/* Values Section */}
      <section className="space-y-16 text-center">
        <div className="space-y-4">
          <span className="text-accent-primary uppercase tracking-[0.4em] text-xs font-bold">Our Pillars</span>
          <h2 className="text-5xl font-playfair">Uncompromising Values</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { title: 'Excellence', desc: 'We strive for perfection in every detail, from the fold of a napkin to the temperature of a sauce.' },
            { title: 'Sustainability', desc: 'We work exclusively with farmers and fishers who respect the delicate balance of our ecosystem.' },
            { title: 'Innovation', desc: 'While we honor tradition, we are never afraid to challenge it in pursuit of new culinary frontiers.' },
          ].map((value, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="luxury-card p-12 space-y-6"
            >
              <h3 className="text-3xl font-playfair italic">{value.title}</h3>
              <p className="font-cormorant text-xl text-foreground/60 leading-relaxed">{value.desc}</p>
              <div className="w-12 h-[1px] bg-accent-primary/40 mx-auto" />
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  );
}
