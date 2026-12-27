import { useState } from 'react';
import { supabase, urlFoto } from '../lib/supabase.js';
import { grupos } from '../lib/dados.js';
import { apagarFotos, enviarFoto, exigir, slugificar } from './api.js';

const linhas = (t) => t.split('\n').map((x) => x.trim()).filter(Boolean);
const numero = (t) => { const n = Number(String(t).replace(/\./g, (m) => (String(t).includes(',') ? '' : m)).replace(',', '.')); return n > 0 ? n : null; };

export default function Item({ inicial, categorias, aoFechar }) {
  const [p, setP] = useState(inicial);
  const [preco, setPreco] = useState(inicial.preco ?? '');
  const [modelos, setModelos] = useState((inicial.modelos || []).map((m) => ({ nome: m.nome, preco: m.preco ?? '' })));
  const [tamanhos, setTamanhos] = useState((inicial.tamanhos || []).join('\n'));
  const [ocupado, setOcupado] = useState('');
  const [erro, setErro] = useState('');
  const [novas] = useState([]);
  const servico = p.tipo === 'servico';
  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function adicionar(arquivos, posicao) {
    if (!arquivos.length) return;
    setErro(''); setOcupado('Enviando fotos…');
    try {
      for (const a of arquivos) {
        const caminho = await enviarFoto(a, `${servico ? 'servicos' : 'produtos'}/${p.slug || slugificar(p.nome) || 'novo'}`);
        novas.push(caminho);
        setP((atual) => {
          const imagens = [...atual.imagens];
          if (posicao === undefined) imagens.push({ caminho, alt: '' });
          else imagens[posicao] = { ...imagens[posicao], caminho };
          return { ...atual, imagens };
        });
      }
    } catch (e) { setErro(e.message); }
    setOcupado('');
  }
  const fotos = (f) => setP((atual) => ({ ...atual, imagens: f([...atual.imagens]) }));

  async function salvar(e) {
    e.preventDefault();
    if (!p.nome.trim()) return setErro('Escreva o nome.');
    if (!servico && !p.categoria) return setErro('Escolha a categoria.');
    if (preco !== '' && !numero(preco)) return setErro('Preço inválido. Exemplo: 25,50');
    setErro(''); setOcupado('Salvando…');
    try {
      const registro = { ...p, nome: p.nome.trim(), categoria: servico ? null : p.categoria, grupo: servico ? p.grupo || 'bordado' : null,
        preco: preco === '' ? null : numero(preco), tamanhos: linhas(tamanhos), ordem: Number(p.ordem) || 50,
        modelos: modelos.filter((m) => m.nome.trim()).map((m) => (numero(m.preco) ? { nome: m.nome.trim(), preco: numero(m.preco) } : { nome: m.nome.trim() })),
        atualizado_em: new Date().toISOString() };
      delete registro.id;
      if (p.id) await exigir(supabase.from('produtos').update(registro).eq('id', p.id).select(), true);
      else {
        const base = slugificar(registro.nome);
        const usados = await exigir(supabase.from('produtos').select('slug').like('slug', `${base}%`));
        let slug = base; for (let i = 2; usados.some((u) => u.slug === slug); i++) slug = `${base}-${i}`;
        await exigir(supabase.from('produtos').insert({ ...registro, slug }).select(), true);
      }
      const ficam = registro.imagens.map((i) => i.caminho);
      await apagarFotos([...(inicial.imagens || []).map((i) => i.caminho), ...novas].filter((c) => !ficam.includes(c)));
      aoFechar();
    } catch (err) { setErro(err.message); setOcupado(''); }
  }

  async function excluir() {
    if (!confirm(`Excluir “${p.nome}” e suas fotos? Não dá para desfazer.`)) return;
    try {
      await exigir(supabase.from('produtos').delete().eq('id', p.id).select(), true);
      await apagarFotos([...(inicial.imagens || []).map((i) => i.caminho), ...novas]);
      aoFechar();
    } catch (e) { setErro(e.message); }
  }

  return (
    <form onSubmit={salvar} noValidate>
      <h2>{p.id ? 'Editar' : 'Novo'} {servico ? 'serviço' : 'produto'}</h2>
      <label>Nome comercial *<input value={p.nome} onChange={set('nome')} /></label>
      {servico
        ? <label>Grupo<select value={p.grupo || 'bordado'} onChange={set('grupo')}>{Object.entries(grupos).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
        : <label>Categoria *<select value={p.categoria || ''} onChange={set('categoria')}><option value="">Escolha…</option>{categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>}
      <label>Descrição<textarea rows="3" value={p.descricao} onChange={set('descricao')} /></label>
      <label>Preço inicial (R$) — o site mostra “A partir de”. Vazio = sob orçamento.<input inputMode="decimal" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="25,50" /></label>
      {!servico && <>
        <label>Características e informações<textarea rows="3" value={p.caracteristicas} onChange={set('caracteristicas')} /></label>
        <fieldset><legend>Modelos (opcional)</legend>
          {modelos.map((m, i) => (
            <div className="linha" key={i}>
              <input aria-label="Nome do modelo" placeholder="Nome do modelo" value={m.nome} onChange={(e) => setModelos(modelos.map((x, j) => (j === i ? { ...x, nome: e.target.value } : x)))} />
              <input aria-label="Preço do modelo" placeholder="Preço" inputMode="decimal" value={m.preco} onChange={(e) => setModelos(modelos.map((x, j) => (j === i ? { ...x, preco: e.target.value } : x)))} />
              <button type="button" className="link" onClick={() => setModelos(modelos.filter((_, j) => j !== i))}>Remover</button>
            </div>
          ))}
          <button type="button" className="botao claro" onClick={() => setModelos([...modelos, { nome: '', preco: '' }])}>+ Modelo</button>
        </fieldset>
        <label>Tamanhos (um por linha)<textarea rows="3" value={tamanhos} onChange={(e) => setTamanhos(e.target.value)} /></label>
        <label>Possibilidades de personalização<textarea rows="2" value={p.personalizacao} onChange={set('personalizacao')} /></label>
        <label>Disponibilidade<select value={p.disponibilidade} onChange={set('disponibilidade')}><option value="encomenda">Sob encomenda</option><option value="pronta">Pronta-entrega</option></select></label>
      </>}
      <fieldset><legend>Fotos (a primeira é a principal)</legend>
        {p.imagens.map((f, i) => (
          <div className="foto-admin" key={f.caminho}>
            <img src={urlFoto(f.caminho)} alt="" />
            <div>
              <input aria-label="Descrição da foto" placeholder="Descrição da foto" value={f.alt} onChange={(e) => fotos((l) => { l[i] = { ...l[i], alt: e.target.value }; return l; })} />
              {i > 0 ? <button type="button" className="link" onClick={() => fotos((l) => [l[i], ...l.filter((_, j) => j !== i)])}>Tornar principal</button> : <span>Principal</span>}
              <label className="link">Substituir<input type="file" accept="image/*" hidden onChange={(e) => { adicionar([...e.target.files], i); e.target.value = ''; }} /></label>
              <button type="button" className="link" onClick={() => fotos((l) => l.filter((_, j) => j !== i))}>Excluir</button>
            </div>
          </div>
        ))}
        <label>Adicionar fotos<input type="file" accept="image/*" multiple onChange={(e) => { adicionar([...e.target.files]); e.target.value = ''; }} /></label>
      </fieldset>
      <label className="marcar"><input type="checkbox" checked={p.publicado} onChange={set('publicado')} /> Publicado (aparece no site)</label>
      <label className="marcar"><input type="checkbox" checked={p.destaque} onChange={set('destaque')} /> Destaque na página inicial</label>
      <label>Ordem (menor aparece primeiro)<input type="number" value={p.ordem} onChange={set('ordem')} /></label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="acoes">
        <button className="botao" disabled={!!ocupado}>{ocupado || 'Salvar'}</button>
        <button type="button" className="botao claro" onClick={async () => { await apagarFotos(novas); aoFechar(); }}>Cancelar</button>
        {p.id && <button type="button" className="link erro" onClick={excluir}>Excluir</button>}
      </div>
    </form>
  );
}
