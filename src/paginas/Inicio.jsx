import CartaoProduto from '../componentes/CartaoProduto.jsx';
import Passos from '../componentes/Passos.jsx';
import Foto from '../componentes/Foto.jsx';
import { categorias, config, produtos } from '../lib/dados.js';
import { linkWhatsapp } from '../lib/pedido.js';

export default function Inicio() {
  const destaques = produtos.filter((p) => p.destaque);
  return (
    <>
      <section className="capa">
        {config.logo && <img className="logo-capa" src={config.logo} alt="Chicatelier, feito para você" />}
        <p className="sobre">{config.chamada}</p>
        <h1>{config.titulo}</h1>
        <p className="frase">{config.frase}</p>
        <div className="acoes">
          <a className="botao" href="#/catalogo">Conheça nossos produtos</a>
          <a className="botao claro" href={linkWhatsapp(config.whatsapp)} target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>
        </div>
        {config.imagemPrincipal && <Foto src={config.imagemPrincipal} alt={config.imagemPrincipalAlt || 'Peças Chicatelier'} className="imagem-capa" />}
      </section>

      <section className="centro">
        <h2>Como comprar</h2>
        <Passos />
        <a href="#/como-comprar">Ver política de compra</a>
      </section>

      <section>
        <h2>Categorias</h2>
        <div className="categorias">
          {categorias.map((c) => (
            <a key={c.id} href={`#/catalogo/${c.id}`}><h3>{c.nome}</h3><p>{c.descricao}</p></a>
          ))}
        </div>
      </section>

      {destaques.length > 0 && (
        <section>
          <h2>Destaques e mais procurados</h2>
          <div className="grade">{destaques.map((p) => <CartaoProduto key={p.slug} produto={p} />)}</div>
        </section>
      )}

      {config.catalogoWhatsapp && (
        <section className="centro faixa">
          <h2>Prefere ver pelo WhatsApp?</h2>
          <a className="botao" href={config.catalogoWhatsapp} target="_blank" rel="noopener noreferrer">Conheça nosso catálogo no WhatsApp</a>
        </section>
      )}
    </>
  );
}
