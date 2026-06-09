import { SectionShell } from '@/components/ui';

function Footer() {
  return (
    <footer className="pb-8 pt-16">
      <SectionShell className="surface-card flex flex-col gap-6 px-6 py-8 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-3xl font-semibold text-ink">Mr.Sushi</p>
          <p className="mt-3 max-w-md text-sm leading-7 text-ink/70">
            A modern sushi storefront built for pickup, delivery, and repeat customers.
          </p>
        </div>
        <div className="text-sm leading-7 text-ink/70">
          <p>Open daily 11:00 - 22:00</p>
          <p>123 Ocean Avenue, Your City</p>
          <p>hello@mrsushi.com</p>
        </div>
      </SectionShell>
    </footer>
  );
}

export default Footer;