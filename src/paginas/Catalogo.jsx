import Pagamentos from '../componentes/Pagamentos.jsx';
import CartaoProduto from '../componentes/CartaoProduto.jsx';
import { categorias, produtos } from '../lib/dados.js';

export default function Catalogo({ categoria }) {
  const atual = categorias.find((c) => c.id === categoria);
  const lista = atual ? produtos.filter((p) => p.categoria === atual.id) : produtos;
  return (
    <section>
      <h1>{atual ? atual.nome : 'Nossos produtos'}</h1>
      <nav className="filtros" aria-label="Categorias">
        <a href="#/catalogo" aria-current={!atual ? 'page' : undefined}>Todos</a>
        {categorias.map((c) => <a key={c.id} href={`#/catalogo/${c.id}`} aria-current={atual?.id === c.id ? 'page' : undefined}>{c.nome}</a>)}
      </nav>
      {lista.length ? <div className="grade">{lista.map((p) => <CartaoProduto key={p.slug} produto={p} />)}</div>
        : <p className="aviso">Ainda não há produtos nesta categoria. Fale conosco pelo WhatsApp.</p>}
      <Pagamentos />
    </section>
  );
}
