import { SectionShell } from '@/components/ui';

function Footer() {
  return (
    <footer className="pb-8 pt-16">
      <SectionShell className="surface-card flex flex-col gap-6 px-6 py-8 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-3xl font-semibold tracking-[0.14em] text-ivory">MR SUSHI</p>
          <p className="mt-3 max-w-md text-sm leading-7 text-ivory/70">
            Premium sushi, dark-brand presentation, and fast customer contact through Instagram.
          </p>
        </div>
        <div className="text-sm leading-7 text-ivory/70">
          <p>Instagram: @mr_sushi_yvn</p>
          <p>Link: instagram.com/mr_sushi_yvn</p>
          <p>Theme: #010101, #6B0000, #FCFAFB, #611A18</p>
        </div>
      </SectionShell>
    </footer>
  );
}

export default Footer;