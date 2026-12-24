/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: { colors: { navy: '#102248', ink: '#172b4d', muted: '#71819d', brand: '#4f62e8', canvas: '#f5f7fb' }, boxShadow: { card: '0 8px 26px rgba(32, 54, 95, 0.06)' } } },
  plugins: []
};
