import { useSelector } from 'react-redux';
import { Button, SectionShell } from '@/components/ui';

function HeroSection() {
  const highlights = useSelector((state) => state.home.highlights);

  return (
    <SectionShell id="top" className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
      <div>
        <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.35em] text-brand">
          Yerevan sushi brand
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-[0.95] text-ivory sm:text-6xl lg:text-7xl">
          MR SUSHI brings a darker, sharper sushi identity built around appetite and brand recall.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-ivory/70 sm:text-lg">
          This storefront now reflects your actual brand direction: black-first visuals, deep red accents, and a direct path to your Instagram audience at @mr_sushi_yvn.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href="https://www.instagram.com/mr_sushi_yvn/">Open Instagram</Button>
          <Button href="#menu" variant="secondary">Explore the menu</Button>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {highlights.map((item) => (
            <div key={item} className="rounded-3xl border border-white/10 bg-white/5 px-4 py-4 text-sm font-semibold text-ivory shadow-float backdrop-blur">
              {item}
            </div>
          ))}
        </div>
      </div>
      <div className="surface-card overflow-hidden p-4">
        <div className="rounded-[1.5rem] bg-hero-glow p-6 sm:p-8">
          <div className="rounded-[1.5rem] border border-white/10 bg-ink p-5 text-mist sm:p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.32em] text-brand">Chef selection</p>
            <h2 className="mt-4 text-3xl font-semibold text-ivory sm:text-5xl">Salmon Flame Roll</h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-mist/80 sm:text-base">
              A premium signature plate presented with the darker MR SUSHI mood: clean cuts, strong contrast, and immediate appetite appeal.
            </p>
            <div className="mt-8 grid gap-4 text-sm text-mist/80 sm:mt-10 sm:grid-cols-2">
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
