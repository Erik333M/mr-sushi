import { Button, SectionShell } from '@/components/ui';

const navItems = [
  { label: 'Menu', href: '#menu' },
  { label: 'Story', href: '#story' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Order', href: '#order' },
];

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/40 bg-sand/85 backdrop-blur">
      <SectionShell as="div" className="flex items-center justify-between py-4">
        <a href="#top" className="text-3xl font-semibold tracking-[0.08em] text-ink">
          Mr.Sushi
        </a>
        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <a key={item.label} href={item.href} className="text-sm font-medium text-ink/70 transition hover:text-ink">
              {item.label}
            </a>
          ))}
        </nav>
        <div className="hidden md:block">
          <Button href="#order">Start Order</Button>
        </div>
      </SectionShell>
    </header>
  );
}

export default Header;