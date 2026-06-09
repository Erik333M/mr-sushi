function Badge({ children }) {
  return (
    <span className="inline-flex rounded-full border border-seaweed/10 bg-white/75 px-4 py-2 text-xs font-bold uppercase tracking-[0.28em] text-seaweed">
      {children}
    </span>
  );
}

export default Badge;