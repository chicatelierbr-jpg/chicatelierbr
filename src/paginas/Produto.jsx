import { useState } from 'react';
import Galeria from '../componentes/Galeria.jsx';
import { useLoja } from '../lib/contexto.js';
import { disponibilidades } from '../lib/dados.js';
import { quantidadeValida, textoPreco, validarItem } from '../lib/pedido.js';

export default function Produto({ produto, item, aoSalvar }) {
  const { categorias } = useLoja();
  const [dados, setDados] = useState({ modelo: item?.modelo || '', tamanho: item?.tamanho || '', personalizacao: item?.personalizacao || '', quantidade: item?.quantidade || 1 });
  const [erros, setErros] = useState({});
  const [adicionado, setAdicionado] = useState(false);
  const categoria = categorias.find((c) => c.id === produto.categoria);
  const mudar = (e) => { setDados({ ...dados, [e.target.name]: e.target.value }); setAdicionado(false); };

  function enviar(e) {
    e.preventDefault();
    const novo = { slug: produto.slug, ...dados, quantidade: quantidadeValida(dados.quantidade) };
    const problemas = validarItem(produto, novo);
    setErros(problemas);
    if (Object.keys(problemas).length) return;
    aoSalvar(novo);
    setDados((d) => ({ ...d, quantidade: novo.quantidade }));
    setAdicionado(true);
  }

  return (
    <article className="produto">
      <Galeria produto={produto} />
      <div>
        <a href={`#/catalogo/${produto.categoria}`} className="sobre">← {categoria?.nome || 'Catálogo'}</a>
        <h1>{produto.nome}</h1>
        <p className="selos"><em className="selo">{disponibilidades[produto.disponibilidade]}</em></p>
        <p className="preco grande">{textoPreco(produto, dados.modelo)}</p>
        <p className="miudo">O valor final é confirmado no atendimento, conforme as escolhas e personalizações.</p>
        <p>{produto.descricao}</p>
        {produto.caracteristicas && <p className="linhas">{produto.caracteristicas}</p>}
        {produto.personalizacao && <p className="linhas"><strong>Personalização:</strong> {produto.personalizacao}</p>}
        <form onSubmit={enviar} noValidate>
          {[['modelo', 'Modelo', produto.modelos?.map((m) => m.nome)], ['tamanho', 'Tamanho', produto.tamanhos]].map(([nome, rotulo, opcoes]) => opcoes?.length > 0 && (
            <label key={nome}>{rotulo} *
              <select name={nome} value={dados[nome]} onChange={mudar} aria-invalid={!!erros[nome]}>
                <option value="">Escolha…</option>
                {opcoes.map((o) => <option key={o}>{o}</option>)}
              </select>
              {erros[nome] && <span className="erro">{erros[nome]}</span>}
            </label>
          ))}
          <label>Personalização ou observação (opcional)
            <textarea name="personalizacao" rows="3" maxLength="400" placeholder="Ex.: nome, cor, desenho" value={dados.personalizacao} onChange={mudar} />
          </label>
          <label>Quantidade
            <input type="number" name="quantidade" min="1" max="999" inputMode="numeric" value={dados.quantidade} onChange={mudar} />
          </label>
          <button className="botao">{item ? 'Salvar alterações' : 'Adicionar ao carrinho'}</button>
          {adicionado && <p className="ok" role="status">Item adicionado. <a href="#/carrinho">Ver carrinho</a></p>}
        </form>
      </div>
    </article>
  );
}
