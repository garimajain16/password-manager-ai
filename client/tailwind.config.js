/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          dark: '#0f172a',
          light: '#f9fafb',
        },
        card: {
          dark: '#1e293b',
          light: '#ffffff',
        },
        primary: {
          DEFAULT: '#3b82f6',
          dark: '#2563eb',
        },
        text: {
          dark: '#f1f5f9',
          light: '#111827',
        },
        accent: {
          yellow: '#facc15',
          orange: '#f97316',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'Roboto', 'ui-sans-serif', 'system-ui'],
      },
    },
  },
  plugins: [],
}

