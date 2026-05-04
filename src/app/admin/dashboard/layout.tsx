'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  ClipboardList, 
  Table as TableIcon, 
  LogOut, 
  Lock,
  ChevronRight,
  Menu as MenuIcon,
  X
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const pathname = usePathname();
  const router = useRouter();

  // Simple gate using env var check (client-side for this implementation)
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL;
    
    if (email === adminEmail) {
      setIsAuthenticated(true);
      localStorage.setItem('chilex_admin_auth', 'true');
    } else {
      setError('Access Denied: Unauthorized Personnel Only');
    }
  };

  useEffect(() => {
    const auth = localStorage.getItem('chilex_admin_auth');
    if (auth === 'true') setIsAuthenticated(true);
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="luxury-card p-12 max-w-md w-full text-center space-y-8"
        >
          <div className="space-y-2">
            <span className="text-[10px] text-accent-primary uppercase tracking-[0.4em] font-bold">Executive Suite</span>
            <h1 className="text-4xl font-playfair tracking-tight">Access Control</h1>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2 text-left">
              <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold ml-1">Administrator Email</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-primary/40" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="executive@chilex.com"
                  className="w-full bg-secondary/50 border border-accent-primary/10 rounded-sm py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-accent-primary/40 transition-all font-sans italic"
                  required
                />
              </div>
              {error && <p className="text-accent-secondary text-[10px] uppercase tracking-widest font-bold mt-2">{error}</p>}
            </div>
            
            <button 
              type="submit"
              className="w-full bg-accent-primary text-black py-4 rounded-sm font-sans font-bold uppercase tracking-[0.2em] text-xs hover:shadow-[0_0_30px_rgba(212,160,23,0.2)] transition-all active:scale-95"
            >
              Verify Identity
            </button>
          </form>
          
          <p className="text-[10px] text-foreground/20 uppercase tracking-widest leading-relaxed">
            Strictly authorized access only. <br/> All attempts are logged for security.
          </p>
        </motion.div>
      </div>
    );
  }

  const navItems = [
    { label: 'Executive Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Order Archives', path: '/admin/dashboard/orders', icon: ClipboardList },
    { label: 'Collection Manager', path: '/admin/dashboard/menu', icon: UtensilsCrossed },
    { label: 'Table Orchestration', path: '/admin/dashboard/tables', icon: TableIcon },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex font-sans overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 300 : 80 }}
        className="bg-secondary/30 border-r border-accent-primary/10 flex flex-col z-50 relative"
      >
        <div className="p-8 flex items-center justify-between overflow-hidden whitespace-nowrap">
          {isSidebarOpen && (
            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-2xl font-playfair tracking-[0.2em]"
            >
              CHILEX
            </motion.h1>
          )}
          <div className="flex items-center gap-4">
            {isSidebarOpen && <ThemeToggle />}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 text-accent-primary/60 hover:text-accent-primary transition-colors"
            >
              {isSidebarOpen ? <X size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-4">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link key={item.path} href={item.path}>
                <div className={`
                  flex items-center gap-4 px-4 py-4 rounded-sm transition-all duration-300 group
                  ${isActive ? 'bg-accent-primary/10 text-accent-primary' : 'text-foreground/40 hover:text-foreground/80 hover:bg-white/5'}
                `}>
                  <Icon size={20} className={isActive ? 'text-accent-primary' : 'text-accent-primary/40 group-hover:text-accent-primary/60'} />
                  {isSidebarOpen && (
                    <span className="text-[11px] uppercase tracking-[0.2em] font-bold overflow-hidden">
                      {item.label}
                    </span>
                  )}
                  {isActive && isSidebarOpen && (
                    <motion.div layoutId="nav-active" className="ml-auto">
                      <ChevronRight size={14} />
                    </motion.div>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-accent-primary/10">
          <button 
            onClick={() => {
              localStorage.removeItem('chilex_admin_auth');
              setIsAuthenticated(false);
              router.push('/');
            }}
            className="flex items-center gap-4 px-4 py-4 text-foreground/40 hover:text-accent-secondary transition-colors w-full group"
          >
            <LogOut size={20} className="text-accent-secondary/40 group-hover:text-accent-secondary/60" />
            {isSidebarOpen && <span className="text-[11px] uppercase tracking-[0.2em] font-bold">Terminate Session</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-background p-8 md:p-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
