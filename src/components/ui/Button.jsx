function Button({ children, href = '#', variant = 'primary' }) {
  const variants = {
    primary: 'bg-brand text-ivory hover:bg-ember',
    secondary: 'border border-ivory/15 bg-white/5 text-ivory hover:bg-white/10',
  };

  return (
    <a
      href={href}
      className={`inline-flex w-full min-w-36 items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition sm:w-auto ${variants[variant]}`}
    >
      {children}
    </a>
  );
}

export default Button;
