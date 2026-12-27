import { useState } from 'react';
import { supabase, urlFoto } from '../lib/supabase.js';
import { enviarFoto, exigir, slugificar } from './api.js';

export function Categorias({ categorias, recarregar, aviso }) {
  const [lista, setLista] = useState(categorias);
  const mudar = (i, k, v) => setLista(lista.map((c, j) => (j === i ? { ...c, [k]: v } : c)));
  async function salvar(e) {
    e.preventDefault();
    try {
      const linhas = lista.filter((c) => c.nome.trim()).map(({ novo, ...c }) => ({ ...c, id: novo ? slugificar(c.nome) : c.id, ordem: Number(c.ordem) || 50 }));
      await exigir(supabase.from('categorias').upsert(linhas).select(), true);
      aviso('Categorias salvas.'); recarregar();
    } catch (err) { aviso(err.message); }
  }
  return (
    <form onSubmit={salvar}>
      {lista.map((c, i) => (
        <fieldset key={i}>
          <label>Nome<input value={c.nome} onChange={(e) => mudar(i, 'nome', e.target.value)} /></label>
          <label>Descrição<input value={c.descricao} onChange={(e) => mudar(i, 'descricao', e.target.value)} /></label>
          <label>Ordem<input type="number" value={c.ordem} onChange={(e) => mudar(i, 'ordem', e.target.value)} /></label>
          <label className="marcar"><input type="checkbox" checked={c.ativa} onChange={(e) => mudar(i, 'ativa', e.target.checked)} /> Visível no site</label>
        </fieldset>
      ))}
      <button type="button" className="botao claro" onClick={() => setLista([...lista, { novo: true, id: '', nome: '', descricao: '', ordem: lista.length + 1, ativa: true }])}>+ Categoria</button>
      <button className="botao">Salvar categorias</button>
    </form>
  );
}

const textos = [['chamada', 'Chamada da campanha (ex.: Volta às aulas)'], ['titulo', 'Título da página inicial'], ['frase', 'Frase da página inicial'],
  ['apresentacao', 'Apresentação da marca'], ['atendimento', 'Informações de atendimento'], ['whatsapp', 'WhatsApp (55 + DDD + número)'],
  ['instagram', 'Instagram (sem @)'], ['email', 'E-mail'], ['chavePix', 'Chave Pix'], ['bancoPix', 'Banco do Pix'], ['notaPagamento', 'Observação sobre pagamento']];

export function Site({ config, aviso }) {
  const [c, setC] = useState(config);
  const set = (k, v) => setC((a) => ({ ...a, [k]: v }));
  const item = (lista, i, k, v) => set(lista, c[lista].map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  async function imagem(k, arquivo) {
    if (!arquivo) return;
    try { set(k, await enviarFoto(arquivo, 'site')); aviso('Foto enviada. Toque em “Salvar configurações”.'); } catch (e) { aviso(e.message); }
  }
  async function salvar(e) {
    e.preventDefault();
    try { await exigir(supabase.from('configuracoes').upsert({ chave: 'site', valor: c }).select(), true); aviso('Configurações salvas.'); }
    catch (err) { aviso(err.message); }
  }
  return (
    <form onSubmit={salvar}>
      {[['logo', 'Logo'], ['imagemPrincipal', 'Imagem principal']].map(([k, n]) => (
        <fieldset key={k}><legend>{n}</legend>
          {c[k] && <img className="previa" src={urlFoto(c[k])} alt="" />}
          <input type="file" accept="image/*" aria-label={`Enviar ${n}`} onChange={(e) => imagem(k, e.target.files[0])} />
          {c[k] && <button type="button" className="link" onClick={() => set(k, '')}>Remover</button>}
        </fieldset>
      ))}
      {textos.map(([k, n]) => <label key={k}>{n}<textarea rows="2" value={c[k] || ''} onChange={(e) => set(k, e.target.value)} /></label>)}
      {[['passos', 'Como comprar'], ['politica', 'Políticas']].map(([lista, n]) => (
        <fieldset key={lista}><legend>{n}</legend>
          {c[lista].map((x, i) => (
            <div key={i}>
              <input aria-label="Título" value={x.titulo} onChange={(e) => item(lista, i, 'titulo', e.target.value)} />
              <textarea aria-label="Texto" rows="3" value={x.texto} onChange={(e) => item(lista, i, 'texto', e.target.value)} />
              <button type="button" className="link" onClick={() => set(lista, c[lista].filter((_, j) => j !== i))}>Remover</button>
            </div>
          ))}
          <button type="button" className="botao claro" onClick={() => set(lista, [...c[lista], { titulo: '', texto: '' }])}>+ Bloco</button>
        </fieldset>
      ))}
      <fieldset><legend>Formas de pagamento</legend>
        {c.pagamentos.map((p, i) => (
          <div key={i} className="linha">
            <input aria-label="Nome" value={p.nome} onChange={(e) => item('pagamentos', i, 'nome', e.target.value)} />
            <input aria-label="Acréscimo %" type="number" step="0.01" min="0" placeholder="%" value={p.acrescimo ?? ''} onChange={(e) => item('pagamentos', i, 'acrescimo', Number(e.target.value))} />
            <label className="marcar"><input type="checkbox" checked={!!p.aConfirmar} onChange={(e) => item('pagamentos', i, 'aConfirmar', e.target.checked)} /> taxa a confirmar</label>
          </div>
        ))}
      </fieldset>
      <button className="botao">Salvar configurações</button>
    </form>
  );
}

export function Backup({ aviso, recarregar }) {
  async function baixar() {
    try {
      const [categorias, produtos, configuracoes] = await Promise.all(['categorias', 'produtos', 'configuracoes'].map((t) => exigir(supabase.from(t).select('*'))));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ categorias, produtos, configuracoes }, null, 1)], { type: 'application/json' }));
      a.download = `chicatelier-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href);
    } catch (e) { aviso(e.message); }
  }
  async function restaurar(arquivo) {
    if (!arquivo || !confirm('Restaurar este backup? Itens com o mesmo nome interno serão sobrescritos.')) return;
    try {
      const d = JSON.parse(await arquivo.text());
      await exigir(supabase.from('categorias').upsert(d.categorias).select(), true);
      await exigir(supabase.from('produtos').upsert(d.produtos.map(({ id, ...p }) => p), { onConflict: 'slug' }).select(), true);
      await exigir(supabase.from('configuracoes').upsert(d.configuracoes).select(), true);
      aviso('Backup restaurado.'); recarregar();
    } catch (e) { aviso(`Não foi possível restaurar: ${e.message}`); }
  }
  return (
    <div>
      <p>Guarda textos, preços e cadastros em um arquivo. As fotos não vão junto: mantenha os originais no computador.</p>
      <p><button className="botao" onClick={baixar}>Baixar backup</button></p>
      <label>Restaurar de um arquivo<input type="file" accept="application/json" onChange={(e) => { restaurar(e.target.files[0]); e.target.value = ''; }} /></label>
    </div>
  );
}
