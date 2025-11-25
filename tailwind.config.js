module.exports = {
  content: ["./templates/**/*.html", "./static/js/**/*.js"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        gray: {
          900: '#0f1419',
          800: '#1e2732',
          700: '#283340',
          600: '#3a444c',
          500: '#5b7083',
          400: '#8b98a5',
          300: '#d9d9d9',
        },
        cyan: {
          500: '#1da1f2',
          400: '#1d9bf0',
          300: '#71c9f8',
        },
        purple: {
          500: '#794bc4',
          400: '#8b5cf6',
          300: '#a78bfa',
        }
      },
    },
  },
  plugins: [],
}