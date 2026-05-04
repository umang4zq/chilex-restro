'use client';

import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="relative w-16 h-8 rounded-full bg-secondary/50 border border-accent-primary/20 flex items-center px-1 transition-colors hover:border-accent-primary/50"
      aria-label="Toggle Theme"
    >
      <motion.div
        animate={{ x: theme === 'dark' ? 32 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="w-6 h-6 rounded-full bg-accent-primary flex items-center justify-center text-background shadow-[0_0_15px_rgba(212,160,23,0.4)]"
      >
        {theme === 'dark' ? (
          <Moon size={14} fill="currentColor" />
        ) : (
          <Sun size={14} fill="currentColor" />
        )}
      </motion.div>
      
      <div className="absolute inset-0 flex justify-between items-center px-2 pointer-events-none">
        <Sun size={12} className={`transition-opacity duration-300 ${theme === 'dark' ? 'text-accent-primary/20' : 'opacity-0'}`} />
        <Moon size={12} className={`transition-opacity duration-300 ${theme === 'light' ? 'text-accent-primary/20' : 'opacity-0'}`} />
      </div>
    </button>
  );
}
