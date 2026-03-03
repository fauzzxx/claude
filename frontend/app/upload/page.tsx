'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { uploadImage } from '@/lib/api';
import { cn } from '@/utils/cn';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { motion, AnimatePresence } from 'framer-motion';

const MAX_SIZE = 50 * 1024 * 1024;
const ACCEPT = { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/webp': ['.webp'] };

export default function UploadPage() {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const onDrop = useCallback((accepted: File[]) => {
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setResultUrl(null);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(f);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: MAX_SIZE,
    accept: ACCEPT,
    maxFiles: 1,
    onDropRejected: (rejections) => {
      const msg = rejections[0]?.errors[0]?.message ?? 'Invalid file';
      toast.error(msg);
    },
  });

  const handleUpload = async () => {
    if (!file) {
      toast.error('Source required for synthesis');
      return;
    }
    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      setResultUrl(url);
      toast.success('Visual data indexed');
    } catch (e: unknown) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#020205] text-white">
      <Navbar variant="default" />

      <main className="flex-1 container max-w-2xl mx-auto px-6 py-24 relative">
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-cyan/[0.05] to-transparent pointer-events-none" />

        <div className="relative text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Neural Data Input</h1>
            <p className="text-gray-400 text-lg">Upload visual assets for spatial synthesis processing.</p>
          </motion.div>
        </div>

        <Card padding="none" hover glow className="overflow-hidden border-white/5 bg-white/[0.02] backdrop-blur-3xl">
          <div
            {...getRootProps()}
            className={cn(
              'relative p-12 text-center cursor-pointer transition-all duration-500 min-h-[400px] flex flex-col items-center justify-center border-2 border-dashed rounded-3xl',
              isDragActive ? 'border-[#00f2ff] bg-cyan/10' : 'border-white/10 hover:border-cyan/30 hover:bg-white/[0.04]'
            )}
          >
            <input {...getInputProps()} />

            <AnimatePresence mode="wait">
              {preview ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="w-full h-full flex items-center justify-center p-4"
                >
                  <img src={preview} alt="Preview" className="max-h-[300px] rounded-2xl object-contain shadow-2xl border border-white/10" />
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyan/20 to-blue-600/20 border border-cyan/30 flex items-center justify-center text-5xl mx-auto mb-4 animate-pulse">🖼️</div>
                  <div>
                    <p className="text-xl font-bold mb-2">Drop Visual Cache</p>
                    <p className="text-gray-500 max-w-xs mx-auto">Supports JPG, PNG, WEBP up to 50MB of raw data.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {file && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="p-8 border-t border-white/5 flex flex-col sm:flex-row sm:items-center gap-6 bg-white/[0.02]"
              >
                <div className="flex-1 overflow-hidden">
                  <span className="text-sm font-bold text-gray-300 truncate block uppercase tracking-widest">{file.name}</span>
                  <span className="text-[10px] text-gray-500 font-medium uppercase mt-1 block">{(file.size / 1024 / 1024).toFixed(2)} MB · Local Source</span>
                </div>
                <Button variant="primary" size="lg" onClick={handleUpload} disabled={uploading} isLoading={uploading}>
                  {uploading ? 'Processing Spatial Data...' : 'Index Vision'}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        {resultUrl && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card padding="md" className="mt-8 border-cyan/20 bg-cyan/[0.02]">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-2 h-2 rounded-full bg-cyan animate-ping" />
                <p className="text-xs font-black uppercase tracking-widest text-white">Indexed Visual Pointer</p>
              </div>
              <div className="relative group">
                <p className="text-sm text-cyan transition-all font-mono break-all py-3 px-4 rounded-xl bg-black/40 border border-cyan/20 select-all">{resultUrl}</p>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-cyan/60 hidden group-hover:block pointer-events-none">Copy Pointer</div>
              </div>
              <p className="mt-4 text-[10px] text-gray-500 font-bold uppercase tracking-widest text-center">Use this pointer in 3D Synthesis mode for image processing.</p>
            </Card>
          </motion.div>
        )}

        <div className="mt-16 text-center">
          <Link href="/" className="text-gray-500 hover:text-cyan transition-colors text-xs font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2">
            <span>←</span> Return to Terminal
          </Link>
        </div>
      </main>
    </div>
  );
}

