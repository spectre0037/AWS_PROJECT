/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#050816',
          900: '#0b1020',
          800: '#121a2f',
          700: '#1b2740'
        },
        accent: {
          400: '#66e3ff',
          500: '#39b6ff',
          600: '#1e80ff'
        }
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(102, 227, 255, 0.12), 0 24px 80px rgba(0,0,0,0.45)'
      },
      backgroundImage: {
        'radial-spot': 'radial-gradient(circle at top, rgba(102,227,255,0.24), transparent 35%), radial-gradient(circle at right, rgba(30,128,255,0.18), transparent 22%)'
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        body: ['Manrope', 'sans-serif']
      }
    }
  },
  plugins: []
};