'use client';

import { motion, useInView, useScroll, useTransform, useSpring } from 'framer-motion';
import { useRef } from 'react';

const STEPS = [
  {
    n:'01', title:'Connect GitHub',
    serif:'One login, everything unlocked.',
    body:'Sign in with GitHub or Google. Google users can connect their GitHub account later from the dashboard — both providers merge into a single profile.',
    tech:'OAuth 2.0 · Passport.js · JWT',
    icon:'🐙', accent:'#8b5cf6', glow:'rgba(139,92,246,0.12)',
  },
  {
    n:'02', title:'Select a repository',
    serif:'Your code, your branch.',
    body:'Browse all public and private repos. Pick one, choose a branch, and tell Launchpad what port your app runs on. That\'s it.',
    tech:'GitHub API · Branch detection',
    icon:'📁', accent:'#3b82f6', glow:'rgba(59,130,246,0.12)',
  },
  {
    n:'03', title:'Docker builds it',
    serif:'Zero config. Automatic.',
    body:'Your repo is cloned, the framework is detected, and a Docker image is built layer by layer. Bring your own Dockerfile or we generate one.',
    tech:'Docker BuildKit · Layer caching',
    icon:'🐳', accent:'#06b6d4', glow:'rgba(6,182,212,0.12)',
  },
  {
    n:'04', title:'AWS runs it',
    serif:'Real infrastructure, free tier.',
    body:'A t2.micro EC2 instance spins up via the AWS SDK. The container starts through a UserData script. 750 free hours every month.',
    tech:'EC2 · UserData · Free tier',
    icon:'☁️', accent:'#f59e0b', glow:'rgba(245,158,11,0.12)',
  },
  {
    n:'05', title:'Get your live URL',
    serif:'Yours in under three minutes.',
    body:'Route 53 writes an A-record pointing a subdomain at your EC2 IP. Share it, test it, hook up your own domain — it\'s real.',
    tech:'Route 53 · DNS · HTTPS',
    icon:'🚀', accent:'#14b8a6', glow:'rgba(20,184,166,0.12)',
  },
];

/* ── Animated connecting line ─────────────────────────── */
function ConnectorLine({progress}:{progress:any}) {
  return (
    <div className="hidden lg:block absolute top-[76px] left-[calc(10%+24px)] right-[calc(10%+24px)] h-px overflow-hidden">
      <div className="absolute inset-0" style={{background:'rgba(255,255,255,0.04)'}} />
      <motion.div className="absolute inset-y-0 left-0"
        style={{right:useTransform(progress,v=>`${100-Number(v)*100}%`),background:'linear-gradient(90deg,rgba(20,184,166,0.6),rgba(103,232,249,0.3))'}}
      />
    </div>
  );
}

export function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref,{once:true,margin:'-80px'});
  const {scrollYProgress} = useScroll({target:ref,offset:['start end','end start']});
  const lineProgress = useSpring(useTransform(scrollYProgress,[0.1,0.7],[0,1]),{stiffness:60,damping:20});

  return (
    <section id="how-it-works" ref={ref} className="relative py-36 px-6 overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-40"/>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* ── Section Header ─────────────────────────── */}
        <div className="max-w-2xl mx-auto text-center mb-24">
          <motion.p initial={{opacity:0,y:16}} animate={isInView?{opacity:1,y:0}:{}}
            transition={{duration:0.6,ease:[0.16,1,0.3,1]}}
            className="section-label mb-5"
          >The deployment pipeline</motion.p>

          {/* Syne for "From push" + Serif italic for "to production" */}
          <motion.h2 initial={{opacity:0,y:24}} animate={isInView?{opacity:1,y:0}:{}}
            transition={{duration:0.8,delay:0.1,ease:[0.16,1,0.3,1]}}
            className="type-display-section text-[clamp(2.2rem,5vw,4rem)] text-white mb-5"
          >
            From push{' '}
            <span className="type-serif-accent text-gradient" style={{fontSize:'1.05em'}}>to production</span>
            <br/>in five steps.
          </motion.h2>

          <motion.p initial={{opacity:0}} animate={isInView?{opacity:1}:{}}
            transition={{duration:0.7,delay:0.25}}
            className="text-zinc-500 text-lg font-light leading-relaxed"
            style={{fontFamily:'var(--font-sans)',fontWeight:300}}
          >
            Every step is visible. Watch build logs stream live as your deployment progresses.
          </motion.p>
        </div>

        {/* ── Steps grid ──────────────────────────────── */}
        <div className="relative">
          <ConnectorLine progress={lineProgress} />

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 lg:gap-4">
            {STEPS.map((step,i) => (
              <motion.div key={step.n}
                initial={{opacity:0,y:44}}
                animate={isInView?{opacity:1,y:0}:{}}
                transition={{duration:0.7,delay:i*0.11,ease:[0.16,1,0.3,1]}}
                whileHover={{y:-6,transition:{duration:0.25,ease:'easeOut'}}}
                className="relative group"
              >
                {/* Node dot (desktop) */}
                <div className="hidden lg:flex justify-center mb-8">
                  <motion.div
                    initial={{scale:0}} animate={isInView?{scale:1}:{}}
                    transition={{delay:0.5+i*0.11,type:'spring',stiffness:200}}
                    className="relative w-6 h-6 rounded-full z-10 flex items-center justify-center"
                    style={{border:`2px solid ${step.accent}44`,background:'#09090b'}}
                  >
                    <div className="w-2 h-2 rounded-full" style={{background:step.accent}}/>
                    <motion.div className="absolute inset-0 rounded-full"
                      style={{background:step.glow}}
                      animate={{scale:[1,1.8,1],opacity:[0.8,0,0.8]}}
                      transition={{duration:2.5,repeat:Infinity,delay:i*0.4}}
                    />
                  </motion.div>
                </div>

                {/* Card */}
                <div className="card-glass p-6 h-full relative overflow-hidden"
                  style={{borderColor:`${step.accent}22`}}
                >
                  {/* BG gradient wash */}
                  <div className="absolute inset-0 opacity-30 transition-opacity duration-300 group-hover:opacity-60"
                    style={{background:`radial-gradient(ellipse at top,${step.glow} 0%,transparent 70%)`}}
                  />

                  {/* Big ghost number */}
                  <div className="absolute -top-2 -right-1 font-display font-800 text-[5rem] leading-none select-none pointer-events-none opacity-[0.04]"
                    style={{color:step.accent}}
                  >{step.n}</div>

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <span className="type-label text-zinc-700">{step.n}</span>
                      <motion.span className="text-2xl"
                        animate={{rotate:[0,8,-8,0]}}
                        transition={{duration:3+i*0.5,repeat:Infinity,delay:i*0.6}}
                      >{step.icon}</motion.span>
                    </div>

                    {/* Title — Syne */}
                    <h3 className="font-display font-700 text-lg text-white mb-1 tracking-tight">{step.title}</h3>

                    {/* Serif tagline */}
                    <p className="type-serif-accent mb-3" style={{fontSize:'0.92rem',color:step.accent}}>{step.serif}</p>

                    {/* Body — DM Sans */}
                    <p className="text-sm text-zinc-500 leading-relaxed mb-4" style={{fontFamily:'var(--font-sans)',fontWeight:300}}>{step.body}</p>

                    {/* Tech tag */}
                    <div className="type-label text-zinc-700 border-t border-white/5 pt-4">{step.tech}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom link */}
        <motion.div initial={{opacity:0,y:16}} animate={isInView?{opacity:1,y:0}:{}}
          transition={{duration:0.6,delay:0.9}}
          className="text-center mt-16"
        >
          <p className="text-zinc-600 text-sm mb-3" style={{fontFamily:'var(--font-sans)'}}>
            Curious how the orchestrator works under the hood?
          </p>
          <a href="/docs/deployment" className="text-brand-400 text-sm hover:text-brand-300 transition-colors" style={{fontFamily:'var(--font-mono)'}}>
            → Read the technical deep-dive
          </a>
        </motion.div>
      </div>
    </section>
  );
}
