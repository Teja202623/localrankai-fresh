/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f5fb',
          100: '#e0eaf7',
          200: '#c0d4ef',
          300: '#a1bfe7',
          400: '#81a9df',
          500: '#6193d7',
          600: '#2c6ecb',
          700: '#1f5197',
          800: '#153963',
          900: '#0a212f',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#86efac',
          600: '#16a34a',
          700: '#15803d',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fcd34d',
          600: '#d97706',
          700: '#b45309',
        },
        amber: {
          50: '#fffbeb',
          200: '#fcd34d',
          600: '#d97706',
          700: '#b45309',
        },
        error: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          600: '#dc2626',
          700: '#b91c1c',
        },
        info: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          600: '#0284c7',
          700: '#0369a1',
        },
        slate: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        brand: {
          primary: '#2c6ecb',
          light: '#ebf5fa',
          lighter: '#f6fafd',
          border: '#e3eaf2',
          text: '#0f172a',
          muted: '#64748b',
        },
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
      },
      spacing: {
        'sidebar': '264px',
        'topbar': '56px',
      },
      transitionDuration: {
        'fast': '150ms',
        'base': '200ms',
        'slow': '300ms',
      },
      keyframes: {
        fadeSlideIn: {
          '0%': {
            opacity: '0',
            transform: 'translateY(8px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        cardIn: {
          '0%': {
            opacity: '0',
            transform: 'translateY(12px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
      },
      animation: {
        fadeSlideIn: 'fadeSlideIn 0.3s ease-out',
        cardIn: 'cardIn 0.25s ease-out',
      },
      boxShadow: {
        'subtle': '0 1px 2px rgba(15, 23, 42, 0.04)',
        'sm': '0 1px 2px rgba(15, 23, 42, 0.06)',
        'base': '0 2px 4px rgba(15, 23, 42, 0.08)',
        'md': '0 4px 8px rgba(15, 23, 42, 0.10)',
        'lg': '0 8px 24px rgba(15, 23, 42, 0.06)',
        'xl': '0 12px 24px rgba(28, 54, 90, 0.16)',
      },
    },
  },
  plugins: [],
}
