/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#080D18',
        surface: {
          DEFAULT: '#111A2B',
          secondary: '#18243A',
          hover: '#1F2F4C',
          border: '#243452',
        },
        primary: {
          DEFAULT: '#397BFF',
          hover: '#2967E6',
          glow: 'rgba(57, 123, 255, 0.25)',
        },
        emergency: {
          DEFAULT: '#FF3548',
          hover: '#E52236',
          glow: 'rgba(255, 53, 72, 0.35)',
        },
        success: {
          DEFAULT: '#22C98A',
          glow: 'rgba(34, 201, 138, 0.25)',
        },
        warning: {
          DEFAULT: '#FFB547',
          glow: 'rgba(255, 181, 71, 0.25)',
        },
        text: {
          primary: '#F7FAFF',
          secondary: '#9BAAC1',
          muted: '#5F718D',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.9', boxShadow: '0 0 20px rgba(255, 53, 72, 0.4)' },
          '50%': { transform: 'scale(1.06)', opacity: '1', boxShadow: '0 0 35px rgba(255, 53, 72, 0.75)' },
        },
        wave: {
          '0%, 100%': { height: '12%' },
          '50%': { height: '95%' },
        },
        radar: {
          '0%': { transform: 'scale(0.8)', opacity: '0.8' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        }
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s infinite ease-in-out',
        'wave': 'wave 1.2s infinite ease-in-out',
        'radar': 'radar 2.4s infinite cubic-bezier(0.2, 0.8, 0.2, 1)',
      }
    },
  },
  plugins: [],
}
