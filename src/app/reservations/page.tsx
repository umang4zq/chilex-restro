'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Users, Clock, Mail, Phone, User, MessageSquare, Loader2, CheckCircle2, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function ReservationsPage() {
  const [step, setStep] = useState<'form' | 'otp' | 'success'>('form');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [assignedTable, setAssignedTable] = useState<number | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [formData, setFormData] = useState({
    date: '',
    time: '19:00',
    party_size: 2,
    name: '',
    email: '',
    phone: '',
    special_requests: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // 1. Send OTP to email
      const { error } = await supabase.auth.signInWithOtp({
        email: formData.email,
        options: {
          shouldCreateUser: true,
        },
      });

      if (error) {
        throw error;
      }

      setStep('otp');
    } catch (error: unknown) {
      const err = error as Error;
      console.error('OTP Send Error:', err);
      alert(`Failed to send verification code: ${err.message || 'Please try again.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) return;
    
    setIsVerifying(true);
    try {
      // 2. Verify OTP
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: formData.email,
        token: otpCode,
        type: 'email'
      });

      if (verifyError) throw verifyError;

      // 2.5 Update user metadata with name
      await supabase.auth.updateUser({
        data: { full_name: formData.name }
      });

      // 3. OTP Success -> Create Reservation
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        setAssignedTable(result.tableNumber);
        setStep('success');
      } else {
        throw new Error(result.error || 'Reservation failed');
      }
    } catch (error: unknown) {
      const err = error as Error;
      console.error('Verification/Reservation Error:', err);
      alert(`Verification failed: ${err.message || 'Please check your code.'}`);
    } finally {
      setIsVerifying(false);
    }
  };

  if (step === 'success') {
    return (
      <main className="min-h-screen flex items-center justify-center p-8 bg-background">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="luxury-card p-16 text-center space-y-10 max-w-2xl"
        >
          <div className="w-20 h-20 bg-accent-primary/10 rounded-full flex items-center justify-center mx-auto text-accent-primary">
            <CheckCircle2 size={40} />
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-accent-primary uppercase tracking-[0.4em] text-[10px] font-bold">Confirmation Secured</span>
              <h1 className="text-4xl font-playfair italic">Reservation Confirmed</h1>
            </div>
            
            <div className="py-8 border-y border-accent-primary/10 space-y-4">
              <p className="text-sm uppercase tracking-widest text-foreground/40 font-bold">Your Designated Atelier</p>
              <div className="text-6xl font-playfair text-accent-primary italic">Table {assignedTable}</div>
            </div>

            <p className="font-cormorant text-xl text-foreground/60 italic leading-relaxed">
              &quot;Welcome back, {formData.name}. We have prepared your sanctuary. Please proceed to the menu to commence your culinary journey.&quot;
            </p>
          </div>

          <div className="flex flex-col gap-6 items-center">
            <Link 
              href={`/menu?table=${assignedTable}`}
              className="bg-accent-primary text-black px-12 py-4 rounded-sm font-sans font-bold uppercase tracking-[0.2em] text-xs hover:shadow-[0_0_30px_rgba(212,160,23,0.3)] transition-all"
            >
              Begin Your Selection
            </Link>
            
            <button 
              onClick={() => setStep('form')}
              className="text-foreground/30 uppercase tracking-widest text-[9px] font-bold border-b border-transparent hover:border-foreground/30 transition-all pb-1"
            >
              Secure Another Table
            </button>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-32 pb-24 px-8 max-w-7xl mx-auto space-y-16">
      <AnimatePresence mode="wait">
        {step === 'form' ? (
          <motion.div
            key="form-step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-16"
          >
            <section className="text-center space-y-8">
              <div className="space-y-4">
                <span className="text-accent-primary uppercase tracking-[0.4em] text-xs font-bold">Secure Your Seat</span>
                <h1 className="text-6xl md:text-8xl font-playfair italic">Reservations</h1>
              </div>
              <p className="max-w-3xl mx-auto font-cormorant text-2xl text-foreground/70 italic leading-relaxed">
                &quot;Join us for a journey of the senses. We recommend securing your table at least 48 hours in advance for the full Chilex experience.&quot;
              </p>
            </section>

            <section className="max-w-4xl mx-auto">
              <div className="luxury-card p-12 md:p-16">
                <form onSubmit={handleSubmit} className="space-y-12">
                  {/* Seating Details */}
                  <div className="space-y-8">
                    <h3 className="text-2xl font-playfair italic border-b border-accent-primary/10 pb-4">Seating Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Date</label>
                        <div className="relative">
                          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
                          <input 
                            type="date" 
                            value={formData.date}
                            onChange={(e) => setFormData({...formData, date: e.target.value})}
                            className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans" 
                            required 
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Preferred Time</label>
                        <div className="relative">
                          <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
                          <select 
                            value={formData.time}
                            onChange={(e) => setFormData({...formData, time: e.target.value})}
                            className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans"
                          >
                            {['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'].map(t => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Party Size</label>
                        <div className="relative">
                          <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
                          <input 
                            type="number" 
                            min="1" max="10"
                            value={formData.party_size}
                            onChange={(e) => setFormData({...formData, party_size: parseInt(e.target.value)})}
                            className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans" 
                            required 
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Guest Information */}
                  <div className="space-y-8">
                    <h3 className="text-2xl font-playfair italic border-b border-accent-primary/10 pb-4">Guest Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Full Name</label>
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
                          <input 
                            type="text" 
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            placeholder="Executive Name"
                            className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans italic" 
                            required 
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Email Address</label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
                          <input 
                            type="email" 
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            placeholder="executive@chilex.com"
                            className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans italic" 
                            required 
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
                        <input 
                          type="tel" 
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          placeholder="+1 (555) 000-0000"
                          className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 font-sans italic" 
                          required 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Special Requests</label>
                      <div className="relative">
                        <MessageSquare className="absolute left-4 top-6 w-4 h-4 text-accent-primary/40" />
                        <textarea 
                          value={formData.special_requests}
                          onChange={(e) => setFormData({...formData, special_requests: e.target.value})}
                          placeholder="Dietary requirements, celebrations, or table preferences..."
                          className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 font-cormorant italic h-32 resize-none" 
                        />
                      </div>
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-accent-primary text-black py-6 rounded-sm font-sans font-bold uppercase tracking-[0.3em] text-xs hover:shadow-[0_0_40px_rgba(212,160,23,0.3)] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : 'Secure Table'}
                  </button>
                </form>
              </div>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="otp-step"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-md mx-auto"
          >
            <div className="luxury-card p-12 text-center space-y-8">
              <div className="w-16 h-16 bg-accent-primary/10 rounded-full flex items-center justify-center mx-auto text-accent-primary">
                <ShieldCheck size={32} />
              </div>
              
              <div className="space-y-2">
                <span className="text-accent-primary uppercase tracking-[0.4em] text-[10px] font-bold">Verification Required</span>
                <h2 className="text-3xl font-playfair italic">Verify Identity</h2>
                <p className="font-cormorant text-lg text-foreground/60 italic leading-relaxed">
                  We have sent a 6-digit verification code to <span className="text-accent-primary">{formData.email}</span>.
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-8">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">OTP Code</label>
                  <input 
                    type="text" 
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-6 text-center text-4xl font-playfair tracking-[0.5em] focus:outline-none focus:border-accent-primary/40 transition-all" 
                    required 
                  />
                </div>

                <div className="space-y-4">
                  <button 
                    type="submit"
                    disabled={isVerifying || otpCode.length !== 6}
                    className="w-full bg-accent-primary text-black py-5 rounded-sm font-sans font-bold uppercase tracking-[0.3em] text-xs hover:shadow-[0_0_30px_rgba(212,160,23,0.3)] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isVerifying ? <Loader2 className="animate-spin" size={18} /> : 'Verify & Secure'}
                  </button>
                  
                  <button 
                    type="button"
                    onClick={() => setStep('form')}
                    className="flex items-center justify-center gap-2 text-foreground/40 hover:text-foreground/60 transition-colors uppercase tracking-widest text-[9px] font-bold w-full"
                  >
                    <ArrowLeft size={12} /> Back to Details
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="text-center space-y-6">
        <p className="font-cormorant text-xl text-foreground/40 italic">
          For parties larger than 10, please contact our events team at <span className="text-accent-primary border-b border-accent-primary/20">concierge@chilex.com</span>
        </p>
      </section>
    </main>
  );
}
