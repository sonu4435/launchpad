'use client';

import Link from 'next/link';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { useState } from 'react';
import { useAuthStore } from '@/hooks/useAuthStore';

const NAV_LINKS = [
  {label:'How it works', href:'/#how-it-works'},
  {label:'Features',     href:'/#features'},
  {label:'Tech stack',   href:'/#tech'},
  {label:'Docs',         href:'/docs'},
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const {scrollY} = useScroll();
  const {isAuthenticated, user, logout} = useAuthStore();

  useMotionValueEvent(scrollY,'change',(y) => setScrolled(y>48));

  return (
    <motion.header
      initial={{y:-24,opacity:0}}
      animate={{y:0,opacity:1}}
      transition={{duration:0.7,ease:[0.16,1,0.3,1]}}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-400 ${
        scrolled
          ? 'bg-[#09090b]/85 backdrop-blur-xl border-b border-white/[0.05]'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* ── Logo ─────────────────────────────────── */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <motion.div
            whileHover={{rotate:6,scale:1.08}}
            transition={{type:'spring',stiffness:300,damping:18}}
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{background:'linear-gradient(135deg,#14b8a6,#06b6d4)',boxShadow:'0 0 20px rgba(20,184,166,0.3)'}}
          >
            <span className="text-black font-display font-800 text-sm">L</span>
          </motion.div>
          {/* Logo uses Syne */}
          <span className="font-display font-700 text-white text-lg tracking-tight">Launchpad</span>
        </Link>

        {/* ── Center links — DM Sans ────────────────── */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link,i) => (
            <motion.div key={link.label}
              initial={{opacity:0,y:-12}} animate={{opacity:1,y:0}}
              transition={{duration:0.5,delay:0.15+i*0.07,ease:[0.16,1,0.3,1]}}
            >
              <Link href={link.href}
                className="px-4 py-2 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all duration-150"
                style={{fontFamily:'var(--font-sans)'}}
              >{link.label}</Link>
            </motion.div>
          ))}
        </div>

        {/* ── Right side ───────────────────────────── */}
        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <Link href="/dashboard" className="px-4 py-2 text-sm text-zinc-300 hover:text-white transition-colors" style={{fontFamily:'var(--font-sans)'}}>
                Dashboard
              </Link>
              <button onClick={logout} className="px-4 py-2 text-sm text-zinc-500 hover:text-white transition-colors" style={{fontFamily:'var(--font-sans)'}}>
                Logout
              </button>
            </>
          ) : (
            <>
              <a href={`${process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000'}/auth/github`}
                className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors"
                style={{fontFamily:'var(--font-sans)'}}
              >Sign in</a>
              <motion.a
                href={`${process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000'}/auth/github`}
                whileHover={{scale:1.04,y:-1}} whileTap={{scale:0.97}}
                transition={{type:'spring',stiffness:320,damping:20}}
                className="px-4 py-2 text-sm font-medium text-black rounded-xl transition-all"
                style={{background:'linear-gradient(135deg,#14b8a6,#06b6d4)',boxShadow:'0 0 20px rgba(20,184,166,0.2)',fontFamily:'var(--font-sans)'}}
              >Get started</motion.a>
            </>
          )}
        </div>
      </nav>
    </motion.header>
  );
}
