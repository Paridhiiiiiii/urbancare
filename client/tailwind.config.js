/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0F1E',
        surface: '#111827',
        primary: '#6366F1',
        'primary-dark': '#4F46E5',
        accent: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
        muted: '#64748B',
        border: 'rgba(99,102,241,0.2)',
        'text-primary': '#F1F5F9',
        'text-secondary': '#94A3B8',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}