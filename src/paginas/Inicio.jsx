import CartaoProduto from '../componentes/CartaoProduto.jsx';
import Foto from '../componentes/Foto.jsx';
import Passos from '../componentes/Passos.jsx';
import { useLoja } from '../lib/contexto.js';
import { grupos } from '../lib/dados.js';
import { linkWhatsapp } from '../lib/pedido.js';
import { urlFoto } from '../lib/supabase.js';

function Vitrine({ titulo, itens }) {
  if (!itens.length) return null;
  return <section><h2>{titulo}</h2><div className="grade">{itens.slice(0, 4).map((p) => <CartaoProduto key={p.slug} produto={p} />)}</div>
    <p className="centro"><a href="#/catalogo">Ver o catálogo completo</a></p></section>;
}

export default function Inicio() {
  const { config, categorias, produtos } = useLoja();
  const itens = produtos.filter((p) => p.tipo === 'produto');
  return (
    <>
      <section className="capa">
        {config.logo && <img className="logo-capa" src={urlFoto(config.logo)} alt="CHICATELIER, feito para você" />}
        {config.chamada && <p className="sobre">{config.chamada}</p>}
        <h1>{config.titulo}</h1>
        <p className="frase">{config.frase}</p>
        <p>{config.apresentacao}</p>
        <div className="acoes">
          <a className="botao" href="#/catalogo">Conheça nossos produtos</a>
          <a className="botao claro" href={linkWhatsapp(config.whatsapp)} target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>
        </div>
        {config.imagemPrincipal && <Foto src={config.imagemPrincipal} alt="Peças CHICATELIER" className="imagem-capa" />}
      </section>
      <section>
        <h2>Categorias</h2>
        <div className="categorias">{categorias.map((c) => <a key={c.id} href={`#/catalogo/${c.id}`}><h3>{c.nome}</h3><p>{c.descricao}</p></a>)}</div>
      </section>
      <Vitrine titulo="Em evidência" itens={itens.filter((p) => p.destaque)} />
      <Vitrine titulo="Pronta-entrega" itens={itens.filter((p) => p.disponibilidade === 'pronta')} />
      <Vitrine titulo="Sob encomenda" itens={itens.filter((p) => p.disponibilidade === 'encomenda' && !p.destaque)} />
      <section className="faixa centro">
        <h2>Bordados e serviços</h2>
        <p>{Object.values(grupos).join(' · ')}</p>
        <a className="botao" href="#/servicos">Conhecer os serviços</a>
      </section>
      <section className="centro"><h2>Como comprar</h2><Passos /><a href="#/politicas">Políticas de compras e entregas</a></section>
    </>
  );
}
