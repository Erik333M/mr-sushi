import { useSelector } from 'react-redux';
import sushiSetImage from '@/assets/sushi-set.jpg';
import { SectionHeading, SectionShell } from '@/components/ui';

function SetsSection() {
  const sets = useSelector((state) => state.home.sets);

  return (
    <SectionShell id="sets" className="py-10 sm:py-14">
      <SectionHeading
        eyebrow="Sets"
        title="Signature sets built for larger orders and clean presentation."
        description="A dedicated section for sushi sets with a consistent image system and restrained motion on hover."
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sets.map((set) => (
          <article
            key={set.name}
            className="group surface-card overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-brand/70 hover:shadow-[0_30px_80px_rgba(107,0,0,0.28)]"
          >
            <div className="overflow-hidden">
              <img
                src={sushiSetImage}
                alt={set.name}
                className="h-56 w-full object-cover transition duration-500 group-hover:scale-[1.03] group-hover:saturate-125 sm:h-64"
              />
            </div>
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h3 className="text-2xl font-semibold text-ivory transition duration-300 group-hover:text-white sm:text-3xl">
                  {set.name}
                </h3>
                <p className="mt-2 text-sm uppercase tracking-[0.22em] text-ivory/55">
                  Sushi set
                </p>
              </div>
              <span className="inline-flex w-fit rounded-full border border-brand/50 bg-brand/20 px-4 py-2 text-sm font-bold text-ivory transition duration-300 group-hover:bg-brand/35">
                {set.price}
              </span>
            </div>
          </article>
        ))}
      </div>
    </SectionShell>
  );
}

export default SetsSection;
