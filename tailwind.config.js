/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./frontend/src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Modern dark theme colors
        dark: {
          bg: {
            primary: '#0f1014',
            secondary: '#1e222d',
            tertiary: '#2b2b43',
            hover: '#363a45',
          },
          text: {
            primary: '#ffffff',
            secondary: '#d1d4dc',
            tertiary: '#888888',
          },
          border: {
            primary: '#2b2b43',
            secondary: '#434651',
            hover: '#363C4E',
          },
          accent: {
            blue: '#2962ff',
            blueHover: '#1976D2',
            green: '#26a69a',
            red: '#ef5350',
            orange: '#ff9800',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

