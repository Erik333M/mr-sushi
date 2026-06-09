import { Footer, Header } from '@/components/common';
import {
  ExperienceSection,
  HeroSection,
  MenuPreviewSection,
  OrderSection,
  SetsSection,
  SignatureSection,
  TestimonialsSection,
} from '@/features/home';

function HomePage() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Header />
      <main>
        <HeroSection />
        <SignatureSection />
        <ExperienceSection />
        <SetsSection />
        <MenuPreviewSection />
        <TestimonialsSection />
        <OrderSection />
      </main>
      <Footer />
    </div>
  );
}

export default HomePage;
