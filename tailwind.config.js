// Tailwind escanea las plantillas y los módulos que arman clases en JS.
export default {
  darkMode: 'class',
  content: ['./index.html', './components/**/*.html', './js/**/*.js'],
  theme: { extend: {} },
  plugins: []
};
