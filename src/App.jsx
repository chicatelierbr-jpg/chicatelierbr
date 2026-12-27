import { useEffect, useState } from 'react';
import Inicio from './paginas/Inicio.jsx';
import Catalogo from './paginas/Catalogo.jsx';
import Produto from './paginas/Produto.jsx';
import Servicos from './paginas/Servicos.jsx';
import { ComoComprar, Politicas } from './paginas/Informacoes.jsx';
import { Carrinho, Finalizar } from './paginas/Carrinho.jsx';
import { carregar, padrao } from './lib/dados.js';
import { Loja } from './lib/contexto.js';
import { urlFoto } from './lib/supabase.js';
import { usarSalvo } from './lib/usarSalvo.js';
import { linkWhatsapp, montarLinhas } from './lib/pedido.js';

function usarRota() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const mudar = () => { setHash(location.hash); window.scrollTo(0, 0); document.querySelector('header details')?.removeAttribute('open'); };
    addEventListener('hashchange', mudar);
    return () => removeEventListener('hashchange', mudar);
  }, []);
  return hash.replace(/^#\/?/, '').split('/');
}

const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export default function App() {
  const [pagina = '', parametro] = usarRota();
  const [loja, setLoja] = useState(null);
  const [falhou, setFalhou] = useState(false);
  const [carrinho, setCarrinho] = usarSalvo('chicatelier-carrinho-2', []);
  const [cliente, setCliente] = usarSalvo('chicatelier-cliente', {});
  useEffect(() => { carregar().then(setLoja, () => setFalhou(true)); }, []);

  if (!loja) return (
    <main className="centro">
      <img className="logo-capa" src={padrao.logo} alt="CHICATELIER" />
      {falhou ? <><p>Não conseguimos carregar o catálogo agora.</p>
        <p><button className="botao claro" onClick={() => location.reload()}>Tentar de novo</button></p>
        <a className="botao" href={linkWhatsapp(padrao.whatsapp)}>Falar no WhatsApp</a></> : <p>Carregando…</p>}
    </main>
  );

  const { config, categorias, produtos } = loja;
  const linhas = montarLinhas(carrinho, produtos);
  const unidades = linhas.reduce((s, l) => s + l.quantidade, 0);
  const mudar = (id, quantidade) => setCarrinho((c) => c.map((i) => (i.id === id ? { ...i, quantidade } : i)));
  const remover = (id) => setCarrinho((c) => c.filter((i) => i.id !== id));
  const achar = (slug) => produtos.find((p) => p.slug === slug && p.tipo === 'produto');
  const emEdicao = pagina === 'editar' && carrinho.find((i) => i.id === parametro);

  let conteudo = <Inicio />;
  if (pagina === 'produto' && achar(parametro)) conteudo = <Produto key={parametro} produto={achar(parametro)} aoSalvar={(n) => setCarrinho((c) => [...c, { ...n, id: novoId() }])} />;
  else if (emEdicao && achar(emEdicao.slug)) conteudo = <Produto key={emEdicao.id} produto={achar(emEdicao.slug)} item={emEdicao}
    aoSalvar={(n) => { setCarrinho((c) => c.map((i) => (i.id === emEdicao.id ? { ...n, id: i.id } : i))); location.hash = '#/carrinho'; }} />;
  else if (pagina === 'catalogo') conteudo = <Catalogo categoria={parametro} />;
  else if (pagina === 'servicos') conteudo = <Servicos />;
  else if (pagina === 'como-comprar') conteudo = <ComoComprar />;
  else if (pagina === 'politicas') conteudo = <Politicas />;
  else if (pagina === 'carrinho') conteudo = <Carrinho linhas={linhas} aoMudar={mudar} aoRemover={remover} />;
  else if (pagina === 'finalizar') conteudo = <Finalizar linhas={linhas} cliente={cliente} setCliente={setCliente} aoLimpar={() => setCarrinho([])} />;

  const zap = linkWhatsapp(config.whatsapp, 'Olá! Vim pelo site da CHICATELIER.');
  return (
    <Loja.Provider value={loja}>
      <header>
        <a href="#/" className="logo" aria-label="CHICATELIER, página inicial">{config.logo ? <img src={urlFoto(config.logo)} alt="CHICATELIER" /> : 'CHICATELIER'}</a>
        <nav aria-label="Menu principal">
          <a href="#/">Início</a>
          <details>
            <summary>Produtos</summary>
            <div onClick={(e) => e.currentTarget.parentElement.removeAttribute('open')}>
              <a href="#/catalogo">Todos os produtos</a>
              {categorias.map((c) => <a key={c.id} href={`#/catalogo/${c.id}`}>{c.nome}</a>)}
            </div>
          </details>
          <a href="#/servicos">Bordados e serviços</a>
          <a href="#/como-comprar">Como comprar</a>
          <a href="#/carrinho">Carrinho{unidades > 0 && <b>{unidades}</b>}</a>
        </nav>
      </header>
      <main>{conteudo}</main>
      <footer>
        <p><strong>CHICATELIER — Feito para você</strong></p>
        <p>{config.atendimento}</p>
        <p><a href={`https://instagram.com/${config.instagram}`} target="_blank" rel="noopener noreferrer">Instagram @{config.instagram}</a> · <a href={zap} target="_blank" rel="noopener noreferrer">WhatsApp (98) 98242-5300</a> · <a href={`mailto:${config.email}`}>{config.email}</a></p>
        <p><a href="#/como-comprar">Como comprar</a> · <a href="#/politicas">Políticas de compras e entregas</a> · <a href="#/servicos">Bordados e serviços</a></p>
      </footer>
      <a className="flutuante" href={zap} target="_blank" rel="noopener noreferrer" aria-label="Conversar no WhatsApp">
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.3A9 9 0 1 0 12 3Z"/></svg>
      </a>
    </Loja.Provider>
  );
}
