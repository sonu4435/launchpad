'use client';

import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import Link from 'next/link';

export function DeployDemo() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref,{once:true,margin:'-80px'});
  const {scrollYProgress} = useScroll({target:ref,offset:['start end','end start']});
  const bgScale = useTransform(scrollYProgress,[0,1],[0.8,1.15]);

  return (
    <section ref={ref} className="relative py-40 px-6 overflow-hidden">
      {/* Large animated glow */}
      <motion.div style={{scale:bgScale}}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <div className="w-[900px] h-[500px] rounded-full"
          style={{background:'radial-gradient(ellipse,rgba(20,184,166,0.14) 0%,transparent 65%)',filter:'blur(80px)'}}
        />
      </motion.div>

      {/* Animated ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <motion.div className="w-[700px] h-[700px] rounded-full"
          style={{border:'1px solid rgba(20,184,166,0.06)'}}
          animate={{scale:[1,1.05,1],opacity:[0.5,1,0.5]}}
          transition={{duration:5,repeat:Infinity,ease:'easeInOut'}}
        />
        <motion.div className="absolute inset-8 rounded-full"
          style={{border:'1px solid rgba(20,184,166,0.04)'}}
          animate={{scale:[1,1.08,1],opacity:[0.3,0.8,0.3]}}
          transition={{duration:7,repeat:Infinity,ease:'easeInOut',delay:1}}
        />
      </div>

      <div className="max-w-4xl mx-auto relative z-10 text-center">
        <motion.div initial={{opacity:0,y:30}} animate={isInView?{opacity:1,y:0}:{}}
          transition={{duration:0.8,ease:[0.16,1,0.3,1]}}
        >
          <motion.p className="section-label mb-8"
            initial={{opacity:0}} animate={isInView?{opacity:1}:{}} transition={{duration:0.6,delay:0.1}}
          >
            Ready when you are
          </motion.p>

          {/* Big headline — mixed typography */}
          <h2 className="text-white mb-8">
            {/* Syne line 1 */}
            <span className="type-display-section block text-[clamp(2.8rem,7vw,6.5rem)] leading-none mb-2">
              Your next project
            </span>
            {/* Serif italic accent line 2 */}
            <span className="type-serif-accent text-gradient block"
              style={{fontSize:'clamp(2.8rem,7vw,6.5rem)',lineHeight:'1.0'}}
            >
              deserves a live URL.
            </span>
          </h2>

          <motion.p initial={{opacity:0,y:16}} animate={isInView?{opacity:1,y:0}:{}}
            transition={{duration:0.7,delay:0.35}}
            className="text-zinc-400 text-xl max-w-xl mx-auto mb-12 leading-relaxed"
            style={{fontFamily:'var(--font-sans)',fontWeight:300}}
          >
            Stop letting side projects die in localhost. Launchpad makes deployment
            as natural as{' '}
            <code className="font-mono text-brand-400 bg-surface-2 px-2 py-0.5 rounded text-base not-italic">
              git push
            </code>.
          </motion.p>

          {/* CTAs */}
          <motion.div initial={{opacity:0,y:20}} animate={isInView?{opacity:1,y:0}:{}}
            transition={{duration:0.7,delay:0.5}}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <motion.a
              href={`${process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000'}/auth/github`}
              whileHover={{scale:1.04,y:-3}}
              whileTap={{scale:0.97}}
              transition={{type:'spring',stiffness:300,damping:18}}
              className="relative overflow-hidden w-full sm:w-auto px-10 py-5 rounded-2xl text-black font-display font-700 text-lg"
              style={{background:'linear-gradient(135deg,#14b8a6,#06b6d4)',boxShadow:'0 0 50px rgba(20,184,166,0.35),0 8px 40px rgba(0,0,0,0.4)'}}
            >
              <motion.div className="absolute inset-0 -skew-x-12 bg-white/20"
                initial={{x:'-130%'}} whileHover={{x:'210%'}} transition={{duration:0.6,ease:'easeInOut'}}
              />
              <span className="relative">Start deploying — it's free</span>
            </motion.a>

            <motion.div whileHover={{scale:1.02}} whileTap={{scale:0.98}}>
              <Link href="/docs"
                className="flex items-center gap-2 w-full sm:w-auto px-10 py-5 rounded-2xl font-medium text-lg text-zinc-300 hover:text-white transition-colors"
                style={{border:'1px solid rgba(255,255,255,0.09)',background:'rgba(255,255,255,0.03)',backdropFilter:'blur(10px)'}}
              >
                Read the docs <span className="text-zinc-600">↗</span>
              </Link>
            </motion.div>
          </motion.div>

          <motion.p initial={{opacity:0}} animate={isInView?{opacity:1}:{}} transition={{duration:0.6,delay:0.8}}
            className="type-label text-zinc-700 mt-8"
          >
            Free · Open-source · Self-hostable · MIT License
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
