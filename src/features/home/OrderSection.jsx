import { Button, SectionHeading, SectionShell } from '@/components/ui';

function OrderSection() {
  return (
    <SectionShell id="order" className="py-10 sm:py-14">
      <div className="surface-card overflow-hidden p-6 text-mist sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
          <div>
            <SectionHeading
              eyebrow="Direct contact"
              title="Your strongest live channel right now is Instagram."
              description="This section now points customers to the real MR SUSHI account instead of placeholder contact data."
            />
          </div>
          <div className="rounded-[1.75rem] border border-white/10 bg-brand/25 p-5 sm:p-6">
            <p className="text-sm font-extrabold uppercase tracking-[0.3em] text-brand">
              Contact block
            </p>
            <div className="mt-5 space-y-3 text-sm leading-7 text-mist/80 sm:text-base">
              <p>Brand: MR SUSHI</p>
              <p>Instagram: @mr_sushi_yvn</p>
              <p>Link: https://www.instagram.com/mr_sushi_yvn/</p>
            </div>
            <div className="mt-6">
              <Button href="https://www.instagram.com/mr_sushi_yvn/">Open Instagram</Button>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}

export default OrderSection;
