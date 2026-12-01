/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        noir: {
          DEFAULT: '#000000',
          950: '#070709',
          900: '#0D0D10',
          850: '#141418',
          800: '#1C1C22',
        },
        crimson: {
          deep: '#3D0000',
          mid: '#950101',
          live: '#FF0000',
        },
      },
      fontFamily: {
        display: ['"Oswald"', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        serif: ['"Instrument Serif"', 'serif'],
      },
      backgroundImage: {
        'crimson-glow':
          'radial-gradient(circle at 50% 40%, rgba(149, 1, 1, 0.28) 0%, rgba(61, 0, 0, 0.18) 38%, rgba(0, 0, 0, 0) 72%)',
        'crimson-card':
          'linear-gradient(145deg, rgba(61, 0, 0, 0.92) 0%, rgba(149, 1, 1, 0.42) 100%)',
      },
    },
  },
  plugins: [],
}
