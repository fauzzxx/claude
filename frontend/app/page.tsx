'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { generateProject } from '@/lib/api';
import type { GenerationMode } from '@/types';
import { cn } from '@/utils/cn';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FloatingBlobs } from '@/components/effects/FloatingBlobs';
import { ParticleGrid } from '@/components/effects/ParticleGrid';

const MODES: { value: GenerationMode; label: string }[] = [
  { value: 'text', label: '3D Generation' },
  { value: 'image', label: 'Image to 3D' },
  { value: 'voice', label: 'AI Automation' },
];

const STYLES = ['Cinematic', 'Hyper-real', 'Stylized', 'Architectural', 'Low Poly', 'None'];
const PRESETS = ['Draft', 'Preview', 'High Fidelity', 'Production'];

const FEATURES = [
  {
    title: 'Automate tasks',
    description: 'Transform complex workflows into intelligent automated streams.',
    icon: '⚡',
    color: 'from-cyan/20 to-blue-600/20'
  },
  {
    title: 'Text to 3D image generation',
    description: 'Craft beautiful 3D environments from simple natural language prompts.',
    icon: '✨',
    color: 'from-blue-600/20 to-purple-600/20'
  },
  {
    title: 'Image to 3D',
    description: 'Instantly convert 2D snapshots into fully realized 3D spatial models.',
    icon: '🖼️',
    color: 'from-purple-600/20 to-cyan/20'
  },
  {
    title: 'AI agents automate emails',
    description: 'Personalized AI agents that manage your communication at scale.',
    icon: '📧',
    color: 'from-cyan/20 to-blue-400/20'
  },
  {
    title: 'AI agents automate LinkedIn posts',
    description: 'Maintain a premium professional presence with AI-driven content.',
    icon: '💼',
    color: 'from-blue-400/20 to-cyan/20'
  },
];

export default function LandingPage() {
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<GenerationMode>('text');
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('');
  const [renderPreset, setRenderPreset] = useState('');
  const [loading, setLoading] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const dx = useSpring(useTransform(mouseX, [0, 1920], [-30, 30]), springConfig);
  const dy = useSpring(useTransform(mouseY, [0, 1080], [-30, 30]), springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  useEffect(() => {
    const q = searchParams.get('prompt');
    if (q) setPrompt(decodeURIComponent(q));
  }, [searchParams]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a vision prompt');
      return;
    }
    setLoading(true);
    try {
      const { project_id } = await generateProject({
        mode,
        prompt: prompt.trim(),
        style: style || undefined,
        render_preset: renderPreset || undefined,
      });
      toast.success('Initiating neural generation...');
      window.location.href = `/dashboard/${project_id}`;
    } catch (e: unknown) {
      toast.error('Neural override: Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020205] text-white selection:bg-cyan/30">
      <Navbar variant="default" />

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 overflow-hidden gradient-mesh-hero">
        <FloatingBlobs />
        <ParticleGrid />

        {/* Floating 3D Elements Placeholder represented by glass cards */}
        <motion.div
          style={{ x: dx, y: dy }}
          className="absolute top-[20%] right-[15%] w-64 h-80 rounded-3xl glass backdrop-blur-3xl border-white/10 hidden lg:block rotate-12 shadow-glow opacity-60"
        />
        <motion.div
          style={{ x: useSpring(useTransform(mouseX, [0, 1920], [20, -20]), springConfig), y: useSpring(useTransform(mouseY, [0, 1080], [20, -20]), springConfig) }}
          className="absolute bottom-[25%] left-[10%] w-48 h-48 rounded-full glass border-white/10 hidden lg:block shadow-glow opacity-40"
        />

        <div className="container px-6 relative z-10 text-center flex flex-col items-center max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-cyan text-xs font-bold tracking-widest uppercase mb-8 backdrop-blur-md">
              Future of AI Automation
            </span>
            <h1 className="text-display sm:text-display-lg font-bold tracking-tight mb-8">
              Automate Tasks.<br />
              <span className="text-gradient-cyan">Text to 3D Image Generation.</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed">
              Transform ideas into intelligent automation. Generate 3D from text, convert images to 3D, and let AI agents automate emails and LinkedIn posts.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Button variant="primary" size="xl" onClick={() => document.getElementById('create')?.scrollIntoView({ behavior: 'smooth' })}>
                Get Started
              </Button>
              <Button variant="glass" size="xl">
                Watch Demo
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6">Neural Capabilities</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">Powered by next-gen spatial intelligence and autonomous agentic workflows.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURES.map((f, i) => (
              <Card key={f.title} padding="lg" hover glow className="relative flex flex-col items-start gap-4">
                <div className={cn("w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center text-3xl", f.color)}>
                  {f.icon}
                </div>
                <h3 className="text-2xl font-bold mt-4">{f.title}</h3>
                <p className="text-gray-400 leading-relaxed">{f.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Create Section */}
      <section id="create" className="py-24 relative overflow-hidden border-t border-white/[0.05]">
        <div className="absolute inset-0 bg-gradient-to-b from-dark via-cyan/[0.02] to-dark" />
        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Manifest Your Vision</h2>
            <p className="text-gray-400 text-lg">Input your parameters and let our neural network handle the complexity.</p>
          </motion.div>

          <Card padding="lg" className="border-white/10 shadow-2xl backdrop-blur-3xl">
            <div className="space-y-12">
              <div className="flex flex-wrap gap-4">
                <a
                  href={`https://claude.ai/new?q=${encodeURIComponent('Write a viral LinkedIn post with hooks and emojis for: ' + (prompt || 'AI automation and 3D synthesis'))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[200px] h-20 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-3xl flex items-center justify-center gap-4 transition-all duration-500 hover:border-blue-400/40 hover:bg-blue-400/5 hover:scale-[1.02] active:scale-95 group shadow-2xl"
                >
                  <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]">💼</span>
                  <div className="text-left">
                    <span className="font-black uppercase tracking-[0.2em] text-[10px] text-blue-400 block mb-1">Redirection</span>
                    <span className="font-bold text-white tracking-tight">LinkedIn Post</span>
                  </div>
                </a>

                <a
                  href={`https://claude.ai/new?q=${encodeURIComponent('Write a professional email based on this vision: ' + (prompt || 'innovative AI solutions'))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[200px] h-20 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-3xl flex items-center justify-center gap-4 transition-all duration-500 hover:border-cyan/40 hover:bg-cyan/5 hover:scale-[1.02] active:scale-95 group shadow-2xl"
                >
                  <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(0,242,255,0.5)]">📧</span>
                  <div className="text-left">
                    <span className="font-black uppercase tracking-[0.2em] text-[10px] text-cyan block mb-1">Redirection</span>
                    <span className="font-bold text-white tracking-tight">Gmail Draft</span>
                  </div>
                </a>

                <a
                  href={`https://claude.ai/new?q=${encodeURIComponent('Give me a detailed Blender Python script and material settings for: ' + (prompt || 'a futuristic 3D scene'))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[200px] h-20 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-3xl flex items-center justify-center gap-4 transition-all duration-500 hover:border-orange-400/40 hover:bg-orange-400/5 hover:scale-[1.02] active:scale-95 group shadow-2xl"
                >
                  <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(251,146,60,0.5)]">🧡</span>
                  <div className="text-left">
                    <span className="font-black uppercase tracking-[0.2em] text-[10px] text-orange-400 block mb-1">Redirection</span>
                    <span className="font-bold text-white tracking-tight">Blender Synthesis</span>
                  </div>
                </a>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-12 pt-4 border-t border-white/5">
                <Link href="/upload" className="text-xs font-black uppercase tracking-[0.3em] text-gray-500 hover:text-cyan transition-colors flex items-center gap-3 group">
                  <span className="text-xl group-hover:scale-110 transition-transform">📁</span> Upload Source
                </Link>
                <div className="w-px h-6 bg-white/10 hidden sm:block" />
                <Link href="/voice" className="text-xs font-black uppercase tracking-[0.3em] text-gray-500 hover:text-cyan transition-colors flex items-center gap-3 group">
                  <span className="text-xl group-hover:scale-110 transition-transform">🎙️</span> Auditory Interface
                </Link>
              </div>
            </div>
          </Card>

        </div>
      </section>

      <Footer />
    </div>
  );
}

