'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

const FOOTER_LINKS = [
  { href: '/', label: 'Product' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/upload', label: 'Models' },
  { href: '/voice', label: 'Automation' },
];

const SOCIAL = [
  { label: 'Twitter', href: '#' },
  { label: 'GitHub', href: '#' },
  { label: 'LinkedIn', href: '#' },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.05] bg-[#020205] py-20">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-px bg-gradient-to-r from-transparent via-cyan/50 to-transparent" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="col-span-1 lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 text-2xl font-bold tracking-tighter text-white mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan via-blue-electric to-purple-neon" />
              <span>DORA STUDIO</span>
            </Link>
            <p className="text-gray-400 max-w-md text-lg leading-relaxed">
              The world's first spatial intelligence engine for next-gen AI automation and 3D synthesis.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 tracking-wider uppercase text-xs">Resources</h4>
            <ul className="space-y-4">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-gray-400 hover:text-cyan transition-colors text-sm font-medium">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 tracking-wider uppercase text-xs">Connect</h4>
            <ul className="space-y-4">
              {SOCIAL.map((s) => (
                <li key={s.label}>
                  <a href={s.href} className="text-gray-400 hover:text-cyan transition-colors text-sm font-medium">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-20 pt-8 border-t border-white/[0.05] flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs text-gray-500 font-medium">
            © {new Date().getFullYear()} DORA STUDIO. ALL RIGHTS RESERVED.
          </p>
          <div className="flex gap-8">
            <Link href="#" className="text-xs text-gray-500 hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="#" className="text-xs text-gray-500 hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

