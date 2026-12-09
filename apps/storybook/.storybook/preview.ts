import type { Preview } from '@storybook/web-components-vite';

const preview: Preview = {
  parameters: {
    options: {
      storySort: {
        order: ['Guias', ['Introdução', 'Instalação e acesso', 'React e Web Components', 'Tokens e temas', 'Atualização de versões', 'Desenvolvimento local'], 'Componentes', 'Plataforma']
      }
    }
  }
};

export default preview;
