/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Grafito #171717 — navegación, encabezados y textos principales
        primary: {
          50: '#F3F4F6',
          100: '#E5E7EB',
          200: '#D1D5DB',
          300: '#9CA3AF',
          400: '#6B7280',
          500: '#4B5563',
          600: '#374151',
          700: '#262626',
          800: '#1F1F1F',
          900: '#171717',
          950: '#0A0A0A',
        },
        // Amarillo #FFC400 — botones, llamadas a la acción y elementos destacados.
        // Escala cálida y coherente. 700 en adelante se puede usar como texto sobre blanco.
        accent: {
          50: '#FFF9E6',
          100: '#FFF0BF',
          200: '#FFE58A',
          300: '#FFD74D',
          400: '#FFCD1F',
          500: '#FFC400',
          600: '#E6B000',
          700: '#8A6A00',
          800: '#665000',
          900: '#3D3000',
          950: '#1F1800',
        },
        // Fondo general de las páginas internas
        cream: '#F7F7F5',
        // Borde estándar (también disponible como bg-dark-border)
        'dark-border': '#E5E7EB',
        // Blanco #FFFFFF — fondos y tarjetas de productos
        white: {
          DEFAULT: '#FFFFFF',
          soft: '#FAFAFA',
        },
        // Grafito — usado como el nuevo "negro" para textos principales
        black: {
          DEFAULT: '#171717',
          soft: '#1A1A1A',
        },
        // Gris claro #F3F4F6 — secciones secundarias y divisores
        neutral: {
          50: '#FFFFFF',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#262626',
          900: '#171717',
        },
        // Rojo #E63329 — promociones puntuales y alertas comerciales
        red: {
          50: '#FFF1F0',
          100: '#FFE2DF',
          200: '#FFCCC8',
          300: '#FFB2A9',
          400: '#FF9387',
          500: '#E63329',
          600: '#B82921',
          700: '#8A1F19',
          800: '#5C1511',
          900: '#2E0B09',
        },
        // Retrocompatibilidad: charcoal ahora apunta a grafito
        charcoal: {
          50: '#F3F4F6',
          100: '#E5E7EB',
          200: '#D1D5DB',
          300: '#9CA3AF',
          400: '#6B7280',
          500: '#4B5563',
          600: '#374151',
          700: '#262626',
          800: '#1F1F1F',
          900: '#171717',
        },
        // mustard se mantiene como alias de accent (amarillo)
        mustard: {
          50: '#FFF9E6', 100: '#FFF0BF', 200: '#FFE58A', 300: '#FFD74D', 400: '#FFCD1F',
          500: '#FFC400', 600: '#E6B000', 700: '#8A6A00', 800: '#665000', 900: '#3D3000',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-grafito': 'pulseGrafito 2s infinite',
        'shimmer': 'shimmer 2s infinite',
        'hero-progress': 'heroProgress 7s linear forwards',
      },
      keyframes: {
        heroProgress: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseGrafito: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(23, 23, 23, 0.3)' },
          '50%': { boxShadow: '0 0 0 8px rgba(23, 23, 23, 0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-accent': 'linear-gradient(135deg, #FFCD1F 0%, #FFC400 55%, #E6B000 100%)',
        'gradient-dark': 'linear-gradient(180deg, #FFFFFF 0%, #F3F4F6 100%)',
        'gradient-card': 'linear-gradient(145deg, #FFFFFF 0%, #F3F4F6 100%)',
        'shimmer': 'linear-gradient(90deg, transparent, rgba(23,23,23,0.03), transparent)',
      },
      boxShadow: {
        'accent': '0 6px 20px rgba(255, 196, 0, 0.25)',
        'accent-sm': '0 1px 4px rgba(255, 196, 0, 0.20)',
        'accent-lg': '0 8px 32px rgba(255, 196, 0, 0.22)',
        'card': '0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03)',
        'card-hover': '0 8px 20px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.05)',
      },
      borderWidth: {
        '1': '1px',
      },
      transitionDuration: {
        '400': '400ms',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)'
      },
    },
  },
  plugins: [],
}