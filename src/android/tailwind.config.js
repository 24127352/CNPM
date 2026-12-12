/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.tsx',
    './screens/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: '#342732',
        muted: '#897D86',
        border: '#E8E0E5',
        surface: '#FFFFFF',
        canvas: '#FCFAF9',
        primary: '#613B55',
        high: '#C97969',
        medium: '#C29431',
        low: '#5E9A7D',
      },
    },
  },
  plugins: [],
};
