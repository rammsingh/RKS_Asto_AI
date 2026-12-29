/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Auspicious Light Yellow & Red Hindu-inspired theme
        obsidian: '#FFFDF2',   // Soft light yellow / haldi-cream page canvas
        slatecard: '#FFFFFF',  // Crisp warm white card surface
        elevated: '#FFF3C4',   // Soft golden light yellow highlight surface
        gold: '#C62828',       // Auspicious vermilion / kumkum red primary
        'gold-dark': '#9E1F1F',// Deep maroon-red hover / gradient end
        'rks-saffron': '#E69F00', // Warm saffron-yellow secondary accent
        'rks-border': '#F0D58C',  // Soft golden border accent
        ivory: '#2D1414',      // Rich deep maroon-brown readable text
        muted: '#7A5A4A',      // Warm readable muted taupe text
      },
    },
  },
  plugins: [],
};
