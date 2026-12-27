import { supabase } from '../lib/supabase.js';

// Lança erro legível. Se o banco não devolver nenhuma linha, a gravação foi recusada.
export async function exigir(consulta, gravando = false) {
  const { data, error } = await consulta;
  if (error) throw new Error(error.message);
  if (gravando && Array.isArray(data) && !data.length) throw new Error('Nada foi gravado. Entre novamente no painel.');
  return data;
}

export const slugificar = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Reduz a foto no próprio aparelho (máx. 1600 px, WebP), sem cortar.
export async function otimizar(arquivo, lado = 1600) {
  const img = await createImageBitmap(arquivo).catch(() => { throw new Error(`Não consegui abrir “${arquivo.name}”. Use JPG ou PNG.`); });
  const escala = Math.min(1, lado / Math.max(img.width, img.height));
  const tela = document.createElement('canvas');
  tela.width = Math.round(img.width * escala); tela.height = Math.round(img.height * escala);
  tela.getContext('2d').drawImage(img, 0, 0, tela.width, tela.height);
  return new Promise((ok) => tela.toBlob(ok, 'image/webp', 0.82));
}

export async function enviarFoto(arquivo, pasta) {
  const blob = await otimizar(arquivo);
  const ext = blob.type === 'image/webp' ? 'webp' : 'png';
  const caminho = `${pasta}/${crypto.randomUUID()}.${ext}`;
  await exigir(supabase.storage.from('fotos').upload(caminho, blob, { contentType: blob.type, cacheControl: '31536000' }));
  return caminho;
}

export async function apagarFotos(caminhos) {
  const meus = caminhos.filter((c) => c && !c.startsWith('/') && !c.startsWith('http'));
  if (meus.length) await supabase.storage.from('fotos').remove(meus);
}
