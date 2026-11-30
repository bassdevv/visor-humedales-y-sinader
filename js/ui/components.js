// Cada archivo de components/ es un componente: <nombre-archivo></nombre-archivo>
// en el HTML se reemplaza por su contenido. Vite los incluye en el bundle.
const files = import.meta.glob('../../components/*.html', { query: '?raw', import: 'default', eager: true });

const templates = new Map(
  Object.entries(files).map(([path, html]) => [path.split('/').pop().replace('.html', ''), html])
);

// Reemplaza los componentes dentro de root, incluidos los anidados.
export function mountComponents(root = document.body) {
  root.querySelectorAll([...templates.keys()].join(',')).forEach((element) => {
    const template = document.createElement('template');
    template.innerHTML = templates.get(element.localName);
    mountComponents(template.content);
    element.replaceWith(template.content);
  });
}
