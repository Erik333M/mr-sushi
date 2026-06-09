function Badge({ children }) {
  return (
    <span className="inline-flex rounded-full border border-brand/35 bg-brand/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.28em] text-ivory">
      {children}
    </span>
  );
}

export default Badge;