import { useState } from 'react';
import { Button, SectionShell } from '@/components/ui';

const navItems = [
  { label: 'Sets', href: '#sets' },
  { label: 'Menu', href: '#menu' },
  { label: 'Story', href: '#story' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Order', href: '#order' },
];

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = () => setIsMenuOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/90 backdrop-blur">
      <SectionShell as="div" className="py-4">
        <div className="flex items-center justify-between gap-4">
          <a href="#top" className="text-2xl font-semibold tracking-[0.14em] text-ivory sm:text-3xl">
            MR SUSHI
          </a>
          <button
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
            className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-ivory transition hover:bg-white/10 md:hidden"
          >
            Menu
          </button>
          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <a key={item.label} href={item.href} className="text-sm font-medium text-ivory/70 transition hover:text-ivory">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="hidden md:block">
            <Button href="https://www.instagram.com/mr_sushi_yvn/">Instagram</Button>
          </div>
        </div>
        {isMenuOpen ? (
          <div className="mt-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 md:hidden">
            <nav className="flex flex-col gap-3">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={handleNavClick}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-ivory/80 transition hover:bg-white/5 hover:text-ivory"
                >
                  {item.label}
                </a>
              ))}
              <Button href="https://www.instagram.com/mr_sushi_yvn/">Instagram</Button>
            </nav>
          </div>
        ) : null}
      </SectionShell>
    </header>
  );
}

export default Header;
