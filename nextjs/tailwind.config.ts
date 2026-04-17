import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Matches CSS custom properties in the existing site/css/style.css
        navy:  '#1B3A4B',
        teal:  '#2A8FA8',
        amber: '#F0A500',
        cream: '#F7F4EE',
      },
      fontFamily: {
        // CSS variables injected by next/font in app/layout.tsx
        heading: ['var(--font-heading)', 'Georgia', 'serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body:    ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 1.2s linear infinite',
      },
    },
  },
  plugins: [],
}

export default config
