import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// A Netlify informa o endereço do site em process.env.URL (usado na prévia de compartilhamento).
const enderecoDoSite = () => ({
  name: 'endereco-do-site',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', process.env.URL || ''),
});

export default defineConfig({ plugins: [react(), enderecoDoSite()] });
