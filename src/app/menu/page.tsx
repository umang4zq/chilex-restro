'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, X, ArrowRight, Loader2, ChevronLeft } from 'lucide-react';
import { MenuCategory, MenuItem, supabase } from '@/lib/supabase';
import { useCart } from '@/components/CartProvider';
import { ThemeToggle } from '@/components/ThemeToggle';
import { MenuSkeleton } from '@/components/SkeletonLoader';
import { User } from '@supabase/supabase-js';
import Image from 'next/image';
import Script from 'next/script';

function MenuContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tableNumber = searchParams.get('table');
  
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<MenuItem[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const { cart, addToCart, updateQuantity, totalPrice, totalItems, clearCart } = useCart();

  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    }
    getUser();
  }, []);

  useEffect(() => {
    async function fetchData() {
      console.log('Menu: Initiating data fetch from /api/menu');
      try {
        const response = await fetch('/api/menu', { cache: 'no-store' });
        const data = await response.json();
        
        console.log('Menu: Data received:', {
          categoryCount: data.categories?.length,
          itemCount: data.items?.length
        });

        if (data.categories) {
          setCategories(data.categories);
          if (data.categories.length > 0) {
            console.log('Menu: Setting active category to:', data.categories[0].id);
            setActiveCategory(data.categories[0].id);
          }
        }
        if (data.items) {
          setItems(data.items);
        }
      } catch (error) {
        console.error('Menu: Fetch error:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    async function fetchRecommendations() {
      if (!activeCategory || items.length === 0) return;
      
      const firstItem = items.find(i => i.category_id === activeCategory);
      if (!firstItem) return;

      setLoadingRecs(true);
      try {
        const cat = categories.find(c => c.id === activeCategory);
        const response = await fetch('/api/recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            itemId: firstItem.id,
            itemName: firstItem.name,
            category: cat?.name || ''
          })
        });
        const data = await response.json();
        if (data.recommendations) {
          setRecommendations(data.recommendations);
        }
      } catch (error) {
        console.error('Failed to fetch recommendations:', error);
      } finally {
        setLoadingRecs(false);
      }
    }

    fetchRecommendations();
  }, [activeCategory, items, categories]);

  const filteredItems = activeCategory 
    ? items.filter(item => item.category_id === activeCategory)
    : items;

  console.log('Menu: Filter state:', {
    activeCategory,
    totalItems: items.length,
    filteredCount: filteredItems.length
  });

  const handlePlaceOrder = async () => {
    setIsPlacingOrder(true);
    
    // Simulate Razorpay Payment Handshake
    // In a real app, you would:
    // 1. Call your API to create a Razorpay Order ID
    // 2. Initialize Razorpay Checkout
    
    const loadRazorpay = () => {
      return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    };

    const res = await loadRazorpay();

    if (!res) {
      alert('Razorpay SDK failed to load. Are you online?');
      setIsPlacingOrder(false);
      return;
    }

    // Since we don't have real keys, we simulate the success callback after a short delay
    setTimeout(async () => {
      try {
        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            tableNumber: tableNumber ? parseInt(tableNumber) : null,
            cart,
            totalPrice
          }),
        });

        const data = await response.json();

        if (data.success) {
          clearCart();
          router.push(`/track/${data.orderId}`);
        } else {
          console.error('Order placement failed:', data.error);
          alert(`Failed to place order: ${data.error}. Please try again.`);
        }
      } catch (error) {
        console.error('Error placing order:', error);
        alert('An error occurred while placing your order.');
      } finally {
        setIsPlacingOrder(false);
      }
    }, 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground font-sans">
        <header className="fixed top-0 left-0 right-0 h-20 bg-background/90 backdrop-blur-xl border-b border-accent-primary/10 z-[100] flex items-center px-8">
          <div className="text-center flex-1">
            <h1 className="text-xl font-playfair tracking-[0.3em] uppercase">CHILEX</h1>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="h-[1px] w-4 bg-accent-primary/30" />
              <p className="text-[8px] text-accent-primary uppercase tracking-[0.3em] font-sans font-bold">
                Curation in progress
              </p>
              <span className="h-[1px] w-4 bg-accent-primary/30" />
            </div>
          </div>
        </header>
        <div className="pt-44 max-w-7xl mx-auto p-12">
          <MenuSkeleton />
        </div>
      </div>
    );
  }

  // addToCart wrapper to handle table assignment requirement
  const handleAddToCart = (item: MenuItem) => {
    if (!tableNumber) {
      router.push('/reservations');
      return;
    }
    addToCart(item);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-32 font-sans selection:bg-accent-primary selection:text-black">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      
      {/* Premium Header - Fixed at Top */}
      <header className="fixed top-0 left-0 right-0 h-20 bg-background/90 backdrop-blur-xl border-b border-accent-primary/10 z-[100] flex items-center px-8">
        <button onClick={() => router.push('/')} className="p-2 -ml-2 text-accent-primary/60 hover:text-accent-primary transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="text-center flex-1">
          <h1 className="text-xl font-playfair tracking-[0.3em] uppercase">CHILEX</h1>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className="h-[1px] w-4 bg-accent-primary/30" />
            <p className="text-[8px] text-accent-primary uppercase tracking-[0.3em] font-sans font-bold">
              {tableNumber ? `Atelier ${tableNumber}` : 'The Collection'}
            </p>
            <span className="h-[1px] w-4 bg-accent-primary/30" />
          </div>
        </div>
        <ThemeToggle />
      </header>

      {/* Welcome Banner for Authenticated Users */}
      <AnimatePresence>
        {user && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed top-20 left-0 right-0 z-[80] bg-accent-primary/5 border-b border-accent-primary/10 py-2 text-center"
          >
            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-accent-primary">
              Welcome back, <span className="text-foreground italic">{user.user_metadata?.full_name || user.email}</span>. Your table is ready.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacing for Fixed Header + Category Selector */}
      <div className={user ? "pt-52" : "pt-44"}>
        {/* Refined Category Selector - Fixed below main header */}
        <div className="fixed top-20 left-0 right-0 bg-background/90 backdrop-blur-xl z-[90] py-6 overflow-x-auto no-scrollbar border-b border-accent-primary/5">
          <div className="flex gap-10 px-8 min-w-max items-center justify-center">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`relative py-1 text-[10px] tracking-[0.2em] uppercase transition-all duration-500 font-sans font-bold ${
                  activeCategory === cat.id
                    ? 'text-accent-primary'
                    : 'text-foreground/30 hover:text-foreground/60'
                }`}
              >
                {cat.name}
                {activeCategory === cat.id && (
                  <motion.div
                    layoutId="activeCategory"
                    className="absolute -bottom-2 left-0 right-0 h-[1px] bg-accent-primary shadow-[0_0_10px_rgba(212,160,23,0.5)]"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Elegant Menu Grid with Generous Whitespace */}
      <div className="max-w-7xl mx-auto p-12 mt-4">
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
            {filteredItems.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.8 }}
                className="flex gap-6 group"
              >
                <div className="relative w-40 h-40 flex-shrink-0 overflow-hidden rounded-sm bg-secondary">
                  <Image 
                    src={item.image_url} 
                    alt={item.name}
                    fill
                    sizes="160px"
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 ring-1 ring-inset ring-accent-primary/10" />
                </div>
                
                <div className="flex flex-col justify-between py-1 flex-1">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="font-playfair text-xl leading-tight text-foreground/90 group-hover:text-accent-primary transition-colors">
                        {item.name}
                      </h3>
                      <span className="text-accent-primary font-sans font-bold text-base tracking-tighter">
                        ₹{Number(item.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <p className="text-[11px] text-foreground/40 font-sans uppercase tracking-widest leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>
                  
                  <div className="pt-4">
                    <button 
                      onClick={() => handleAddToCart(item)}
                      className="flex items-center gap-2 text-accent-primary text-[10px] uppercase tracking-[0.2em] font-bold hover:text-white transition-colors group/btn"
                    >
                      <div className="w-8 h-8 rounded-full border border-accent-primary/20 flex items-center justify-center group-hover/btn:bg-accent-primary group-hover/btn:text-black transition-all">
                        <Plus className="w-4 h-4" />
                      </div>
                      Add to Selection
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="h-[40vh] flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-12 h-[1px] bg-accent-primary/30" />
            <p className="font-cormorant text-xl text-foreground/40 italic">
              &quot;Our culinary team is currently perfecting this selection.&quot;
            </p>
            <div className="w-12 h-[1px] bg-accent-primary/30" />
          </div>
        )}

        {/* AI Recommendations Section */}
        <div className="mt-32 pb-40">
          <div className="flex flex-col items-center mb-12 space-y-4">
            <span className="text-accent-primary uppercase tracking-[0.4em] text-[10px] font-bold">Curated Pairings</span>
            <h2 className="text-4xl font-playfair italic">Guests Also Enjoyed</h2>
            <div className="w-12 h-[1px] bg-accent-primary/30" />
          </div>

          {loadingRecs ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="luxury-card p-6 h-64 animate-pulse space-y-4">
                  <div className="w-full h-32 bg-accent-primary/5 rounded-sm" />
                  <div className="h-4 w-3/4 bg-accent-primary/10 rounded" />
                  <div className="h-4 w-1/2 bg-accent-primary/10 rounded" />
                </div>
              ))}
            </div>
          ) : recommendations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {recommendations.map((item) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  key={item.id}
                  className="luxury-card p-6 group hover:border-accent-primary/40 transition-all duration-500"
                >
                  <div className="relative h-40 mb-6 rounded-sm overflow-hidden border border-accent-primary/5">
                    <Image src={item.image_url} alt={item.name} fill className="object-cover group-hover:scale-110 transition-transform duration-700" />
                  </div>
                  <div className="space-y-3">
                    <h4 className="font-playfair text-xl italic">{item.name}</h4>
                    <div className="flex justify-between items-center">
                      <span className="text-accent-primary font-sans font-bold text-sm">₹{item.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      <button 
                        onClick={() => handleAddToCart(item)}
                        className="text-[9px] uppercase tracking-widest font-bold border-b border-accent-primary/20 hover:border-accent-primary transition-all pb-1 text-foreground/60 hover:text-accent-primary"
                      >
                        Add to Order
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-center font-cormorant text-xl text-foreground/30 italic">
              Explore our selection to see tailored recommendations.
            </p>
          )}
        </div>
      </div>

      {/* Premium Sticky Cart Bar */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-8 left-8 right-8 z-40"
          >
            <button
              onClick={() => setIsCartOpen(true)}
              className="w-full bg-secondary border border-accent-primary/20 text-foreground p-5 rounded-2xl flex items-center justify-between shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md group overflow-hidden"
            >
              <div className="absolute inset-0 bg-accent-primary/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              <div className="relative flex items-center gap-4">
                <div className="w-10 h-10 bg-accent-primary text-black rounded-lg flex items-center justify-center font-bold text-sm">
                  {totalItems}
                </div>
                <div>
                  <span className="block text-[10px] text-accent-primary uppercase tracking-[0.2em] font-bold text-left">Your Order</span>
                  <span className="block text-sm font-sans font-bold">Review Selections</span>
                </div>
              </div>
              <div className="relative flex items-center gap-3">
                <span className="font-sans font-bold text-lg">₹{totalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                <div className="w-8 h-8 rounded-full bg-accent-primary/10 flex items-center justify-center group-hover:bg-accent-primary group-hover:text-black transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Drawer - Graceful & Premium */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-background rounded-t-[3rem] z-50 p-10 max-h-[90vh] flex flex-col border-t border-accent-primary/20 shadow-[0_-20px_60px_rgba(0,0,0,0.8)]"
            >
              <div className="w-12 h-1 bg-accent-primary/20 rounded-full mx-auto mb-8" />
              
              <div className="flex justify-between items-center mb-10">
                <div>
                  <h2 className="text-3xl font-playfair italic">The Selection</h2>
                  <p className="text-[10px] text-accent-primary uppercase tracking-[0.2em] mt-1 font-bold">Awaiting your confirmation</p>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="w-12 h-12 flex items-center justify-center bg-white/5 rounded-full hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5 text-accent-primary" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-8 mb-10 pr-2 no-scrollbar">
                {cart.map((item) => (
                  <motion.div layout key={item.id} className="flex gap-6 items-center">
                    <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 ring-1 ring-accent-primary/20">
                      <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-playfair text-xl mb-1">{item.name}</h4>
                      <p className="text-accent-primary font-sans text-sm font-bold tracking-tight">₹{item.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                      
                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center bg-accent-primary/5 rounded-full border border-accent-primary/10 p-1">
                          <button 
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-8 h-8 flex items-center justify-center text-accent-primary hover:bg-accent-primary/10 rounded-full transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-sans font-bold text-sm">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-8 h-8 flex items-center justify-center text-accent-primary hover:bg-accent-primary/10 rounded-full transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="border-t border-accent-primary/10 pt-8 space-y-6">
                <div className="flex justify-between items-end">
                  <div>
                    <span className="block text-[10px] text-accent-primary uppercase tracking-[0.3em] font-bold mb-1">Grand Total</span>
                    <span className="text-4xl font-sans font-bold tracking-tighter text-foreground">₹{totalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] text-foreground/40 uppercase tracking-[0.2em] font-bold">Inclusive of</span>
                    <span className="text-xs text-foreground/40 italic font-cormorant">Luxury Service Tax</span>
                  </div>
                </div>
                
                <button
                  disabled={isPlacingOrder}
                  onClick={handlePlaceOrder}
                  className="w-full bg-accent-primary text-black py-6 rounded-2xl font-sans font-bold uppercase tracking-[0.3em] flex items-center justify-center gap-4 disabled:opacity-50 transition-all hover:shadow-[0_0_30px_rgba(212,160,23,0.3)] shadow-xl"
                >
                  {isPlacingOrder ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    >
                      <Loader2 className="w-6 h-6" />
                    </motion.div>
                  ) : (
                    <>
                      Place Order
                      <ArrowRight className="w-6 h-6" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-accent-primary animate-spin" />
      </div>
    }>
      <MenuContent />
    </Suspense>
  );
}
