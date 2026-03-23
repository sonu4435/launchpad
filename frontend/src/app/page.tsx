import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/landing/Hero';
import { LogoScroll } from '@/components/landing/LogoScroll';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Features } from '@/components/landing/Features';
import { TechStack } from '@/components/landing/TechStack';
import { DeployDemo } from '@/components/landing/DeployDemo';
import { Footer } from '@/components/layout/Footer';

export default function LandingPage() {
  return (
    <main className="relative bg-[#09090b] overflow-hidden">
      <Navbar />
      <Hero />
      <LogoScroll />
      <HowItWorks />
      <Features />
      <TechStack />
      <DeployDemo />
      <Footer />
    </main>
  );
}
