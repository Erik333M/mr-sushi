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
          <article key={item.name} className="surface-card flex h-full flex-col justify-between gap-5 p-5 sm:p-6">
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <h3 className="text-2xl font-semibold text-ivory sm:text-3xl">{item.name}</h3>
                <span className="inline-flex w-fit rounded-full bg-brand px-3 py-1 text-sm font-bold text-white">
                  {item.price}
                </span>
              </div>
              <p className="mt-4 text-sm leading-7 text-ivory/70">{item.description}</p>
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand">
              Delivery and pickup ready
            </p>
          </article>
        ))}
      </div>
    </SectionShell>
  );
}

export default MenuPreviewSection;
