// Registra un componente sin Shadow DOM, para que Tailwind y los estilos
// globales sigan aplicando. Renderiza la plantilla una sola vez y asigna los
// atributos del elemento raíz solo si index.html no los define.
export function defineComponent(tag, { attributes = {}, template }) {
  class Component extends HTMLElement {
    #rendered = false;

    connectedCallback() {
      if (this.#rendered) return;
      this.#rendered = true;
      Object.entries(attributes).forEach(([name, value]) => {
        if (!this.hasAttribute(name)) this.setAttribute(name, value);
      });
      this.innerHTML = template;
    }
  }

  customElements.define(tag, Component);
}
