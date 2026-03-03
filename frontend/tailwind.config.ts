import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#020205',
          elevated: '#050510',
          surface: '#08081a',
          border: 'rgba(255,255,255,0.06)',
        },
        cyan: {
          DEFAULT: '#00f2ff',
          light: '#70f9ff',
          dim: '#008891',
          glow: 'rgba(0, 242, 255, 0.4)',
          soft: 'rgba(0, 242, 255, 0.15)',
        },
        blue: {
          electric: '#3b82f6',
          neon: '#60a5fa',
          soft: 'rgba(59, 130, 246, 0.2)',
        },
        purple: {
          neon: '#a855f7',
          soft: 'rgba(168, 85, 247, 0.2)',
        },
        accent: {
          DEFAULT: '#00f2ff',
          light: '#70f9ff',
          muted: 'rgba(0, 242, 255, 0.2)',
        },
        glass: 'rgba(255,255,255,0.02)',
        'glass-border': 'rgba(255,255,255,0.08)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-outfit)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['4.5rem', { lineHeight: '1', letterSpacing: '-0.04em' }],
        'display': ['3.5rem', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        'hero': ['2.75rem', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
      },
      boxShadow: {
        'glow': '0 0 80px -20px rgba(0, 242, 255, 0.4), 0 0 40px -20px rgba(59, 130, 246, 0.3)',
        'glow-sm': '0 0 40px -15px rgba(0, 242, 255, 0.3)',
        'glow-btn': '0 0 30px -5px rgba(0, 242, 255, 0.5)',
        'card': '0 4px 24px -4px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)',
        'card-hover': '0 20px 50px -20px rgba(0,0,0,0.5), 0 0 0 1px rgba(0, 242, 255, 0.2)',
        'card-glow': '0 0 60px -20px rgba(0, 242, 255, 0.2), 0 0 0 1px rgba(0, 242, 255, 0.15)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'mesh-gradient': 'linear-gradient(135deg, rgba(0, 242, 255, 0.1) 0%, transparent 50%, rgba(59, 130, 246, 0.08) 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in-up': 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 10s ease-in-out infinite',
        'glow-pulse': 'glowPulse 4s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.4', filter: 'blur(40px)' },
          '50%': { opacity: '0.7', filter: 'blur(65px)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;

