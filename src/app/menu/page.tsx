'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, X, ArrowRight, Loader2, ChevronLeft } from 'lucide-react';
import { supabase, MenuCategory, MenuItem } from '@/lib/supabase';
import { useCart } from '@/components/CartProvider';
import Image from 'next/image';
import Script from 'next/script';

function MenuContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tableNumber = searchParams.get('table');
  
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const { cart, addToCart, updateQuantity, totalPrice, totalItems, clearCart } = useCart();

  useEffect(() => {
    async function fetchData() {
      const { data: cats } = await supabase.from('menu_categories').select('*').order('sort_order');
      const { data: menuItems } = await supabase.from('menu_items').select('*').eq('is_available', true);
      
      if (cats) {
        setCategories(cats);
        if (cats.length > 0) setActiveCategory(cats[0].id);
      }
      if (menuItems) setItems(menuItems);
      setLoading(false);
    }
    fetchData();
  }, []);

  const filteredItems = activeCategory 
    ? items.filter(item => item.category_id === activeCategory)
    : items;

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
      const { data: tableData } = await supabase.from('tables').select('id').eq('table_number', tableNumber).single();
      
      if (tableData) {
        const { data: order } = await supabase.from('orders').insert({
          table_id: tableData.id,
          total_amount: totalPrice,
          status: 'pending'
        }).select().single();

        if (order) {
          const orderItemsData = cart.map(item => ({
            order_id: order.id,
            menu_item_id: item.id,
            quantity: item.quantity,
            price: item.price
          }));
          
          await supabase.from('order_items').insert(orderItemsData);
          
          clearCart();
          router.push(`/track/${order.id}`);
        }
      }
      setIsPlacingOrder(false);
    }, 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0D0D0D]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
        >
          <Loader2 className="w-10 h-10 text-accent-primary" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-foreground pb-32 font-sans selection:bg-accent-primary selection:text-black">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      
      {/* Premium Header */}
      <header className="p-8 border-b border-accent-primary/10 sticky top-0 bg-[#0D0D0D]/90 backdrop-blur-xl z-30 flex items-center justify-between">
        <button onClick={() => router.push('/')} className="p-2 -ml-2 text-accent-primary/60 hover:text-accent-primary transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="text-center flex-1 pr-10">
          <h1 className="text-3xl font-playfair tracking-widest uppercase">CHILEX</h1>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className="h-[1px] w-4 bg-accent-primary/30" />
            <p className="text-[10px] text-accent-primary uppercase tracking-[0.3em] font-sans font-bold">Table {tableNumber}</p>
            <span className="h-[1px] w-4 bg-accent-primary/30" />
          </div>
        </div>
      </header>

      {/* Refined Category Selector */}
      <div className="sticky top-[105px] bg-[#0D0D0D]/90 backdrop-blur-xl z-20 py-6 overflow-x-auto no-scrollbar border-b border-accent-primary/5">
        <div className="flex gap-8 px-8 min-w-max items-center">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`relative py-1 text-sm tracking-[0.15em] uppercase transition-all duration-500 font-sans ${
                activeCategory === cat.id
                  ? 'text-accent-primary font-bold'
                  : 'text-foreground/40 hover:text-foreground/70'
              }`}
            >
              {cat.name}
              {activeCategory === cat.id && (
                <motion.div
                  layoutId="activeCategory"
                  className="absolute -bottom-2 left-0 right-0 h-[2px] bg-accent-primary shadow-[0_0_10px_rgba(212,160,23,0.5)]"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Elegant Menu Grid with Generous Whitespace */}
      <div className="p-8 grid grid-cols-2 gap-x-8 gap-y-12">
        {filteredItems.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05, duration: 0.8 }}
            className="flex flex-col group"
          >
            <div className="relative aspect-[4/5] mb-4 overflow-hidden rounded-sm bg-[#1A1410]">
              <Image 
                src={item.image_url} 
                alt={item.name}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-accent-primary/10" />
              <button 
                onClick={() => addToCart(item)}
                className="absolute bottom-4 right-4 w-12 h-12 bg-accent-primary text-black rounded-full flex items-center justify-center shadow-2xl transform transition-all duration-300 hover:scale-110 active:scale-95 z-10"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-2">
              <h3 className="font-playfair text-xl leading-tight text-foreground/90 group-hover:text-accent-primary transition-colors">{item.name}</h3>
              <p className="text-[11px] text-foreground/40 font-sans uppercase tracking-widest leading-relaxed line-clamp-2">{item.description}</p>
              <div className="pt-2 flex items-center gap-3">
                <span className="text-accent-primary font-sans font-bold text-base tracking-tighter">${Number(item.price).toFixed(2)}</span>
                <span className="h-[1px] flex-1 bg-accent-primary/10" />
              </div>
            </div>
          </motion.div>
        ))}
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
              className="w-full bg-[#1A1410] border border-accent-primary/20 text-foreground p-5 rounded-2xl flex items-center justify-between shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md group overflow-hidden"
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
                <span className="font-sans font-bold text-lg">${totalPrice.toFixed(2)}</span>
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
              className="fixed bottom-0 left-0 right-0 bg-[#0D0D0D] rounded-t-[3rem] z-50 p-10 max-h-[90vh] flex flex-col border-t border-accent-primary/20 shadow-[0_-20px_60px_rgba(0,0,0,0.8)]"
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
                      <p className="text-accent-primary font-sans text-sm font-bold tracking-tight">${item.price}</p>
                      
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
                    <span className="text-4xl font-sans font-bold tracking-tighter text-foreground">${totalPrice.toFixed(2)}</span>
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
      <div className="min-h-screen flex items-center justify-center bg-[#0D0D0D]">
        <Loader2 className="w-10 h-10 text-accent-primary animate-spin" />
      </div>
    }>
      <MenuContent />
    </Suspense>
  );
}
