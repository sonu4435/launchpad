'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/hooks/useAuthStore';
import { motion } from 'framer-motion';

export default function AuthCallbackPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { setToken, initialize } = useAuthStore();

  useEffect(() => {
    const token = params.get('token');
    const error = params.get('message');

    if (error) {
      router.replace(`/?auth_error=${encodeURIComponent(error)}`);
      return;
    }

    if (token) {
      setToken(token);
      // Re-initialize to fetch user profile
      initialize().then(() => {
        router.replace('/dashboard');
      });
    } else {
      router.replace('/');
    }
  }, [params, setToken, initialize, router]);

  return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-6"
      >
        {/* Animated logo mark */}
        <div className="relative w-16 h-16">
          <motion.div
            className="absolute inset-0 rounded-2xl bg-brand-500/20 border border-brand-500/30"
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          />
          <div className="absolute inset-2 rounded-xl bg-brand-500/10 flex items-center justify-center">
            <span className="text-brand-400 text-2xl">⚡</span>
          </div>
        </div>

        <div className="text-center">
          <p className="font-display text-white text-lg font-semibold">
            Signing you in...
          </p>
          <p className="text-zinc-500 text-sm mt-1">Just a moment</p>
        </div>

        {/* Dots loader */}
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-brand-500"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: i * 0.2,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
