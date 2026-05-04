'use client';

import { motion } from 'framer-motion';
import { Wine, Info, Star } from 'lucide-react';

const WINE_CATEGORIES = [
  {
    name: 'The Grand Crus',
    description: 'Iconic reds from the most prestigious estates in Bordeaux and Burgundy.',
    items: [
      { name: 'Château Margaux 2015', region: 'Margaux, France', price: 1850, notes: 'Silky, aromatic, unparalleled elegance.' },
      { name: 'Domaine de la Romanée-Conti 2017', region: 'Vosne-Romanée, France', price: 4200, notes: 'Profound complexity, pure velvet.' },
      { name: 'Sassicaia 2018', region: 'Bolgheri, Italy', price: 550, notes: 'Majestic structure, blackcurrant, cedar.' },
    ]
  },
  {
    name: 'Artisanal Bubbles',
    description: 'Rare grower champagnes and prestige cuvées for the most festive occasions.',
    items: [
      { name: 'Krug Grande Cuvée 171ème Édition', region: 'Reims, France', price: 380, notes: 'Brioche, toasted hazelnuts, citrus zest.' },
      { name: 'Dom Pérignon P2 2004', region: 'Épernay, France', price: 890, notes: 'Precision, energy, saline finish.' },
      { name: 'Jacques Selosse Substance NV', region: 'Avize, France', price: 1200, notes: 'Oxidative depth, intense minerality.' },
    ]
  },
  {
    name: 'Ethereal Whites',
    description: 'Crisp, complex, and age-worthy whites from the worlds finest terroirs.',
    items: [
      { name: 'Coche-Dury Meursault 2019', region: 'Meursault, France', price: 950, notes: 'Electric tension, flint, toasted match.' },
      { name: 'Gaja Gaia & Rey 2021', region: 'Langhe, Italy', price: 320, notes: 'Honeyed texture, golden apple, acacia.' },
      { name: 'Egon Müller Scharzhofberger Kabinett 2022', region: 'Mosel, Germany', price: 280, notes: 'Laser-sharp acidity, slate, white peach.' },
    ]
  }
];

export default function WinePage() {
  return (
    <main className="min-h-screen pt-32 pb-24 px-8 max-w-7xl mx-auto space-y-32">
      {/* Header */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-8"
      >
        <div className="space-y-4">
          <span className="text-accent-primary uppercase tracking-[0.4em] text-xs font-bold">The Cellar</span>
          <h1 className="text-6xl md:text-8xl font-playfair italic">Liquid Gold</h1>
        </div>
        <p className="max-w-3xl mx-auto font-cormorant text-2xl text-foreground/70 italic leading-relaxed">
          &quot;Our sommelier-curated collection features over 400 labels, focusing on small-batch producers and iconic vintages that tell a story of their land.&quot;
        </p>
      </motion.section>

      {/* Categories */}
      <div className="space-y-32">
        {WINE_CATEGORIES.map((cat) => (
          <motion.section 
            key={cat.name}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="space-y-16"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-accent-primary/10 pb-8">
              <div className="space-y-4">
                <h2 className="text-4xl font-playfair italic">{cat.name}</h2>
                <p className="font-cormorant text-xl text-foreground/60 italic">{cat.description}</p>
              </div>
              <div className="hidden md:flex items-center gap-4 text-accent-primary/40 uppercase tracking-widest text-[10px] font-bold">
                <Wine size={16} /> Curated Selection
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {cat.items.map((wine) => (
                <div key={wine.name} className="luxury-card p-8 group space-y-6 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="text-xl font-playfair group-hover:text-accent-primary transition-colors">{wine.name}</h3>
                      <div className="text-accent-primary">
                        <Star size={14} fill="currentColor" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">{wine.region}</p>
                      <p className="font-cormorant text-lg italic text-foreground/70">&quot;{wine.notes}&quot;</p>
                    </div>
                  </div>
                  
                  <div className="pt-6 border-t border-accent-primary/5 flex items-center justify-between">
                    <span className="text-accent-primary font-sans font-bold text-lg">₹{wine.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    <button className="p-2 text-foreground/30 hover:text-accent-primary transition-colors">
                      <Info size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        ))}
      </div>

      {/* Sommelier Note */}
      <motion.section 
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="luxury-card p-16 text-center space-y-8 relative overflow-hidden"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-12 bg-accent-primary/40" />
        <div className="space-y-4 relative z-10">
          <h2 className="text-4xl font-playfair italic">Sommelier Consultation</h2>
          <p className="max-w-2xl mx-auto font-cormorant text-xl text-foreground/60 italic">
            &quot;Wine is the soul of the meal. Our Lead Sommelier, Julian Vance, is available for private consultations to curate the perfect pairings for your evening or to help build your personal cellar.&quot;
          </p>
        </div>
        <button className="btn-primary relative z-10">Request Consultation</button>
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-accent-primary/5 rounded-full blur-3xl" />
      </motion.section>
    </main>
  );
}
