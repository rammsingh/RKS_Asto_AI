/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Matched to https://rksglobal.co.in/about
        obsidian: '#F5F8FC',   // Soft ice-white page canvas
        slatecard: '#FFFFFF',  // Clean white card surface
        elevated: '#EEF4FB',   // Soft RKS blue-tint surface
        gold: '#0E64C8',       // Exact RKS Global AI primary blue
        'gold-dark': '#0A63C2',// Deep hover blue
        'rks-cyan': '#00F2FF', // Brand accent cyan
        'rks-border': '#A6BED9',
        ivory: '#0F172A',      // Crisp deep slate primary text
        muted: '#475569',      // Readable muted slate text
      },
    },
  },
  plugins: [],
};
