import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-syne)', 'system-ui', 'sans-serif'],
        serif:   ['var(--font-serif)', 'Georgia', 'serif'],
        sans:    ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono:    ['var(--font-mono)', 'monospace'],
      },
      fontWeight: { '300':'300','400':'400','500':'500','600':'600','700':'700','800':'800' },
      fontSize: {
        '2xs': ['0.65rem',  { lineHeight: '1rem' }],
        'xs':  ['0.75rem',  { lineHeight: '1rem' }],
        'fluid-hero': ['clamp(3.5rem,8vw,7.5rem)', { lineHeight: '0.92', letterSpacing: '-0.03em' }],
        'fluid-h2':   ['clamp(2rem,4.5vw,4rem)',    { lineHeight: '1.05', letterSpacing: '-0.025em' }],
        'fluid-h3':   ['clamp(1.4rem,2.5vw,2rem)',  { lineHeight: '1.2',  letterSpacing: '-0.015em' }],
      },
      colors: {
        brand: { 100:'#ccfbf1', 200:'#99f6e4', 300:'#5eead4', 400:'#2dd4bf', 500:'#14b8a6', 600:'#0d9488', 700:'#0f766e', 800:'#115e59', 900:'#134e4a' },
        surface: { 0:'#09090b', 1:'#0f0f12', 2:'#18181b', 3:'#27272a', 4:'#3f3f46', 5:'#52525b' },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      animation: {
        'float':          'float-y 6s ease-in-out infinite',
        'spin-slow':      'spin-slow 12s linear infinite',
        'text-shimmer':   'text-shimmer 4s linear infinite',
        'scan':           'scan-line 4s linear infinite',
      },
      keyframes: {
        'float-y':     { '0%,100%':{transform:'translateY(0)'},    '50%':{transform:'translateY(-14px)'} },
        'spin-slow':   { to:{transform:'rotate(360deg)'} },
        'text-shimmer':{ '0%':{backgroundPosition:'200% center'}, '100%':{backgroundPosition:'-200% center'} },
        'scan-line':   { '0%':{transform:'translateY(-100%)'},     '100%':{transform:'translateY(100vh)'} },
      },
      transitionTimingFunction: {
        expo:   'cubic-bezier(0.16,1,0.3,1)',
        spring: 'cubic-bezier(0.175,0.885,0.32,1.275)',
      },
      typography: (theme: any) => ({
        docs: {
          css: {
            '--tw-prose-body':      theme('colors.zinc.300'),
            '--tw-prose-headings':  theme('colors.white'),
            '--tw-prose-links':     theme('colors.brand.400'),
            '--tw-prose-bold':      theme('colors.white'),
            '--tw-prose-code':      theme('colors.brand.300'),
            '--tw-prose-pre-bg':    theme('colors.surface.2'),
            '--tw-prose-quotes':    theme('colors.zinc.400'),
            '--tw-prose-quote-borders': theme('colors.brand.500'),
            'code::before':{ content:'""' },
            'code::after': { content:'""' },
            'code': { backgroundColor:theme('colors.surface.3'), padding:'0.15em 0.4em', borderRadius:'0.25rem', fontWeight:'400', fontFamily:'var(--font-mono)' },
            'h1,h2': { fontFamily:'var(--font-syne)', fontWeight:'800' },
            'h3,h4': { fontFamily:'var(--font-sans)', fontWeight:'600' },
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
