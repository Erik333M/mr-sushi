import { Footer, Header } from '@/components/common';
import {
  ExperienceSection,
  HeroSection,
  MenuPreviewSection,
  OrderSection,
  SignatureSection,
  TestimonialsSection,
} from '@/features/home';

function HomePage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <SignatureSection />
        <ExperienceSection />
        <MenuPreviewSection />
        <TestimonialsSection />
        <OrderSection />
      </main>
      <Footer />
    </div>
  );
}

export default HomePage;