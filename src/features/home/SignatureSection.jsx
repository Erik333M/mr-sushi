import { useSelector } from 'react-redux';
import { SectionHeading, SectionShell } from '@/components/ui';

function SignatureSection() {
  const categories = useSelector((state) => state.home.categories);

  return (
    <SectionShell id="story" className="py-10 sm:py-14">
      <SectionHeading
        eyebrow="Core categories"
        title="The menu is structured for clear choices and strong conversion."
        description="Each category is reusable across homepage sections, menu screens, and future ordering flows."
      />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {categories.map((category) => (
          <article key={category.title} className="surface-card p-6">
            <h3 className="text-3xl font-semibold text-ivory">{category.title}</h3>
            <p className="mt-4 text-sm leading-7 text-ivory/70">{category.description}</p>
          </article>
        ))}
      </div>
    </SectionShell>
  );
}

export default SignatureSection;