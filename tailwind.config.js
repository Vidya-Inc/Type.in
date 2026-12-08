/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        ui: ['"Courier Prime"', 'monospace'],
        typewriter: ['"Courier Prime"', 'monospace'],
        normal: ['"Inter"', 'sans-serif'],
        calligraphy: ['"Dancing Script"', 'cursive'],
      },
      transitionTimingFunction: {
        tactile: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
