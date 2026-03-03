'use client';

import { cn } from '@/utils/cn';

interface ProgressTrackerProps {
  stage: string;
  progress: number;
  className?: string;
}

export function ProgressTracker({ stage, progress, className }: ProgressTrackerProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex justify-between text-sm">
        <span className="text-gray-400 font-medium capitalize">{stage.replace(/_/g, ' ')}</span>
        <span className="text-gray-300 tabular-nums">{progress}%</span>
      </div>
      <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan to-blue-electric rounded-full transition-all duration-500 ease-out shadow-glow-sm"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </div>
  );
}
