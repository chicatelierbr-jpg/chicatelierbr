import Foto from './Foto.jsx';
import { textoPreco } from '../lib/pedido.js';
import { disponibilidades } from '../lib/dados.js';

export default function CartaoProduto({ produto }) {
  return (
    <a className="cartao" href={`#/produto/${produto.slug}`}>
      <Foto src={produto.foto} alt={produto.fotoAlt || produto.nome} />
      <span className="selos">
        {produto.exemplo && <em className="selo exemplo">Exemplo</em>}
        <em className="selo">{disponibilidades[produto.disponibilidade]}</em>
      </span>
      <h3>{produto.nome}</h3>
      <p className="preco">{textoPreco(produto)}{produto.exemplo && produto.tipoPreco !== 'orcamento' && <small> (preço de exemplo)</small>}</p>
    </a>
  );
}
