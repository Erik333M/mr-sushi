import { useSelector } from 'react-redux';
import { SectionHeading, SectionShell } from '@/components/ui';

function TestimonialsSection() {
  const testimonials = useSelector((state) => state.home.testimonials);

  return (
    <SectionShell id="reviews" className="py-10 sm:py-14">
      <SectionHeading
        eyebrow="Social proof"
        title="Reviews should reinforce precision, freshness, and speed."
        description="These cards are intentionally reusable for homepage, ads, or future checkout-side proof blocks."
        align="center"
      />
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {testimonials.map((testimonial) => (
          <blockquote key={testimonial.author} className="surface-card p-6 sm:p-8">
            <p className="text-xl leading-8 text-ivory">“{testimonial.quote}”</p>
            <footer className="mt-5 text-sm font-bold uppercase tracking-[0.22em] text-brand">
              {testimonial.author}
            </footer>
          </blockquote>
        ))}
      </div>
    </SectionShell>
  );
}

export default TestimonialsSection;