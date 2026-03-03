'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { getProject, modifyProject } from '@/lib/api';
import type { Project } from '@/types';
import { useProjectWs } from '@/hooks/useProjectWs';
import { GLBViewer } from '@/components/GLBViewer';
import { ProgressTracker } from '@/components/ProgressTracker';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Navbar } from '@/components/layout/Navbar';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [modifyPrompt, setModifyPrompt] = useState('');
  const [modifying, setModifying] = useState(false);
  const [bg, setBg] = useState<'dark' | 'light' | 'transparent'>('dark');
  const [autoRotate, setAutoRotate] = useState(true);

  const wsProgress = useProjectWs(id, !!id);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const p = await getProject(id);
        if (!cancelled) setProject(p);
      } catch {
        if (!cancelled) setProject(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  const glbAsset = project?.assets?.find((a) => a.type === 'glb');
  const renderAsset = project?.assets?.find((a) => a.type === 'render');
  const blendAsset = project?.assets?.find((a) => a.type === 'blend');
  const animAsset = project?.assets?.find((a) => a.type === 'animation');

  const progress = wsProgress ?? project?.job_status;
  const stage = progress
    ? ('stage' in progress ? progress.stage : progress.current_stage)
    : 'pending';
  const percent = progress
    ? ('progress' in progress ? progress.progress : progress.progress_percent)
    : 0;

  const handleRegenerate = async () => {
    if (!modifyPrompt.trim() || !id) {
      toast.error('Modification prompt required');
      return;
    }
    setModifying(true);
    try {
      const { project_id } = await modifyProject(id, { modification_prompt: modifyPrompt.trim() });
      toast.success('Neural pipeline re-initialized');
      window.location.href = `/dashboard/${project_id}`;
    } catch (e: unknown) {
      toast.error('Iteration failed');
    } finally {
      setModifying(false);
    }
  };

  const download = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    a.rel = 'noopener';
    a.click();
  };

  if (loading || !project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#020205] text-white">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan via-blue-electric to-purple-neon shadow-glow mb-8"
        />
        <p className="text-gray-400 font-black uppercase tracking-[0.3em] text-xs">
          {loading ? 'Accessing Cache...' : 'Pointer Null: Project not found'}
        </p>
        {!loading && (
          <Link href="/dashboard" className="mt-12">
            <Button variant="glass" size="lg">Return to Terminal</Button>
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#020205] text-white">
      <Navbar variant="minimal" />

      <main className="flex-1 max-w-[1600px] mx-auto w-full px-6 py-12 relative">
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-cyan/[0.03] to-transparent pointer-events-none" />

        <div className="relative">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Link href="/dashboard" className="text-xs font-black uppercase tracking-widest text-cyan/60 hover:text-cyan transition-colors">Terminal</Link>
                <span className="text-gray-700">/</span>
                <span className="text-xs font-black uppercase tracking-widest text-gray-400">Project Workspace</span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight">Neural Generation {id.slice(0, 8)}</h1>
            </div>

            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="glass">Close Workspace</Button>
              </Link>
              <Button variant="primary" onClick={() => window.location.reload()}>Sync Cache</Button>
            </div>
          </div>

          {(stage !== 'complete' && stage !== 'done') || percent < 100 ? (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
              <Card padding="md" glow className="border-cyan/20 bg-cyan/[0.02]">
                <ProgressTracker stage={stage} progress={percent} />
              </Card>
            </motion.div>
          ) : null}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-10">
              <Card padding="none" hover glow className="overflow-hidden border-white/5 bg-white/[0.02] backdrop-blur-3xl min-h-[600px] flex flex-col">
                <div className="p-4 border-b border-white/5 flex flex-wrap gap-4 items-center justify-between bg-black/40">
                  <div className="flex gap-2">
                    {(['dark', 'light', 'transparent'] as const).map((b) => (
                      <button
                        key={b}
                        onClick={() => setBg(b)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                          bg === b ? "bg-white text-black" : "bg-white/5 text-gray-400 hover:text-white"
                        )}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setAutoRotate(!autoRotate)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all border",
                      autoRotate ? "bg-cyan/10 border-cyan text-cyan" : "bg-white/5 border-white/10 text-gray-500"
                    )}
                  >
                    Auto Rotation: {autoRotate ? 'Active' : 'Halted'}
                  </button>
                </div>

                <div className="flex-1 relative">
                  {glbAsset ? (
                    <GLBViewer url={glbAsset.url} autoRotate={autoRotate} background={bg} className="h-full w-full" />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6">
                      <div className="w-16 h-16 border-2 border-white/10 border-t-cyan rounded-full animate-spin" />
                      <p className="text-xs font-black uppercase tracking-[0.3em] text-gray-500">Spatial data stream initializing...</p>
                    </div>
                  )}
                </div>
              </Card>

              {renderAsset && (
                <Card padding="lg" glow className="border-white/5 bg-white/[0.02]">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-8">Synchronized Render Output</h3>
                  <div className="relative group rounded-3xl overflow-hidden border border-white/10 bg-black/40">
                    <img src={renderAsset.url} alt="Render" className="w-full max-h-[500px] object-contain transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                      <Button variant="glass" size="sm" onClick={() => download(renderAsset.url, 'render.png')}>Full Res Export</Button>
                    </div>
                  </div>
                </Card>
              )}
            </div>

            <div className="lg:col-span-4 space-y-8">
              <Card padding="lg" glow className="border-white/5 bg-white/[0.02]">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-6">Neural Metadata</h3>
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-600 block mb-2">Origin Prompt</label>
                    <p className="text-sm font-bold text-gray-300 leading-relaxed bg-white/[0.03] p-4 rounded-2xl border border-white/5">
                      "{project.original_prompt}"
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1 bg-white/[0.03] p-4 rounded-2xl border border-white/5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-600 block mb-1">Mode</label>
                      <span className="text-xs font-black text-cyan uppercase">{project.mode}</span>
                    </div>
                    {project.style && (
                      <div className="flex-1 bg-white/[0.03] p-4 rounded-2xl border border-white/5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-600 block mb-1">Style</label>
                        <span className="text-xs font-black text-white uppercase">{project.style}</span>
                      </div>
                    )}
                  </div>
                </div>
              </Card>

              <Card padding="lg" glow className="border-[#00f2ff]/20 bg-cyan/[0.02]">
                <h3 className="text-xs font-black uppercase tracking-widest text-cyan/60 mb-8">Terminal Iteration</h3>
                <div className="space-y-6">
                  <textarea
                    value={modifyPrompt}
                    onChange={(e) => setModifyPrompt(e.target.value)}
                    placeholder="Describe spatial modifications..."
                    rows={4}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan/50 focus:bg-white/[0.05] transition-all"
                  />
                  <Button variant="primary" size="xl" className="w-full h-16 text-xs tracking-widest uppercase font-black" onClick={handleRegenerate} disabled={modifying} isLoading={modifying}>
                    {modifying ? 'Recalculating...' : 'Initiate Re-Synthesis'}
                  </Button>
                </div>
              </Card>

              <Card padding="lg" glow className="border-white/5 bg-white/[0.02]">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-8">Export Modules</h3>
                <div className="grid grid-cols-2 gap-3">
                  {blendAsset && (
                    <Button variant="glass" size="sm" className="w-full uppercase text-[10px] font-black tracking-tighter" onClick={() => download(blendAsset.url, 'model.blend')}>
                      Native .Blend
                    </Button>
                  )}
                  {glbAsset && (
                    <Button variant="glass" size="sm" className="w-full uppercase text-[10px] font-black tracking-tighter" onClick={() => download(glbAsset.url, 'model.glb')}>
                      Spatial .GLB
                    </Button>
                  )}
                  {renderAsset && (
                    <Button variant="glass" size="sm" className="w-full uppercase text-[10px] font-black tracking-tighter" onClick={() => download(renderAsset.url, 'render.png')}>
                      Static PNG
                    </Button>
                  )}
                  {animAsset && (
                    <Button variant="glass" size="sm" className="w-full uppercase text-[10px] font-black tracking-tighter" onClick={() => download(animAsset.url, 'animation.mp4')}>
                      Motion MP4
                    </Button>
                  )}
                </div>
                {!blendAsset && !glbAsset && !renderAsset && !animAsset && (
                  <div className="py-8 text-center bg-white/[0.02] rounded-2xl border border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-600">Assets indexing...</p>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

