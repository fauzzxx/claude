import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Autonomous AI Creative Studio',
  description: 'Generate and iterate on 3D and creative assets with AI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans min-h-screen bg-dark text-gray-100 antialiased`}>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            className: '!rounded-2xl !shadow-card !text-gray-100',
            style: { background: 'rgba(18,18,26,0.98)', color: '#f3f4f6', border: '1px solid rgba(255,255,255,0.08)' },
            success: { iconTheme: { primary: '#22d3ee' } },
            error: { iconTheme: { primary: '#ef4444' } },
          }}
        />
      </body>
    </html>
  );
}
