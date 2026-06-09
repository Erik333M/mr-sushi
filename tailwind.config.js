/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#16110f',
        sand: '#f7efe4',
        coral: '#ef6a4b',
        wasabi: '#8aa65a',
        seaweed: '#243127',
        mist: '#fffaf5',
      },
      fontFamily: {
        heading: ['"Cormorant Garamond"', 'serif'],
        body: ['"Manrope"', 'sans-serif'],
      },
      boxShadow: {
        float: '0 25px 70px rgba(22, 17, 15, 0.12)',
      },
      backgroundImage: {
        'hero-glow': 'radial-gradient(circle at top left, rgba(239, 106, 75, 0.22), transparent 34%), linear-gradient(180deg, rgba(255, 250, 245, 0.95), rgba(247, 239, 228, 0.98))',
      },
    },
  },
  plugins: [],
};