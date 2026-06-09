import { Button, SectionHeading, SectionShell } from '@/components/ui';

function OrderSection() {
  return (
    <SectionShell id="order" className="py-10 sm:py-14">
      <div className="surface-card overflow-hidden bg-seaweed p-6 text-mist sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
          <div>
            <SectionHeading
              eyebrow="Ready to launch"
              title="Your sushi shop now has a modern React foundation."
              description="Next, we can connect a real menu, online ordering, store hours, and location data without rewriting the component structure."
            />
          </div>
          <div className="rounded-[1.75rem] bg-white/10 p-6">
            <p className="text-sm font-extrabold uppercase tracking-[0.3em] text-coral">
              Contact block
            </p>
            <div className="mt-5 space-y-3 text-sm leading-7 text-mist/80 sm:text-base">
              <p>Phone: +1 (000) 000-0000</p>
              <p>Address: 123 Ocean Avenue, Your City</p>
              <p>Email: hello@mrsushi.com</p>
            </div>
            <div className="mt-6">
              <Button href="mailto:hello@mrsushi.com">Book launch updates</Button>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}

export default OrderSection;