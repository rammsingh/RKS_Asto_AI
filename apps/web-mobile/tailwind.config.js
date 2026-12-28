/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0B0F17',
        slatecard: '#141B26',
        elevated: '#1B2433',
        gold: '#C8A45D',
        ivory: '#F5F1E8',
        muted: '#9BA3B4',
      },
    },
  },
  plugins: [],
};
