'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { transcribeAudio } from '@/lib/api';
import { cn } from '@/utils/cn';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { motion, AnimatePresence } from 'framer-motion';

export default function VoicePage() {
  const [transcript, setTranscript] = useState('');
  const [editing, setEditing] = useState('');
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setUploading(true);
        transcribeAudio(new File([blob], 'recording.webm', { type: 'audio/webm' }))
          .then((r) => {
            setTranscript(r.transcript);
            setEditing(r.transcript);
            toast.success('Auditory stream decoded');
          })
          .catch((e) => {
            toast.error('Decoding failed');
          })
          .finally(() => setUploading(false));
      };
      mr.start();
      setRecording(true);
    } catch {
      toast.error('Neural uplink rejected: Microphone access denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const handleUseAsPrompt = () => {
    const text = (editing || transcript).trim();
    if (!text) {
      toast.error('No sequence to transmit');
      return;
    }
    window.location.href = `/?prompt=${encodeURIComponent(text)}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#020205] text-white">
      <Navbar variant="default" />

      <main className="flex-1 container max-w-2xl mx-auto px-6 py-24 relative">
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-cyan/[0.05] to-transparent pointer-events-none" />

        <div className="relative text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Auditory Interface</h1>
            <p className="text-gray-400 text-lg">Speak your vision to the neural network for immediate processing.</p>
          </motion.div>
        </div>

        <Card padding="lg" hover glow className="border-white/5 bg-white/[0.02] backdrop-blur-3xl">
          <div className="flex flex-col items-center gap-12">
            <div className="relative">
              {recording && (
                <>
                  <motion.div
                    animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute inset-0 rounded-full bg-cyan-glow blur-2xl"
                  />
                  <motion.div
                    animate={{ scale: [1, 2, 1], opacity: [0.2, 0, 0.2] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="absolute inset-0 rounded-full border border-cyan/30"
                  />
                </>
              )}

              <button
                onClick={recording ? stopRecording : startRecording}
                disabled={uploading}
                className={cn(
                  "relative w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 overflow-hidden",
                  recording
                    ? "bg-red-500/20 border-red-500 shadow-[0_0_40px_rgba(239,68,68,0.3)]"
                    : "bg-cyan/10 border-cyan/30 hover:bg-cyan/20 group"
                )}
              >
                <div className={cn(
                  "absolute inset-0 bg-gradient-to-tr transition-opacity duration-500",
                  recording ? "from-red-500/40 to-orange-500/40" : "from-cyan/40 to-blue-600/40 group-hover:opacity-60"
                )} />
                <span className="relative z-10 text-4xl">
                  {recording ? '⏹️' : '🎙️'}
                </span>
              </button>
            </div>

            <div className="text-center">
              <p className={cn("text-xs font-black uppercase tracking-[0.3em] transition-colors duration-500", recording ? "text-red-500 mb-2" : "text-cyan/60")}>
                {recording ? "Recording Data stream..." : uploading ? "Decoding sequence..." : "Interface Ready"}
              </p>
              {recording && (
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="w-12 h-1 bg-red-500 mx-auto rounded-full mt-4"
                />
              )}
            </div>

            <AnimatePresence>
              {(transcript || editing) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="w-full space-y-8 pt-8 border-t border-white/5"
                >
                  <div className="space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-500">Decoded Sequence</label>
                    <textarea
                      value={editing}
                      onChange={(e) => setEditing(e.target.value)}
                      placeholder="Transmission text..."
                      rows={4}
                      className="w-full bg-white/[0.02] border border-white/10 rounded-2xl px-6 py-5 text-lg text-white placeholder-gray-600 focus:outline-none focus:border-cyan/50 focus:bg-white/[0.04] transition-all"
                    />
                  </div>
                  <Button variant="primary" size="xl" className="w-full h-16 text-lg tracking-widest uppercase font-black" onClick={handleUseAsPrompt}>
                    Transmit to Terminal
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Card>

        <div className="mt-16 text-center">
          <Link href="/" className="text-gray-500 hover:text-cyan transition-colors text-xs font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2">
            <span>←</span> Return to Terminal
          </Link>
        </div>
      </main>
    </div>
  );
}

