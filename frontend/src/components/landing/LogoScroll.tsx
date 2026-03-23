'use client';
import { motion } from 'framer-motion';

const ITEMS = [
  {label:'Docker',      icon:'🐳'},
  {label:'AWS EC2',     icon:'⚡'},
  {label:'S3',          icon:'🪣'},
  {label:'Route 53',    icon:'🌐'},
  {label:'GitHub',      icon:'🐙'},
  {label:'Next.js',     icon:'▲'},
  {label:'MongoDB',     icon:'🍃'},
  {label:'Supabase',    icon:'🔋'},
  {label:'Socket.IO',   icon:'🔌'},
  {label:'Node.js',     icon:'💚'},
  {label:'TypeScript',  icon:'🔷'},
  {label:'Framer',      icon:'🎭'},
  // duplicate for seamless loop
  {label:'Docker',      icon:'🐳'},
  {label:'AWS EC2',     icon:'⚡'},
  {label:'S3',          icon:'🪣'},
  {label:'Route 53',    icon:'🌐'},
  {label:'GitHub',      icon:'🐙'},
  {label:'Next.js',     icon:'▲'},
  {label:'MongoDB',     icon:'🍃'},
  {label:'Supabase',    icon:'🔋'},
  {label:'Socket.IO',   icon:'🔌'},
  {label:'Node.js',     icon:'💚'},
  {label:'TypeScript',  icon:'🔷'},
  {label:'Framer',      icon:'🎭'},
];

export function LogoScroll() {
  return (
    <section className="relative py-14 border-y border-white/[0.05] overflow-hidden">
      {/* Fade masks */}
      <div className="absolute left-0 inset-y-0 w-32 bg-gradient-to-r from-[#09090b] to-transparent z-10 pointer-events-none"/>
      <div className="absolute right-0 inset-y-0 w-32 bg-gradient-to-l from-[#09090b] to-transparent z-10 pointer-events-none"/>

      {/* Label */}
      <motion.p
        initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}}
        className="type-label text-zinc-700 text-center mb-6"
      >
        Powered by these technologies
      </motion.p>

      {/* Track */}
      <div className="flex overflow-hidden">
        <motion.div className="flex gap-5 shrink-0"
          animate={{x:['0%','-50%']}}
          transition={{duration:28,repeat:Infinity,ease:'linear'}}
        >
          {ITEMS.map((item,i) => (
            <div key={i}
              className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl shrink-0"
              style={{border:'1px solid rgba(255,255,255,0.055)',background:'rgba(255,255,255,0.02)'}}
            >
              <span className="text-sm">{item.icon}</span>
              <span className="text-sm font-medium text-zinc-500 whitespace-nowrap" style={{fontFamily:'var(--font-sans)'}}>{item.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
