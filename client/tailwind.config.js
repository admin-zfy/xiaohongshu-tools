/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#ff2442',
          dark: '#d81b35',
          light: '#ff6b80',
          bg: '#0d0d0d',
          card: '#1a1a2e',
          border: '#2a2a4a',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
