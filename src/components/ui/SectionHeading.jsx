function SectionHeading({ eyebrow, title, description, align = 'left' }) {
  const alignment = align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl';

  return (
    <div className={alignment}>
      <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.35em] text-coral">
        {eyebrow}
      </p>
      <h2 className="text-4xl font-semibold leading-none text-ink sm:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-sm leading-7 text-ink/70 sm:text-base">{description}</p>
      ) : null}
    </div>
  );
}

export default SectionHeading;