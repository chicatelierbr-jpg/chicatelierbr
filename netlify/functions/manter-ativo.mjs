// Uma consulta por dia, para ajudar a evitar a pausa do plano gratuito do Supabase.
export default async () => {
  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: chave } = process.env;
  if (!url || !chave) return new Response('não configurado');
  const r = await fetch(`${url}/rest/v1/categorias?select=id&limit=1`, { headers: { apikey: chave, Authorization: `Bearer ${chave}` } });
  return new Response(`supabase ${r.status}`);
};
export const config = { schedule: '@daily' };
