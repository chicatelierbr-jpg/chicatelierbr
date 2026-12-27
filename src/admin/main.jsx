import { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../estilo.css';
import './admin.css';
import { supabase, urlFoto } from '../lib/supabase.js';
import { padrao } from '../lib/dados.js';
import { exigir } from './api.js';
import Item from './Item.jsx';
import { Backup, Categorias, Site } from './Outros.jsx';

const vazio = (tipo) => ({ slug: '', tipo, categoria: null, grupo: null, nome: '', descricao: '', caracteristicas: '', modelos: [], tamanhos: [],
  personalizacao: '', preco: null, disponibilidade: 'encomenda', publicado: true, destaque: false, ordem: 50, imagens: [] });
const abas = { produto: 'Produtos', servico: 'Serviços', categorias: 'Categorias', site: 'Site', backup: 'Backup' };

function Painel() {
  const [dados, setDados] = useState(null);
  const [aba, setAba] = useState('produto');
  const [editando, setEditando] = useState(null);
  const [busca, setBusca] = useState('');
  const [msg, setMsg] = useState('');
  const recarregar = useCallback(async () => {
    try {
      const [produtos, categorias, cfg] = await Promise.all([
        exigir(supabase.from('produtos').select('*').order('ordem')), exigir(supabase.from('categorias').select('*').order('ordem')),
        exigir(supabase.from('configuracoes').select('valor').eq('chave', 'site').maybeSingle())]);
      setDados({ produtos, categorias, config: { ...padrao, ...cfg?.valor }, versao: Date.now() });
    } catch (e) { setMsg(e.message); }
  }, []);
  useEffect(() => { recarregar(); }, [recarregar]);

  async function rapido(p, campos) {
    try { await exigir(supabase.from('produtos').update(campos).eq('id', p.id).select(), true); setMsg(`“${p.nome}” atualizado.`); }
    catch (e) { setMsg(e.message); }
    recarregar();
  }

  if (!dados) return <p>{msg || 'Carregando…'}</p>;
  if (editando) return <Item inicial={editando} categorias={dados.categorias} aoFechar={() => { setEditando(null); recarregar(); }} />;
  const lista = dados.produtos.filter((p) => p.tipo === aba && p.nome.toLowerCase().includes(busca.toLowerCase()));
  return (
    <>
      <nav className="filtros">
        {Object.entries(abas).map(([k, n]) => <button key={k} type="button" aria-pressed={aba === k} onClick={() => { setAba(k); setMsg(''); }}>{n}</button>)}
      </nav>
      {msg && <p className="aviso" role="status">{msg}</p>}
      {(aba === 'produto' || aba === 'servico') && <>
        <div className="acoes"><button className="botao" onClick={() => setEditando(vazio(aba))}>+ Novo {aba === 'produto' ? 'produto' : 'serviço'}</button>
          <input type="search" placeholder="Buscar pelo nome" aria-label="Buscar" value={busca} onChange={(e) => setBusca(e.target.value)} /></div>
        <ul className="lista-admin">
          {lista.map((p) => (
            <li key={p.id}>
              {p.imagens[0] ? <img src={urlFoto(p.imagens[0].caminho)} alt="" /> : <span className="sem">sem foto</span>}
              <button type="button" className="link nome" onClick={() => setEditando(p)}>{p.nome}</button>
              {aba === 'produto' && <select aria-label={`Disponibilidade de ${p.nome}`} value={p.disponibilidade} onChange={(e) => rapido(p, { disponibilidade: e.target.value })}>
                <option value="encomenda">Sob encomenda</option><option value="pronta">Pronta-entrega</option></select>}
              <label className="marcar"><input type="checkbox" checked={p.publicado} onChange={(e) => rapido(p, { publicado: e.target.checked })} /> no site</label>
            </li>
          ))}
        </ul>
      </>}
      {aba === 'categorias' && <Categorias key={dados.versao} categorias={dados.categorias} recarregar={recarregar} aviso={setMsg} />}
      {aba === 'site' && <Site config={dados.config} aviso={setMsg} />}
      {aba === 'backup' && <Backup aviso={setMsg} recarregar={recarregar} />}
    </>
  );
}

function Admin() {
  const [sessao, setSessao] = useState(undefined);
  const [liberada, setLiberada] = useState(null);
  const [erro, setErro] = useState('');
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSessao(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSessao(s));
    return () => data.subscription.unsubscribe();
  }, []);
  const usuario = sessao?.user?.id;
  useEffect(() => {
    setLiberada(null);
    if (usuario) supabase.rpc('eh_admin').then(({ data }) => setLiberada(data === true));
  }, [usuario]);

  async function entrar(e) {
    e.preventDefault(); setErro('');
    const f = new FormData(e.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({ email: f.get('email'), password: f.get('senha') });
    if (error) setErro('Não foi possível entrar. Confira o e-mail e a senha.');
  }

  let conteudo = <p>Carregando…</p>;
  if (!supabase) conteudo = <p className="aviso">O banco de dados ainda não foi conectado. Siga o passo a passo: configure as duas variáveis do Supabase na Netlify e publique de novo.</p>;
  else if (sessao === null) conteudo = (
    <form onSubmit={entrar}>
      <label>E-mail<input name="email" type="email" autoComplete="username" required /></label>
      <label>Senha<input name="senha" type="password" autoComplete="current-password" required /></label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="botao">Entrar</button>
    </form>
  );
  else if (liberada === false) conteudo = <p className="aviso">Este usuário não está liberado como administrador. Execute o arquivo “liberar-administradora.sql” no Supabase.</p>;
  else if (liberada) conteudo = <Painel />;

  return (
    <main className="estreito">
      <div className="topo"><h1>Painel CHICATELIER</h1><span><a href="/" target="_blank">Ver site</a>{sessao && <> · <button className="link" onClick={() => supabase.auth.signOut()}>Sair</button></>}</span></div>
      {conteudo}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<Admin />);
