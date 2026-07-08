import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-primary':   '#0B0F19',
        'brand-secondary': '#1B2430',
        'brand-accent':    '#3B82F6',
        'surface-raised':  '#1B2430',
        'surface-overlay': '#232D3F',
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        body:    ['Inter', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
        display: ['Fraunces', 'serif'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        card:   '16px',
        button: '12px',
      },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,0.25)',
        glow: '0 0 20px rgba(59,130,246,0.15)',
      },
    },
  },
  plugins: [],
};

export default config;