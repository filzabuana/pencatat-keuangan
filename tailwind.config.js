/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './app.js'
  ],
  theme: {
    extend: {
      colors: {
        skysoft: {
          50: '#F2F8FD',
          100: '#E0F2FE',
          200: '#BAE6FD',
          300: '#7DD3FC',
          400: '#4AB0E6',
          500: '#2D9BE0',
          600: '#1E6FA5'
        },
        ink: {
          DEFAULT: '#1B3654',
          soft: '#4E6B8A',
          muted: '#7B95B0'
        },
        mint: {
          50: '#ECFDF5',
          500: '#10B981',
          600: '#059669'
        },
        coral: {
          50: '#FFF1F2',
          400: '#FB7185',
          500: '#F43F5E'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
