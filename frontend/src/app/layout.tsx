import type { Metadata } from 'next';
import { Syne, DM_Sans, JetBrains_Mono, Instrument_Serif } from 'next/font/google';
import '@/styles/globals.css';
import { AuthProvider } from '@/components/layout/AuthProvider';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  variable: '--font-serif',
  weight: ['400'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '600'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['300', '400', '500'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Launchpad — Deploy Anything to AWS with Docker',
    template: '%s | Launchpad',
  },
  description:
    'Open-source deployment platform. Connect GitHub, build with Docker, deploy to AWS. Get a live URL in minutes.',
  keywords: ['deployment', 'docker', 'aws', 'github', 'devops', 'paas'],
  openGraph: {
    title: 'Launchpad',
    description: 'Deploy anything to AWS with Docker',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${instrumentSerif.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
