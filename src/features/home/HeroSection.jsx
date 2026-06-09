import { useSelector } from 'react-redux';
import { Button, SectionShell } from '@/components/ui';

function HeroSection() {
  const highlights = useSelector((state) => state.home.highlights);

  return (
    <SectionShell id="top" className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
      <div>
        <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.35em] text-coral">
          Crafted for late lunches and fast nights
        </p>
        <h1 className="max-w-3xl text-5xl font-semibold leading-[0.92] text-ink sm:text-6xl lg:text-7xl">
          Sushi with clean technique, sharp flavor, and a storefront built to sell.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-ink/70 sm:text-lg">
          Mr.Sushi positions your shop as premium but approachable, with a menu designed for repeat orders, delivery speed, and brand recall.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href="#order">Order the best sellers</Button>
          <Button href="#menu" variant="secondary">Explore the menu</Button>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {highlights.map((item) => (
            <div key={item} className="rounded-3xl border border-white/60 bg-white/70 px-4 py-4 text-sm font-semibold text-ink shadow-float">
              {item}
            </div>
          ))}
        </div>
      </div>
      <div className="surface-card overflow-hidden p-4">
        <div className="rounded-[1.5rem] bg-hero-glow p-6 sm:p-8">
          <div className="rounded-[1.5rem] bg-seaweed p-6 text-mist">
            <p className="text-xs font-extrabold uppercase tracking-[0.32em] text-coral">Chef selection</p>
            <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">Salmon Flame Roll</h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-mist/80 sm:text-base">
              Torched salmon, avocado, yuzu mayo, and shallot crunch finished for visual impact and repeat orders.
            </p>
            <div className="mt-10 grid grid-cols-2 gap-4 text-sm text-mist/80">
              <div>
                <p className="font-semibold text-mist">12 pieces</p>
                <p>Balanced for sharing</p>
              </div>
              <div>
                <p className="font-semibold text-mist">Ready fast</p>
                <p>Optimized for delivery</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}

export default HeroSection;