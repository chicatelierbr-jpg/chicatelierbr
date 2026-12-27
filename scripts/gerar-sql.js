// Junta a estrutura e os dados iniciais em supabase/instalar.sql
import { readFileSync, writeFileSync } from 'node:fs';
const ler = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const d = JSON.parse(ler('../content/inicial.json'));
const q = (v) => (v === null ? 'null' : typeof v === 'number' || typeof v === 'boolean' ? String(v)
  : `'${(typeof v === 'object' ? JSON.stringify(v) : v).replaceAll("'", "''")}'`);
const inserir = (tabela, l, chave) =>
  `insert into public.${tabela} (${Object.keys(l).join(', ')}) values (${Object.values(l).map(q).join(', ')}) on conflict (${chave}) do nothing;`;
writeFileSync(new URL('../supabase/instalar.sql', import.meta.url), [
  ler('../supabase/estrutura.sql'), '-- Dados iniciais (não sobrescrevem o que você já alterou)',
  ...d.categorias.map((c) => inserir('categorias', c, 'id')),
  ...d.produtos.map((p) => inserir('produtos', p, 'slug')),
  inserir('configuracoes', { chave: 'site', valor: d.config }, 'chave'), '',
].join('\n'));
