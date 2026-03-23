'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';

const FEATURES = [
  {icon:'⚡',title:'Real-time build logs',body:'Watch every line of your Docker build stream live via WebSocket. No polling, no mystery — full transparency into every step.',tag:'Socket.IO',color:'violet'},
  {icon:'🐳',title:'Smart Dockerfile detection',body:'Bring your own Dockerfile, or let Launchpad detect your stack — Node.js, Next.js, Python — and generate one automatically.',tag:'Docker BuildKit',color:'cyan'},
  {icon:'☁️',title:'Bring your own AWS',body:"Use Launchpad's AWS account or connect your own credentials. Your resources, your billing, your control — from day one.",tag:'IAM · EC2 · S3',color:'orange'},
  {icon:'🔀',title:'GitHub & Google OAuth',body:'Sign in with either provider. Google users can connect GitHub later — both providers link to a single unified profile.',tag:'Passport.js · JWT',color:'blue'},
  {icon:'🌐',title:'Instant subdomains',body:'Every deployment gets a unique subdomain via Route 53. Use the generated URL or point your own domain to the EC2 IP.',tag:'Route 53 · DNS',color:'emerald'},
  {icon:'📊',title:'Deployment history',body:'Complete history of every run — status, build logs, duration, commit SHA. Review, redeploy, or debug at any time.',tag:'MongoDB · Supabase',color:'rose'},
  {icon:'🔒',title:'Free tier first',body:'Designed to run within AWS free tier: t2.micro EC2, S3 standard storage, Route 53 — all well within monthly limits.',tag:'AWS Free Tier',color:'yellow'},
  {icon:'🧑‍💻',title:'Open source · MIT',body:"Self-host it, fork it, extend it. Every service is a standalone class. The code is your documentation — no black boxes.",tag:'MIT License',color:'teal'},
];

const COLOR_MAP: Record<string,{border:string,bg:string,tag:string}> = {
  violet: {border:'rgba(139,92,246,0.25)', bg:'rgba(139,92,246,0.06)', tag:'#8b5cf6'},
  cyan:   {border:'rgba(6,182,212,0.25)',  bg:'rgba(6,182,212,0.06)',  tag:'#06b6d4'},
  orange: {border:'rgba(245,158,11,0.25)', bg:'rgba(245,158,11,0.06)', tag:'#f59e0b'},
  blue:   {border:'rgba(59,130,246,0.25)', bg:'rgba(59,130,246,0.06)', tag:'#3b82f6'},
  emerald:{border:'rgba(16,185,129,0.25)', bg:'rgba(16,185,129,0.06)', tag:'#10b981'},
  rose:   {border:'rgba(244,63,94,0.25)',  bg:'rgba(244,63,94,0.06)',  tag:'#f43f5e'},
  yellow: {border:'rgba(234,179,8,0.25)',  bg:'rgba(234,179,8,0.06)',  tag:'#eab308'},
  teal:   {border:'rgba(20,184,166,0.25)', bg:'rgba(20,184,166,0.06)', tag:'#14b8a6'},
};

export function Features() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref,{once:true,margin:'-60px'});
  const [hovered, setHovered] = useState<number|null>(null);

  return (
    <section id="features" ref={ref} className="relative py-36 px-6">
      {/* Top fade */}
      <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#09090b] to-transparent pointer-events-none"/>

      <div className="max-w-7xl mx-auto">
        {/* ── Header ──────────────────────────────────── */}
        <div className="max-w-2xl mx-auto text-center mb-20">
          <motion.p initial={{opacity:0,y:16}} animate={isInView?{opacity:1,y:0}:{}}
            transition={{duration:0.6}} className="section-label mb-5"
          >Everything included</motion.p>

          <motion.h2 initial={{opacity:0,y:24}} animate={isInView?{opacity:1,y:0}:{}}
            transition={{duration:0.8,delay:0.1,ease:[0.16,1,0.3,1]}}
            className="type-display-section text-[clamp(2.2rem,5vw,4rem)] text-white mb-5"
          >
            Built for developers who{' '}
            <span className="type-serif-accent text-gradient" style={{fontSize:'1.05em'}}>want to understand.</span>
          </motion.h2>

          <motion.p initial={{opacity:0}} animate={isInView?{opacity:1}:{}}
            transition={{duration:0.7,delay:0.25}}
            className="text-zinc-500 text-lg leading-relaxed"
            style={{fontFamily:'var(--font-sans)',fontWeight:300}}
          >
            Every feature is deliberately built so you can read the code and know exactly
            how Docker, AWS and Supabase fit together in production.
          </motion.p>
        </div>

        {/* ── Feature grid ───────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f,i) => {
            const c = COLOR_MAP[f.color];
            return (
              <motion.div key={f.title}
                initial={{opacity:0,y:36}}
                animate={isInView?{opacity:1,y:0}:{}}
                transition={{duration:0.6,delay:i*0.06,ease:[0.16,1,0.3,1]}}
                onHoverStart={()=>setHovered(i)}
                onHoverEnd={()=>setHovered(null)}
                whileHover={{y:-6,transition:{duration:0.22,ease:'easeOut'}}}
                className="relative rounded-2xl p-6 cursor-default overflow-hidden transition-all duration-300"
                style={{
                  background: hovered===i ? c.bg : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${hovered===i ? c.border : 'rgba(255,255,255,0.06)'}`,
                  boxShadow: hovered===i ? `0 0 40px ${c.bg},0 20px 60px rgba(0,0,0,0.2)` : 'none',
                }}
              >
                {/* Ghost icon bg */}
                <div className="absolute -top-3 -right-3 text-7xl opacity-[0.04] select-none pointer-events-none">{f.icon}</div>

                {/* Content */}
                <div className="relative z-10">
                  <motion.div className="text-3xl mb-4"
                    animate={hovered===i?{scale:1.15,rotate:8}:{scale:1,rotate:0}}
                    transition={{duration:0.3,type:'spring'}}
                  >{f.icon}</motion.div>

                  {/* Title — Syne */}
                  <h3 className="font-display font-700 text-sm text-white mb-2 tracking-tight">{f.title}</h3>

                  {/* Body — DM Sans light */}
                  <p className="text-xs text-zinc-500 leading-relaxed mb-4"
                    style={{fontFamily:'var(--font-sans)',fontWeight:300}}
                  >{f.body}</p>

                  {/* Tag — mono */}
                  <span className="type-label transition-colors duration-300"
                    style={{color: hovered===i ? c.tag : 'rgb(63,63,70)'}}
                  >{f.tag}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
