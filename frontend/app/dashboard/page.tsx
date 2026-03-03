'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listProjects } from '@/lib/api';
import type { ProjectListItem } from '@/types';
import { cn } from '@/utils/cn';
import { Navbar } from '@/components/layout/Navbar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { motion } from 'framer-motion';

export default function DashboardPage() {
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState('');
  const [style, setStyle] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await listProjects({ search: search || undefined, mode: mode || undefined, style: style || undefined, limit: 50 });
        if (!cancelled) {
          setProjects(res.projects);
          setTotal(res.total);
        }
      } catch {
        if (!cancelled) setProjects([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [search, mode, style]);

  return (
    <div className="min-h-screen flex flex-col bg-[#020205] text-white">
      <Navbar variant="minimal" />

      <main className="flex-1 container max-w-7xl mx-auto px-6 py-24 relative">
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-cyan/[0.05] to-transparent pointer-events-none" />

        <div className="relative">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-16">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Dashboard</h1>
              <p className="text-gray-400 text-lg">Manage and monitoring your spatial generations.</p>
            </div>
            <Link href="/">
              <Button variant="primary" size="lg">New project</Button>
            </Link>
          </div>

          <div className="flex flex-wrap gap-4 mb-12">
            <div className="flex-1 min-w-[300px] relative group">
              <input
                type="search"
                placeholder="Search vision prompt..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-2xl bg-white/[0.03] border border-white/10 px-6 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-cyan/50 focus:bg-white/[0.05] transition-all"
              />
              <div className="absolute bottom-0 left-0 w-0 h-px bg-cyan transition-all duration-300 group-focus-within:w-full" />
            </div>

            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-2xl bg-white/[0.03] border border-white/10 px-6 py-4 text-white focus:outline-none focus:border-cyan/50 min-w-[160px] appearance-none"
            >
              <option value="" className="bg-dark">All Ops</option>
              <option value="text" className="bg-dark">3D Gen</option>
              <option value="image" className="bg-dark">Img-to-3D</option>
              <option value="voice" className="bg-dark">Automation</option>
            </select>

            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="rounded-2xl bg-white/[0.03] border border-white/10 px-6 py-4 text-white focus:outline-none focus:border-cyan/50 min-w-[160px] appearance-none"
            >
              <option value="" className="bg-dark">All Styles</option>
              <option value="Cinematic" className="bg-dark">Cinematic</option>
              <option value="Low Poly" className="bg-dark">Low Poly</option>
              <option value="Stylized" className="bg-dark">Stylized</option>
              <option value="Photorealistic" className="bg-dark">Spatial</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="rounded-3xl border border-white/5 bg-white/[0.02] overflow-hidden animate-pulse">
                  <div className="aspect-video bg-white/5" />
                  <div className="p-6 space-y-4">
                    <div className="h-5 bg-white/5 rounded-lg w-3/4" />
                    <div className="h-4 bg-white/5 rounded-lg w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <Card padding="lg" glow className="text-center py-24">
              <div className="max-w-md mx-auto">
                <div className="w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-4xl mx-auto mb-8">🗄️</div>
                <h3 className="text-2xl font-bold mb-4">Terminal Empty</h3>
                <p className="text-gray-400 mb-10">You haven't initiated any spatial generations yet.</p>
                <Link href="/">
                  <Button variant="primary" size="lg">Initiate Generation</Button>
                </Link>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.map((p) => (
                <Link key={p.id} href={`/dashboard/${p.id}`} className="block group">
                  <Card padding="none" hover glow className="h-full flex flex-col border-white/5">
                    <div className="aspect-video bg-white/[0.02] relative overflow-hidden rounded-t-3xl">
                      {p.thumbnail_url ? (
                        <img src={p.thumbnail_url} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600 text-sm font-medium tracking-widest uppercase">No Visual Cache</div>
                      )}
                      {p.latest_stage && (
                        <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-black/50 text-[10px] font-black uppercase tracking-widest text-white backdrop-blur-md border border-white/10">
                          {p.latest_stage} {p.latest_progress != null ? `· ${p.latest_progress}%` : ''}
                        </div>
                      )}
                    </div>
                    <div className="p-8 flex-1 flex flex-col justify-between">
                      <p className="text-lg font-bold line-clamp-2 leading-relaxed group-hover:text-cyan transition-colors">{p.original_prompt}</p>
                      <div className="flex items-center gap-3 mt-6">
                        <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md bg-white/5 text-gray-400">
                          {p.mode}
                        </span>
                        {p.style && (
                          <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md bg-cyan/10 text-cyan">
                            {p.style}
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
          {!loading && total > projects.length && (
            <p className="text-center text-gray-500 font-bold uppercase tracking-widest text-[10px] mt-16">End of Cache · {projects.length} / {total}</p>
          )}
        </div>
      </main>
    </div>
  );
}

