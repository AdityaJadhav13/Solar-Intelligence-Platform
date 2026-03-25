import Navbar           from '@/components/sections/Navbar';
import Hero             from '@/components/sections/Hero';
import ProblemStatement from '@/components/sections/ProblemStatement';
import Solution         from '@/components/sections/Solution';
import HowItWorks       from '@/components/sections/HowItWorks';
import HardwareGallery  from '@/components/sections/HardwareGallery';
import Dashboard        from '@/components/sections/Dashboard';
import BoldQuote        from '@/components/sections/BoldQuote';
import Team             from '@/components/sections/Team';
import Footer           from '@/components/sections/Footer';

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <ProblemStatement />
      <Solution />
      <HowItWorks />
      <HardwareGallery />
      <Dashboard />
      <BoldQuote />
      <Team />
      <Footer />
    </main>
  );
}
