import { Badge, SectionHeading, SectionShell } from '@/components/ui';

const metrics = [
  { value: '4.9/5', label: 'Customer rating' },
  { value: '20 min', label: 'Average pickup prep' },
  { value: '100%', label: 'Daily fresh rice prep' },
];

function ExperienceSection() {
  return (
    <SectionShell className="py-10 sm:py-14">
      <div className="surface-card grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div>
          <Badge>Operational edge</Badge>
          <SectionHeading
            eyebrow="Guest experience"
            title="Designed to feel premium without slowing down service."
            description="The visual language supports trust, speed, and quality. That matters when customers decide in seconds."
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {metrics.map((metric) => (
            <div key={metric.label} className="rounded-[1.75rem] bg-seaweed px-5 py-6 text-mist">
              <p className="text-3xl font-semibold">{metric.value}</p>
              <p className="mt-2 text-sm leading-6 text-mist/75">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}

export default ExperienceSection;