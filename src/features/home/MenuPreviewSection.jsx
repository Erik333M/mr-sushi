import { useSelector } from 'react-redux';
import { SectionHeading, SectionShell } from '@/components/ui';

function MenuPreviewSection() {
  const menu = useSelector((state) => state.home.menu);

  return (
    <SectionShell id="menu" className="py-10 sm:py-14">
      <SectionHeading
        eyebrow="Best sellers"
        title="High-intent dishes customers can order quickly."
        description="The menu preview stays concise on purpose. It gives enough detail to sell the product without creating friction."
      />
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {menu.map((item) => (
          <article key={item.name} className="surface-card flex h-full flex-col justify-between gap-5 p-6">
            <div>
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-3xl font-semibold text-ink">{item.name}</h3>
                <span className="rounded-full bg-coral px-3 py-1 text-sm font-bold text-white">
                  {item.price}
                </span>
              </div>
              <p className="mt-4 text-sm leading-7 text-ink/70">{item.description}</p>
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-seaweed">
              Delivery and pickup ready
            </p>
          </article>
        ))}
      </div>
    </SectionShell>
  );
}

export default MenuPreviewSection;