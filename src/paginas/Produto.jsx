import { useState } from 'react';
import Pagamentos from '../componentes/Pagamentos.jsx';
import Galeria from '../componentes/Galeria.jsx';
import { categorias, config, disponibilidades } from '../lib/dados.js';
import { camposVisiveis, linkWhatsapp, preco, quantidadeValida, textoPreco, validarItem } from '../lib/pedido.js';

export default function Produto({ produto, item, aoSalvar }) {
  const [variacao, setVariacao] = useState(item?.variacao || '');
  const [respostas, setRespostas] = useState(item?.respostas || {});
  const [quantidade, setQuantidade] = useState(item?.quantidade || 1);
  const [erros, setErros] = useState({});
  const [adicionado, setAdicionado] = useState(false);
  const categoria = categorias.find((c) => c.id === produto.categoria);
  const indisponivel = produto.disponibilidade === 'indisponivel';
  const responder = (k, v) => { setRespostas({ ...respostas, [k]: v }); setAdicionado(false); };

  function enviar(e) {
    e.preventDefault();
    const novo = { slug: produto.slug, variacao, respostas, quantidade: quantidadeValida(quantidade) };
    const problemas = validarItem(produto, novo);
    setErros(problemas);
    const primeiro = Object.keys(problemas)[0];
    if (primeiro) { e.currentTarget.querySelector(`[name="${CSS.escape(primeiro)}"]`)?.focus(); return; }
    aoSalvar(novo);
    setQuantidade(novo.quantidade);
    setAdicionado(true);
  }

  return (
    <article className="produto">
      <Galeria produto={produto} />
      <div>
        <a href={`#/catalogo/${produto.categoria}`} className="sobre">← {categoria?.nome || 'Catálogo'}</a>
        <h1>{produto.nome}</h1>
        <p className="selos">{produto.exemplo && <em className="selo exemplo">Produto de exemplo</em>}<em className="selo">{disponibilidades[produto.disponibilidade]}</em></p>
        <p className="preco grande">{textoPreco(produto, variacao)}{produto.exemplo && produto.tipoPreco !== 'orcamento' && <small> (preço de exemplo)</small>}</p>
        {preco(produto, variacao).tipo === 'orcamento' && <p className="aviso">Este produto não tem preço definido: o valor será informado após consulta pelo WhatsApp.</p>}
        <Pagamentos valor={preco(produto, variacao).valor} aPartirDe={produto.tipoPreco === 'a_partir'} />
        <p>{produto.descricao}</p>
        {produto.composicao?.length > 0 && <><h3>Composição</h3><ul>{produto.composicao.map((i) => <li key={i}>{i}</li>)}</ul></>}
        {produto.prazo && <p><strong>Prazo estimado:</strong> {produto.prazo}</p>}
        {produto.informacoes && <p>{produto.informacoes}</p>}
        {produto.aviso && <p className="aviso">{produto.aviso}</p>}

        {indisponivel ? (
          <p className="aviso">Temporariamente indisponível. <a href={linkWhatsapp(config.whatsapp, `Olá! Gostaria de saber quando o produto "${produto.nome}" voltará.`)} target="_blank" rel="noopener noreferrer">Perguntar pelo WhatsApp</a></p>
        ) : (
          <form onSubmit={enviar} noValidate>
            {produto.variacoes?.length > 0 && (
              <label>Opção *
                <select name="variacao" value={variacao} onChange={(e) => { setVariacao(e.target.value); setAdicionado(false); }}>
                  <option value="">Escolha…</option>
                  {produto.variacoes.map((v) => <option key={v.nome}>{v.nome}</option>)}
                </select>
                {erros.variacao && <span className="erro">{erros.variacao}</span>}
              </label>
            )}
            {camposVisiveis(produto, variacao).map((c) => {
              const p = { name: c.rotulo, value: respostas[c.rotulo] || '', onChange: (e) => responder(c.rotulo, e.target.value), 'aria-invalid': !!erros[c.rotulo] };
              return (
                <label key={c.rotulo}>{c.rotulo}{c.obrigatorio ? ' *' : ' (opcional)'}
                  {c.tipo === 'escolha' ? <select {...p}><option value="">Escolha…</option>{(c.escolhas || []).map((o) => <option key={o}>{o}</option>)}</select>
                    : c.tipo === 'longo' ? <textarea {...p} rows="3" maxLength="400" /> : <input {...p} maxLength="80" />}
                  {erros[c.rotulo] && <span className="erro">{erros[c.rotulo]}</span>}
                </label>
              );
            })}
            <label>Quantidade
              <input type="number" name="quantidade" min="1" max="999" inputMode="numeric" value={quantidade}
                onChange={(e) => { setQuantidade(e.target.value); setAdicionado(false); }} onBlur={() => setQuantidade(quantidadeValida(quantidade))} />
            </label>
            {Object.keys(erros).length > 0 && <p className="erro" role="alert">Falta preencher uma informação obrigatória.</p>}
            <button className="botao">{item ? 'Salvar alterações' : 'Adicionar ao carrinho'}</button>
            {adicionado && <p className="ok" role="status">{item ? 'Item atualizado.' : 'Item adicionado.'} <a href="#/carrinho">Ver carrinho</a></p>}
          </form>
        )}
      </div>
    </article>
  );
}
