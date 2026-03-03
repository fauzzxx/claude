'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/utils/cn';

const NAV_LINKS = [
  { href: '/', label: 'Product' },
  { href: '/dashboard', label: 'Agency' },
  { href: '/upload', label: 'Models' },
  { href: '/voice', label: 'Automation' },
];

interface NavbarProps {
  variant?: 'default' | 'minimal';
}

export function Navbar({ variant = 'default' }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-4 md:px-8 py-4",
        scrolled ? "py-3" : "py-6"
      )}
    >
      <div
        className={cn(
          "max-w-7xl mx-auto h-16 px-6 rounded-full glass flex items-center justify-between transition-all duration-500",
          scrolled ? "bg-white/[0.04] shadow-2xl backdrop-blur-3xl border-white/[0.1]" : "bg-transparent border-transparent"
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tighter text-white"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan via-blue-electric to-purple-neon" />
          <span className="hidden sm:inline-block">DORA STUDIO</span>
        </Link>

        {variant === 'default' && (
          <nav className="hidden lg:flex items-center gap-10">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="relative text-sm font-medium text-gray-400 transition-colors hover:text-[#00f2ff] group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-[#00f2ff] transition-all duration-300 group-hover:w-full shadow-[0_0_8px_rgba(0,242,255,0.8)]" />
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="hidden md:inline-flex text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/"
            className="px-6 py-2.5 rounded-full bg-white text-black text-sm font-bold transition-all duration-300 hover:bg-[#00f2ff] hover:text-black hover:shadow-[0_0_20px_rgba(0,242,255,0.4)] active:scale-95"
          >
            Join Beta
          </Link>

          <button
            type="button"
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-full text-white hover:bg-white/10 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && variant === 'default' && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="lg:hidden mt-4 rounded-3xl glass p-6 overflow-hidden"
          >
            <nav className="flex flex-col gap-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-4 py-3 text-lg font-medium text-gray-300 hover:text-cyan transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

