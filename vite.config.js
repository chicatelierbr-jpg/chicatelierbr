import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// A Netlify informa o endereço do site em process.env.URL (usado na prévia de compartilhamento).
const enderecoDoSite = () => ({ name: 'endereco-do-site', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', process.env.URL || '') });

// Impede publicar por engano uma chave secreta no navegador.
function conferirChave(chave = '') {
  let secreta = chave.startsWith('sb_secret_');
  try { secreta ||= JSON.parse(Buffer.from(chave.split('.')[1], 'base64url')).role === 'service_role'; } catch { /* não é JWT */ }
  if (secreta) throw new Error('VITE_SUPABASE_ANON_KEY contém uma chave SECRETA. Use a chave pública (publishable ou anon).');
}

export default defineConfig(({ mode }) => {
  conferirChave(loadEnv(mode, process.cwd()).VITE_SUPABASE_ANON_KEY);
  return {
    plugins: [react(), enderecoDoSite()],
    build: { rollupOptions: { input: { site: 'index.html', admin: 'admin/index.html' } } },
  };
});
