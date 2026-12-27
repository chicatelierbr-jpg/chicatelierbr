import Foto from './Foto.jsx';
import { textoPreco } from '../lib/pedido.js';
import { disponibilidades } from '../lib/dados.js';

export default function CartaoProduto({ produto }) {
  return (
    <a className="cartao" href={`#/produto/${produto.slug}`}>
      <Foto src={produto.imagens?.[0]?.caminho} alt={produto.imagens?.[0]?.alt || produto.nome} />
      <h3>{produto.nome}</h3>
      <p className="preco">{textoPreco(produto)}</p>
      <span className="selos"><em className="selo">{disponibilidades[produto.disponibilidade]}</em></span>
    </a>
  );
}
