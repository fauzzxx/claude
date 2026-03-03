'use client';

import { Suspense, useRef, useState, useEffect } from 'react';
import { cn } from '@/utils/cn';

interface GLBViewerProps {
  url: string;
  className?: string;
  autoRotate?: boolean;
  background?: 'dark' | 'light' | 'transparent';
}

export function GLBViewer({ url, className, autoRotate = true, background = 'dark' }: GLBViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [Viewer, setViewer] = useState<React.ComponentType<{
    url: string;
    containerRef: React.RefObject<HTMLDivElement | null>;
    autoRotate: boolean;
    background: string;
  }> | null>(null);

  useEffect(() => {
    import('@/components/GLBViewerInner').then((m) => setViewer(() => m.GLBViewerInner));
  }, []);

  if (!Viewer) {
    return (
      <div className={cn('flex items-center justify-center bg-white/5 rounded-xl', className)}>
        <div className="animate-pulse text-gray-500">Loading viewer…</div>
      </div>
    );
  }

  return (
    <div className={cn('relative w-full min-h-[400px] rounded-xl overflow-hidden', className)}>
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />
      <Suspense
        fallback={
          <div className="absolute inset-0 flex items-center justify-center bg-white/5 rounded-xl">
            <div className="animate-pulse text-gray-500">Loading 3D…</div>
          </div>
        }
      >
        <Viewer
          url={url}
          containerRef={containerRef}
          autoRotate={autoRotate}
          background={background}
        />
      </Suspense>
    </div>
  );
}
