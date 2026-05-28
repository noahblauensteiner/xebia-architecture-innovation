import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: '#CC0000',
        surface: '#121212',
        surface2: '#1e1e1e',
        'on-surface': '#f0f0f0',
        muted: '#6b7280',
      },
    },
  },
  plugins: [],
} satisfies Config
