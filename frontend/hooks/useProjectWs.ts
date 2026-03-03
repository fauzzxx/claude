import { useEffect, useRef } from 'react';
import { getWsUrl } from '@/lib/api';
import { useStore } from '@/store/useStore';
import type { WsProgressMessage } from '@/types';

export function useProjectWs(projectId: string | null, enabled: boolean = true) {
  const wsRef = useRef<WebSocket | null>(null);
  const setProgress = useStore((s) => s.setProgress);
  const clearProgress = useStore((s) => s.clearProgress);

  useEffect(() => {
    if (!projectId || !enabled) return;
    const url = getWsUrl(projectId);
    const ws = new WebSocket(url);
    wsRef.current = ws;
    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as WsProgressMessage;
        setProgress(projectId, msg);
      } catch {
        // ignore
      }
    };
    ws.onclose = () => {
      wsRef.current = null;
    };
    return () => {
      ws.close();
      clearProgress(projectId);
      wsRef.current = null;
    };
  }, [projectId, enabled, setProgress, clearProgress]);

  return useStore((s) => (projectId ? s.progress[projectId] : null));
}
