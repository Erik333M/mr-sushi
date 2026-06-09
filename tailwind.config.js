/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#010101',
        brand: '#6B0000',
        ivory: '#FCFAFB',
        ember: '#611A18',
        mist: '#FCFAFB',
      },
      fontFamily: {
        heading: ['"Cormorant Garamond"', 'serif'],
        body: ['"Manrope"', 'sans-serif'],
      },
      boxShadow: {
        float: '0 25px 70px rgba(0, 0, 0, 0.32)',
      },
      backgroundImage: {
        'hero-glow': 'radial-gradient(circle at top left, rgba(107, 0, 0, 0.34), transparent 34%), linear-gradient(180deg, rgba(97, 26, 24, 0.55), rgba(1, 1, 1, 0.92))',
      },
    },
  },
  plugins: [],
};