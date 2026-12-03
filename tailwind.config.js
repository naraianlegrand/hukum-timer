/** @type {import('tailwindcss').Config} */
module.exports = {
  // index.html holds both the markup and the JS that toggles classes at runtime, so one file covers both.
  content: ['./index.html'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Oswald', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        obsidian: '#070709',
        noir: '#0b0b0e',
        gold: { 400: '#f5c84c', 500: '#e6b325', 600: '#c79518' },
        ember: { 500: '#ff3b30', 600: '#c82333' },
      },
    },
  },
};
