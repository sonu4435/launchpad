'use client';

import {
  motion, useScroll, useTransform, useMotionValue,
  useSpring, AnimatePresence,
} from 'framer-motion';
import { useRef, useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

/* ─────────────────────────────────────────────────────────
   PARTICLE / CONSTELLATION CANVAS
───────────────────────────────────────────────────────── */
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let raf: number, W = 0, H = 0;
    let mx = -9999, my = -9999;
    interface P { x:number;y:number;vx:number;vy:number;size:number;alpha:number;pulse:number;ps:number; }
    let pts: P[] = [];
    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      const n = Math.floor(W * H / 13000);
      pts = Array.from({ length: n }, () => ({
        x: Math.random()*W, y: Math.random()*H,
        vx:(Math.random()-0.5)*0.14, vy:(Math.random()-0.5)*0.14,
        size: Math.random()*1.4+0.3, alpha: Math.random()*0.3+0.08,
        pulse: Math.random()*Math.PI*2, ps: 0.008+Math.random()*0.012,
      }));
    };
    const tick = () => {
      ctx.clearRect(0,0,W,H);
      for (let i=0;i<pts.length;i++) for (let j=i+1;j<pts.length;j++) {
        const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y, d=Math.sqrt(dx*dx+dy*dy);
        if (d<115) { ctx.beginPath(); ctx.strokeStyle=`rgba(20,184,166,${0.06*(1-d/115)})`; ctx.lineWidth=0.45; ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y); ctx.stroke(); }
      }
      pts.forEach(p => {
        p.pulse+=p.ps;
        const ddx=p.x-mx, ddy=p.y-my, dd=Math.sqrt(ddx*ddx+ddy*ddy);
        if (dd<140) { const f=(1-dd/140)*0.6; p.vx+=(ddx/dd)*f; p.vy+=(ddy/dd)*f; }
        p.x+=p.vx; p.y+=p.vy; p.vx*=0.992; p.vy*=0.992;
        if (p.x<0) p.x=W; if (p.x>W) p.x=0;
        if (p.y<0) p.y=H; if (p.y>H) p.y=0;
        const a=p.alpha*(0.6+0.4*Math.sin(p.pulse));
        ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
        ctx.fillStyle=`rgba(20,184,166,${a})`; ctx.fill();
      });
      raf = requestAnimationFrame(tick);
    };
    const mm = (e:MouseEvent) => { mx=e.clientX; my=e.clientY; };
    window.addEventListener('resize',resize); window.addEventListener('mousemove',mm);
    resize(); tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize',resize); window.removeEventListener('mousemove',mm); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" style={{opacity:0.7}} />;
}

/* ─────────────────────────────────────────────────────────
   CUSTOM MAGNETIC CURSOR
───────────────────────────────────────────────────────── */
function MagneticCursor() {
  const cx = useMotionValue(-200); const cy = useMotionValue(-200);
  const sx = useSpring(cx,{stiffness:65,damping:14,mass:0.35});
  const sy = useSpring(cy,{stiffness:65,damping:14,mass:0.35});
  const [big,setBig] = useState(false);
  useEffect(() => {
    const mv=(e:MouseEvent)=>{ cx.set(e.clientX-10); cy.set(e.clientY-10); };
    const over=(e:MouseEvent)=>{ if((e.target as Element).closest('a,button')) setBig(true); };
    const out=(e:MouseEvent)=>{ if((e.target as Element).closest('a,button')) setBig(false); };
    window.addEventListener('mousemove',mv);
    window.addEventListener('mouseover',over);
    window.addEventListener('mouseout',out);
    return ()=>{ window.removeEventListener('mousemove',mv); window.removeEventListener('mouseover',over); window.removeEventListener('mouseout',out); };
  },[cx,cy]);
  return (
    <motion.div style={{x:sx,y:sy}}
      animate={{scale:big?2.6:1,opacity:big?0.4:0.18}}
      transition={{scale:{type:'spring',stiffness:230,damping:22}}}
      className="fixed top-0 left-0 w-5 h-5 rounded-full bg-brand-400 pointer-events-none z-[9999] mix-blend-screen hidden lg:block"
    />
  );
}

/* ─────────────────────────────────────────────────────────
   SPLIT WORD REVEAL (3D perspective flip per word)
───────────────────────────────────────────────────────── */
function WordReveal({text,className,delay=0,italic=false}:{text:string;className?:string;delay?:number;italic?:boolean}) {
  return (
    <span className={className} aria-label={text} style={{perspective:'700px'}}>
      {text.split(' ').map((w,i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.2em] last:mr-0">
          <motion.span
            className={`inline-block ${italic?'font-serif':''}`}
            initial={{y:'110%',opacity:0,rotateX:40}}
            animate={{y:'0%',opacity:1,rotateX:0}}
            transition={{duration:0.85,delay:delay+i*0.095,ease:[0.16,1,0.3,1]}}
          >{w}</motion.span>
        </span>
      ))}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────
   CHARACTER STAGGER (for accent labels)
───────────────────────────────────────────────────────── */
function CharReveal({text,className,delay=0}:{text:string;className?:string;delay?:number}) {
  return (
    <span className={className} aria-label={text}>
      {text.split('').map((ch,i) => (
        <motion.span key={i} className="inline-block"
          style={{marginRight:ch===' '?'0.2em':undefined}}
          initial={{opacity:0,y:14}}
          animate={{opacity:1,y:0}}
          transition={{duration:0.38,delay:delay+i*0.025,ease:[0.16,1,0.3,1]}}
        >{ch}</motion.span>
      ))}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────
   TERMINAL LINES
───────────────────────────────────────────────────────── */
const LINES = [
  {t:'$ git push origin main',             c:'text-zinc-500', d:0},
  {t:'↗  Launchpad build triggered',       c:'text-brand-400',d:0.55},
  {t:'⟳  Cloning repository... done',      c:'text-zinc-300', d:1.0},
  {t:'⟳  Detecting stack → Next.js 14',    c:'text-zinc-400', d:1.55},
  {t:'⟳  Building Docker image',           c:'text-zinc-300', d:2.0},
  {t:'   [████████████████████] 100%',      c:'text-zinc-600', d:2.45},
  {t:'✓  Image built  — 38s',              c:'text-emerald-400',d:2.85},
  {t:'⟳  Pushing to registry...',          c:'text-zinc-300', d:3.3},
  {t:'⟳  EC2 t2.micro provisioning...',    c:'text-zinc-300', d:3.8},
  {t:'✓  Container live — port 80',        c:'text-emerald-400',d:4.35},
  {t:'⟳  Route 53 A-record created',       c:'text-zinc-300', d:4.85},
  {t:'',                                   c:'',               d:5.25},
  {t:'🚀 https://my-app-a4f91.launchpad.app', c:'text-brand-300 font-medium', d:5.45},
];

const CHIPS = [
  {label:'Docker',   icon:'🐳',angle:342,r:390},
  {label:'AWS EC2',  icon:'⚡',angle:58, r:380},
  {label:'Route 53', icon:'🌐',angle:128,r:395},
  {label:'Supabase', icon:'🔋',angle:202,r:385},
  {label:'GitHub',   icon:'🐙',angle:275,r:390},
];

function GithubIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────
   HERO EXPORT
───────────────────────────────────────────────────────── */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start','end start'] });
  const contentY   = useTransform(scrollYProgress,[0,1],[0,130]);
  const contentOp  = useTransform(scrollYProgress,[0,0.55],[1,0]);
  const contentSc  = useTransform(scrollYProgress,[0,0.55],[1,0.91]);

  return (
    <>
      <MagneticCursor />

      <section ref={sectionRef}
        className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-24 pb-20 overflow-hidden"
      >
        {/* Canvas */}
        <ParticleCanvas />

        {/* Grid */}
        <div className="absolute inset-0 bg-grid" />

        {/* Radial brand glow */}
        <div className="absolute inset-0 bg-radial-brand" />

        {/* Moving orb 1 */}
        <motion.div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{background:'radial-gradient(circle,rgba(20,184,166,0.07) 0%,transparent 70%)',filter:'blur(50px)'}}
          animate={{scale:[1,1.18,1],x:[0,30,0],y:[0,-25,0]}}
          transition={{duration:9,repeat:Infinity,ease:'easeInOut'}}
        />
        {/* Moving orb 2 */}
        <motion.div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] rounded-full pointer-events-none"
          style={{background:'radial-gradient(circle,rgba(103,232,249,0.05) 0%,transparent 70%)',filter:'blur(70px)'}}
          animate={{scale:[1,1.25,1],x:[0,-30,0],y:[0,25,0]}}
          transition={{duration:11,repeat:Infinity,ease:'easeInOut',delay:2.5}}
        />

        {/* Scan line — adds depth */}
        <motion.div className="absolute inset-x-0 h-px pointer-events-none z-10"
          style={{background:'linear-gradient(90deg,transparent 0%,rgba(20,184,166,0.25) 50%,transparent 100%)'}}
          animate={{top:['0%','100%']}}
          transition={{duration:7,repeat:Infinity,ease:'linear',repeatDelay:4}}
        />

        {/* ── Main content ───────────────────────────────── */}
        <motion.div style={{y:contentY,opacity:contentOp,scale:contentSc}}
          className="relative z-20 flex flex-col items-center text-center max-w-5xl mx-auto w-full"
        >
          {/* Badge */}
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.1,ease:[0.16,1,0.3,1]}}
            className="badge badge-brand mb-8"
          >
            <motion.span className="w-1.5 h-1.5 rounded-full bg-brand-400"
              animate={{opacity:[1,0.3,1],scale:[1,0.7,1]}}
              transition={{duration:2,repeat:Infinity}}
            />
            Open-source · AWS free tier · Docker-powered
          </motion.div>

          {/* ── HEADLINE — layered typography ─────────────── */}
          {/* Line 1: Syne 800 — functional word */}
          <h1 className="type-display-hero text-[clamp(3.6rem,8.5vw,8rem)] text-white mb-0 select-none">
            <WordReveal text="Deploy anything." delay={0.15} />
          </h1>

          {/* Line 2: Instrument Serif italic — emotional accent */}
          <div className="type-serif-accent text-[clamp(3rem,7.5vw,7rem)] text-gradient leading-none mb-0 mt-[-0.08em] select-none"
            style={{perspective:'700px'}}
          >
            <motion.span className="inline-block"
              initial={{opacity:0,y:60,rotateX:25}}
              animate={{opacity:1,y:0,rotateX:0}}
              transition={{duration:1,delay:0.55,ease:[0.16,1,0.3,1]}}
            >
              Instantly.
            </motion.span>
          </div>

          {/* Subline — DM Sans, light weight, restrained */}
          <motion.p initial={{opacity:0,y:22}} animate={{opacity:1,y:0}}
            transition={{duration:0.8,delay:0.85,ease:[0.16,1,0.3,1]}}
            className="mt-7 max-w-xl text-zinc-400 text-lg leading-relaxed font-light"
            style={{fontFamily:'var(--font-sans)',fontWeight:300}}
          >
            Push to GitHub. Launchpad builds a{' '}
            <span className="text-zinc-200 font-medium">Docker image</span>,
            deploys to{' '}
            <span className="text-zinc-200 font-medium">AWS EC2</span>,
            and hands you a{' '}
            <span className="text-zinc-200 font-medium">live URL</span>
            {' '}— in under three minutes.
          </motion.p>

          {/* ── CTAs ───────────────────────────────────── */}
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
            transition={{duration:0.7,delay:1.1,ease:[0.16,1,0.3,1]}}
            className="flex flex-col sm:flex-row gap-4 mt-10 mb-16"
          >
            <motion.a
              href={`${process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000'}/auth/github`}
              whileHover={{scale:1.035,y:-3}}
              whileTap={{scale:0.97}}
              transition={{type:'spring',stiffness:320,damping:20}}
              className="relative group flex items-center gap-2.5 px-8 py-4 rounded-2xl text-black font-display font-700 text-base overflow-hidden"
              style={{background:'linear-gradient(135deg,#14b8a6,#06b6d4)',boxShadow:'0 0 40px rgba(20,184,166,0.35),0 8px 32px rgba(0,0,0,.4)'}}
            >
              <motion.div className="absolute inset-0 -skew-x-12 bg-white/20"
                initial={{x:'-120%'}} whileHover={{x:'200%'}}
                transition={{duration:0.55,ease:'easeInOut'}}
              />
              <GithubIcon />
              <span className="relative z-10">Deploy with GitHub</span>
              <motion.span className="relative z-10 text-black/60" animate={{x:[0,4,0]}} transition={{duration:1.6,repeat:Infinity}}>→</motion.span>
            </motion.a>

            <motion.div whileHover={{scale:1.02}} whileTap={{scale:0.98}}>
              <Link href="/docs"
                className="flex items-center gap-2 px-8 py-4 rounded-2xl font-medium text-base text-zinc-300 hover:text-white transition-colors"
                style={{border:'1px solid rgba(255,255,255,0.09)',background:'rgba(255,255,255,0.03)',backdropFilter:'blur(10px)'}}
              >
                Read the docs <span className="text-zinc-600">↗</span>
              </Link>
            </motion.div>
          </motion.div>

          {/* ── Terminal ────────────────────────────────── */}
          <motion.div
            initial={{opacity:0,y:55,scale:0.94,rotateX:10}}
            animate={{opacity:1,y:0,scale:1,rotateX:0}}
            transition={{duration:1.05,delay:1.3,ease:[0.16,1,0.3,1]}}
            className="w-full max-w-2xl perspective-1000"
          >
            <div className="rule-brand mx-12 mb-px" />
            <div className="terminal" style={{boxShadow:'0 40px 100px rgba(0,0,0,.7),0 0 60px rgba(20,184,166,.07)'}}>
              <div className="terminal-header">
                <div className="terminal-dot bg-[#ff5f57]"/>
                <div className="terminal-dot bg-[#febc2e]"/>
                <div className="terminal-dot bg-[#28c840]"/>
                <div className="flex-1 flex items-center justify-center">
                  <span className="text-zinc-600 text-xs font-mono tracking-widest">launchpad — build pipeline</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <motion.div className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                    animate={{opacity:[1,0.3,1]}} transition={{duration:1.8,repeat:Infinity}}/>
                  <span className="text-zinc-600 text-[10px] font-mono">LIVE</span>
                </div>
              </div>
              <div className="p-5 space-y-[4px] text-left min-h-[220px]">
                {LINES.map((line,i) => (
                  <motion.div key={i}
                    initial={{opacity:0,x:-12}}
                    animate={{opacity:1,x:0}}
                    transition={{duration:0.32,delay:1.85+line.d,ease:[0.16,1,0.3,1]}}
                    className={`font-mono text-[12.5px] leading-relaxed tracking-wide ${line.c}`}
                  >{line.t||'\u00A0'}</motion.div>
                ))}
                <motion.div animate={{opacity:[1,0]}} transition={{duration:0.7,repeat:Infinity}}
                  className="inline-block w-[7px] h-[14px] bg-brand-400 ml-0.5 mt-1"/>
              </div>
            </div>
            <div className="rule-brand mx-12 mt-px" />
          </motion.div>

          {/* ── Stats row ───────────────────────────────── */}
          <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:1,delay:2.2}}
            className="grid grid-cols-2 sm:grid-cols-4 gap-x-12 gap-y-6 mt-16 text-center"
          >
            {[
              {val:'< 3',   unit:'min',   label:'avg. deploy'},
              {val:'100',   unit:'%',     label:'free tier AWS'},
              {val:'MIT',   unit:'',      label:'open source'},
              {val:'0',     unit:' YAML', label:'config needed'},
            ].map((s,i) => (
              <motion.div key={s.label}
                initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
                transition={{duration:0.6,delay:2.3+i*0.1}}
                className="flex flex-col items-center gap-1"
              >
                <div className="font-display text-3xl font-800 text-white tabular-nums leading-none">
                  {s.val}<span className="text-brand-400 text-xl">{s.unit}</span>
                </div>
                <div className="type-label text-zinc-600">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Floating tech chips */}
        {CHIPS.map((chip,i) => {
          const rad = chip.angle * Math.PI/180;
          return (
            <motion.div key={chip.label}
              className="absolute top-1/2 left-1/2 pointer-events-none hidden xl:flex"
              initial={{opacity:0,scale:0}}
              animate={{opacity:1,scale:1}}
              transition={{duration:0.7,delay:2.1+i*0.15,type:'spring',stiffness:140}}
              style={{marginLeft:Math.cos(rad)*chip.r,marginTop:Math.sin(rad)*chip.r}}
            >
              <motion.div
                animate={{y:[0,-12,0],rotate:[0,2,-2,0]}}
                transition={{duration:4.2+i*0.7,repeat:Infinity,ease:'easeInOut',delay:i*0.45}}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-zinc-400"
                style={{background:'rgba(15,15,18,0.88)',border:'1px solid rgba(255,255,255,0.07)',backdropFilter:'blur(14px)'}}
              >
                <span className="text-base">{chip.icon}</span>
                {chip.label}
              </motion.div>
            </motion.div>
          );
        })}

        {/* Scroll indicator */}
        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:3.2}}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-20"
        >
          <span className="type-label text-zinc-700">Scroll to explore</span>
          <div className="relative w-px h-10 overflow-hidden">
            <div className="absolute inset-0 bg-zinc-800"/>
            <motion.div className="absolute inset-x-0 bg-gradient-to-b from-brand-500 to-transparent"
              animate={{top:['-100%','100%']}}
              transition={{duration:1.7,repeat:Infinity,ease:'easeInOut'}}
              style={{height:'60%'}}
            />
          </div>
        </motion.div>
      </section>
    </>
  );
}
