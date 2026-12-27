import inicial from '../../content/inicial.json';
import { supabase } from './supabase.js';

export const padrao = inicial.config;
export const disponibilidades = { pronta: 'Pronta-entrega', encomenda: 'Sob encomenda' };
export const grupos = { bordado: 'Bordados personalizados', ajuste: 'Ajustes e pequenos reparos' };
const porOrdem = (a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, 'pt-BR');

export async function carregar() {
  // Sem Supabase configurado, mostra o catálogo inicial para o site não ficar fora do ar.
  if (!supabase) return { config: padrao, categorias: inicial.categorias, produtos: inicial.produtos.filter((p) => p.publicado) };
  const [cat, prod, cfg] = await Promise.all([
    supabase.from('categorias').select('*').eq('ativa', true),
    supabase.from('produtos').select('*').eq('publicado', true),
    supabase.from('configuracoes').select('valor').eq('chave', 'site').maybeSingle(),
  ]);
  const erro = cat.error || prod.error || cfg.error;
  if (erro) throw erro;
  return { config: { ...padrao, ...cfg.data?.valor }, categorias: cat.data.sort(porOrdem), produtos: prod.data.sort(porOrdem) };
}
