/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
      colors: {
        canvas: '#F9FAFB',
        surface: '#FFFFFF',
        ink: '#18181B',
        muted: '#71717A',
        border: 'rgba(226,232,240,0.5)',
        accent: {
          DEFAULT: '#0F766E',
          hover: '#0D9488',
          light: '#CCFBF1',
        },
      },
      borderRadius: {
        'card': '2.5rem',
        'button': '1rem',
      },
      boxShadow: {
        'whisper': '0 2px 8px -2px rgba(0,0,0,0.04), 0 1px 3px -1px rgba(0,0,0,0.02)',
        'card': '0 4px 20px -4px rgba(0,0,0,0.06), 0 2px 8px -2px rgba(0,0,0,0.03)',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
}