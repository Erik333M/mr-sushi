function Button({ children, href = '#', variant = 'primary' }) {
  const variants = {
    primary: 'bg-coral text-white hover:bg-[#dd593c]',
    secondary: 'border border-ink/10 bg-white/70 text-ink hover:bg-white',
  };

  return (
    <a
      href={href}
      className={`inline-flex min-w-36 items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition ${variants[variant]}`}
    >
      {children}
    </a>
  );
}

export default Button;