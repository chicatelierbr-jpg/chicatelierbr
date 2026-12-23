import { useEffect, useState } from 'react';
import Inicio from './paginas/Inicio.jsx';
import ComoComprar from './paginas/ComoComprar.jsx';
import Catalogo from './paginas/Catalogo.jsx';
import Produto from './paginas/Produto.jsx';
import { Carrinho, Finalizar } from './paginas/Carrinho.jsx';
import { config, produtos } from './lib/dados.js';
import { usarSalvo } from './lib/usarSalvo.js';
import { linkWhatsapp, montarLinhas } from './lib/pedido.js';

function usarRota() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const mudar = () => { setHash(location.hash); window.scrollTo(0, 0); };
    addEventListener('hashchange', mudar);
    return () => removeEventListener('hashchange', mudar);
  }, []);
  return hash.replace(/^#\/?/, '').split('/');
}

const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export default function App() {
  const [pagina = '', parametro] = usarRota();
  const [carrinho, setCarrinho] = usarSalvo('chicatelier-carrinho', []);
  const [cliente, setCliente] = usarSalvo('chicatelier-cliente', {});
  const linhas = montarLinhas(carrinho, produtos);
  const unidades = linhas.reduce((s, l) => s + l.quantidade, 0);
  const mudar = (id, quantidade) => setCarrinho((c) => c.map((i) => (i.id === id ? { ...i, quantidade } : i)));
  const remover = (id) => setCarrinho((c) => c.filter((i) => i.id !== id));

  let conteudo;
  const produto = pagina === 'produto' && produtos.find((p) => p.slug === parametro);
  const emEdicao = pagina === 'editar' && carrinho.find((i) => i.id === parametro);
  const produtoEmEdicao = emEdicao && produtos.find((p) => p.slug === emEdicao.slug);
  if (produto) conteudo = <Produto key={produto.slug} produto={produto} aoSalvar={(n) => setCarrinho((c) => [...c, { ...n, id: novoId() }])} />;
  else if (produtoEmEdicao) conteudo = <Produto key={emEdicao.id} produto={produtoEmEdicao} item={emEdicao}
    aoSalvar={(n) => { setCarrinho((c) => c.map((i) => (i.id === emEdicao.id ? { ...n, id: i.id } : i))); location.hash = '#/carrinho'; }} />;
  else if (pagina === 'catalogo') conteudo = <Catalogo categoria={parametro} />;
  else if (pagina === 'como-comprar') conteudo = <ComoComprar />;
  else if (pagina === 'carrinho') conteudo = <Carrinho linhas={linhas} aoMudar={mudar} aoRemover={remover} />;
  else if (pagina === 'finalizar') conteudo = <Finalizar linhas={linhas} cliente={cliente} setCliente={setCliente} aoLimpar={() => setCarrinho([])} />;
  else conteudo = <Inicio />;

  return (
    <>
      <header>
        <a href="#/" className="logo" aria-label="Chicatelier, página inicial">
          {config.logo ? <img src={config.logo} alt="Chicatelier" /> : <span>CHICATELIER</span>}
        </a>
        <nav aria-label="Menu principal">
          <a href="#/">Início</a>
          <a href="#/catalogo">Produtos</a>
          <a href="#/como-comprar">Como comprar</a>
          <a href="#/carrinho">Carrinho{unidades > 0 && <b>{unidades}</b>}</a>
        </nav>
      </header>
      <main>{conteudo}</main>
      <footer>
        <p>{config.avisoPagamento}</p>
        <p>CHICATELIER · Enxovais personalizados para os nossos piquenos</p>
        {config.catalogoWhatsapp && <a href={config.catalogoWhatsapp} target="_blank" rel="noopener noreferrer">Conheça nosso catálogo no WhatsApp</a>}
      </footer>
      <a className="flutuante" href={linkWhatsapp(config.whatsapp, 'Olá! Vim pelo site da Chicatelier.')} target="_blank" rel="noopener noreferrer" aria-label="Conversar no WhatsApp">
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.3A9 9 0 1 0 12 3Z"/><path fill="currentColor" d="M9 7.6c.3 0 .5 0 .7.5l.8 1.9c.1.3-.5.9-.7 1.1.8 1.500 2 2.600 3.500 3.300.3-.2.800-1 1.100-1l1.900.900c.2.100.2 1-.4 1.600-.6.700-1.600.800-2.500.6-3-.8-5.800-3.600-6.400-5.900-.2-1.200.6-2.500 1.200-3Z"/></svg>
      </a>
    </>
  );
}
