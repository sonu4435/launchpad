'use client';

import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';

const LAYERS = [
  {
    name:'Frontend', icon:'🖥', accent:'#8b5cf6',
    items:[
      {name:'Next.js 14',    desc:'App Router · RSC · TypeScript'},
      {name:'Framer Motion', desc:'Scroll · Gestures · Spring physics'},
      {name:'Tailwind CSS',  desc:'Utility-first · Dark theme'},
      {name:'Zustand',       desc:'Auth & UI state management'},
    ],
  },
  {
    name:'Backend', icon:'⚙️', accent:'#3b82f6',
    items:[
      {name:'Express.js', desc:'REST API · Middleware · WebSocket'},
      {name:'Passport.js',desc:'GitHub · Google OAuth strategies'},
      {name:'Socket.IO',  desc:'Real-time deployment logs'},
      {name:'JWT',        desc:'Stateless auth · 7-day expiry'},
    ],
  },
  {
    name:'Databases', icon:'🗄', accent:'#10b981',
    items:[
      {name:'MongoDB',  desc:'Users · Deployments · Logs'},
      {name:'Supabase', desc:'Auth sessions · Real-time · Storage'},
    ],
  },
  {
    name:'Infrastructure', icon:'☁️', accent:'#f59e0b',
    items:[
      {name:'Docker',     desc:'Build · Push · Run containers'},
      {name:'AWS EC2',    desc:'t2.micro · Free tier · UserData'},
      {name:'AWS S3',     desc:'Build artifacts · Static assets'},
      {name:'Route 53',   desc:'DNS · Subdomains · A-records'},
    ],
  },
];

const FLOW = [
  {label:'GitHub Repo',  color:'rgba(139,92,246,0.15)', border:'rgba(139,92,246,0.3)', text:'#c4b5fd'},
  {label:'Git Clone',    color:'rgba(59,130,246,0.12)', border:'rgba(59,130,246,0.3)', text:'#93c5fd'},
  {label:'docker build', color:'rgba(6,182,212,0.12)',  border:'rgba(6,182,212,0.3)',  text:'#67e8f9'},
  {label:'docker push',  color:'rgba(6,182,212,0.10)',  border:'rgba(6,182,212,0.25)', text:'#67e8f9'},
  {label:'EC2 launch',   color:'rgba(245,158,11,0.12)', border:'rgba(245,158,11,0.3)', text:'#fcd34d'},
  {label:'Route 53',     color:'rgba(245,158,11,0.10)', border:'rgba(245,158,11,0.25)','text':'#fcd34d'},
  {label:'🚀 Live URL',  color:'rgba(20,184,166,0.12)', border:'rgba(20,184,166,0.4)', text:'#5eead4'},
];

export function TechStack() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref,{once:true,margin:'-60px'});
  const [active, setActive] = useState<string|null>(null);
  const {scrollYProgress} = useScroll({target:ref,offset:['start end','end start']});
  const bgY = useTransform(scrollYProgress,[0,1],['-5%','5%']);

  return (
    <section id="tech" ref={ref} className="relative py-36 px-6 overflow-hidden">
      {/* Parallax glow sphere */}
      <motion.div style={{y:bgY}}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] rounded-full pointer-events-none"
        style={{background:'radial-gradient(ellipse,rgba(20,184,166,0.08) 0%,transparent 65%)',filter:'blur(80px)',y:bgY as any}}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* ── Header ─────────────────────────────────── */}
        <div className="max-w-2xl mx-auto text-center mb-20">
          <motion.p initial={{opacity:0,y:16}} animate={isInView?{opacity:1,y:0}:{}} transition={{duration:0.6}} className="section-label mb-5">
            Technology choices
          </motion.p>
          <motion.h2 initial={{opacity:0,y:24}} animate={isInView?{opacity:1,y:0}:{}}
            transition={{duration:0.8,delay:0.1,ease:[0.16,1,0.3,1]}}
            className="type-display-section text-[clamp(2.2rem,5vw,4rem)] text-white mb-5"
          >
            No magic.{' '}
            <span className="type-serif-accent text-gradient" style={{fontSize:'1.05em'}}>Just the right tools.</span>
          </motion.h2>
          <motion.p initial={{opacity:0}} animate={isInView?{opacity:1}:{}} transition={{duration:0.7,delay:0.25}}
            className="text-zinc-500 text-lg leading-relaxed" style={{fontFamily:'var(--font-sans)',fontWeight:300}}
          >
            Each technology was chosen deliberately. The documentation explains why —
            so you understand the tradeoffs, not just the code.
          </motion.p>
        </div>

        {/* ── Layer cards ─────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {LAYERS.map((layer,i) => (
            <motion.div key={layer.name}
              initial={{opacity:0,y:30}} animate={isInView?{opacity:1,y:0}:{}}
              transition={{duration:0.6,delay:i*0.1,ease:[0.16,1,0.3,1]}}
              onHoverStart={()=>setActive(layer.name)}
              onHoverEnd={()=>setActive(null)}
              whileHover={{y:-5,transition:{duration:0.22}}}
              className="relative rounded-2xl p-6 overflow-hidden cursor-default"
              style={{
                background: active===layer.name ? `${layer.accent}0d` : 'rgba(255,255,255,0.025)',
                border: `1px solid ${active===layer.name ? layer.accent+'44' : 'rgba(255,255,255,0.07)'}`,
                transition: 'all 0.3s',
              }}
            >
              {/* Corner glow */}
              <motion.div className="absolute -top-8 -right-8 w-24 h-24 rounded-full pointer-events-none"
                style={{background:layer.accent+'20',filter:'blur(20px)'}}
                animate={active===layer.name?{scale:2,opacity:1}:{scale:1,opacity:0}}
                transition={{duration:0.4}}
              />

              <div className="flex items-center gap-2 mb-5">
                <motion.div className="w-2 h-2 rounded-full" style={{background:layer.accent}}
                  animate={active===layer.name?{scale:1.5}:{scale:1}} transition={{duration:0.3}}
                />
                <span className="type-label text-zinc-500">{layer.name}</span>
              </div>

              <div className="space-y-3">
                {layer.items.map(item => (
                  <div key={item.name}>
                    <div className="text-sm font-medium text-white" style={{fontFamily:'var(--font-sans)'}}>{item.name}</div>
                    <div className="text-xs text-zinc-600 mt-0.5" style={{fontFamily:'var(--font-sans)',fontWeight:300}}>{item.desc}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Flow diagram ────────────────────────────── */}
        <motion.div initial={{opacity:0,y:30}} animate={isInView?{opacity:1,y:0}:{}}
          transition={{duration:0.7,delay:0.55}}
          className="rounded-2xl p-8 overflow-x-auto"
          style={{background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)'}}
        >
          <p className="type-label text-zinc-700 mb-7 text-center">Deployment flow</p>
          <div className="flex items-center justify-center gap-2 min-w-max mx-auto flex-wrap gap-y-3">
            {FLOW.map((node,i) => (
              <motion.div key={node.label} className="flex items-center gap-2"
                initial={{opacity:0,x:-10}} animate={isInView?{opacity:1,x:0}:{}}
                transition={{duration:0.4,delay:0.7+i*0.08,ease:[0.16,1,0.3,1]}}
              >
                <motion.div
                  whileHover={{scale:1.08,transition:{duration:0.2}}}
                  className="px-4 py-2 rounded-xl text-sm font-mono font-medium cursor-default"
                  style={{background:node.color,border:`1px solid ${node.border}`,color:node.text}}
                >{node.label}</motion.div>
                {i < FLOW.length-1 && (
                  <span className="text-zinc-700 text-lg select-none">→</span>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
