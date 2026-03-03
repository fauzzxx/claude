'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/utils/cn';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
  children?: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center font-medium rounded-full transition-all duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan disabled:opacity-50 disabled:pointer-events-none tracking-tight';

  const variants = {
    primary: 'bg-[#00f2ff] text-black font-bold shadow-[0_0_20px_rgba(0,242,255,0.4)] hover:shadow-[0_0_40px_rgba(0,242,255,0.6)] hover:bg-[#70f9ff]',
    secondary: 'bg-white/10 text-white backdrop-blur-md border border-white/20 hover:bg-white/20 hover:border-cyan/50',
    glass: 'bg-white/[0.03] backdrop-blur-md border border-white/[0.08] text-white hover:bg-white/[0.08] hover:border-cyan/30',
    ghost: 'text-gray-400 hover:text-white transition-colors',
    outline: 'border border-cyan/40 text-[#00f2ff] hover:bg-cyan/10 hover:shadow-[0_0_25px_rgba(0,242,255,0.2)]',
  };

  const sizes = {
    sm: 'px-4 py-1.5 text-xs',
    md: 'px-6 py-2.5 text-sm',
    lg: 'px-8 py-3.5 text-base',
    xl: 'px-10 py-4 text-lg font-semibold',
  };

  return (
    <motion.button
      whileHover={{ scale: disabled || isLoading ? 1 : 1.05 }}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.95 }}
      className={cn(base, variants[variant], sizes[size], 'btn-glow', className)}
      disabled={disabled || isLoading}
      {...props}
    >
      <span className="relative z-10 flex items-center gap-2">
        {isLoading ? (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          children
        )}
      </span>
    </motion.button>
  );
}

