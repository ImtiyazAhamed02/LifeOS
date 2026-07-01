/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#05050c',
          surface: 'rgba(10, 10, 20, 0.55)',
          surfaceHover: 'rgba(20, 20, 40, 0.75)',
          card: 'rgba(17, 12, 28, 0.45)',
          border: 'rgba(255, 255, 255, 0.07)',
          borderHover: 'rgba(255, 255, 255, 0.15)',
          text: '#f3f4f6',
          muted: '#9ca3af',
        },
        brand: {
          purple: '#8b5cf6',
          purpleGlow: 'rgba(139, 92, 246, 0.15)',
          blue: '#3b82f6',
          blueGlow: 'rgba(59, 130, 246, 0.15)',
          cyan: '#06b6d4',
          cyanGlow: 'rgba(6, 182, 212, 0.15)',
          accent: '#a78bfa',
          panic: '#ef4444',
          panicGlow: 'rgba(239, 68, 68, 0.25)',
          success: '#10b981',
          warning: '#f59e0b',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 15s linear infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%': { boxShadow: '0 0 5px rgba(139, 92, 246, 0.15)' },
          '100%': { boxShadow: '0 0 15px rgba(6, 182, 212, 0.35)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
