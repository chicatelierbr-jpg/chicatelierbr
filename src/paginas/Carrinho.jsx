import { useState } from 'react';
import ChavePix from '../componentes/ChavePix.jsx';
import { config } from '../lib/dados.js';
import { comAcrescimo, linkWhatsapp, mensagemPedido, percentual, moeda, quantidadeValida, textoValorLinha, totais } from '../lib/pedido.js';

const vazio = () => (
  <section className="centro">
    <h1>Seu carrinho está vazio</h1>
    <p>Escolha um produto, personalize do seu jeito e ele aparecerá aqui.</p>
    <a className="botao" href="#/catalogo">Conheça nossos produtos</a>
  </section>
);

function Totais({ linhas }) {
  const t = totais(linhas);
  return (
    <div className="totais">
      {t.temFixo && <p><span>Subtotal (preços definidos)</span><strong>{moeda(t.subtotal)}</strong></p>}
      {t.aPartirDe > 0 && <p><span>Itens “a partir de” (mínimo)</span><strong>{moeda(t.aPartirDe)}</strong></p>}
      {t.temOrcamento && <p><span>Itens sob orçamento</span><strong>Valor a confirmar</strong></p>}
    </div>
  );
}

function Item({ l, aoMudar, aoRemover, resumo }) {
  return (
    <li>
      <div>
        <h3>{resumo && `${l.quantidade}x `}{l.produto.nome}{l.produto.exemplo && <em className="selo exemplo">Exemplo</em>}</h3>
        {l.variacao && <p>Opção: {l.variacao}</p>}
        {l.respostas.map(([k, v]) => <p key={k}>{k}: {v}</p>)}
        {l.pendente && <p className="erro">Falta uma informação obrigatória. Toque em “Editar”.</p>}
      </div>
      <div className="lado">
        <strong>{textoValorLinha(l)}</strong>
        {!resumo && <>
          <label>Qtd. <input type="number" min="1" max="999" inputMode="numeric" value={l.quantidade} onChange={(e) => aoMudar(l.id, quantidadeValida(e.target.value))} /></label>
          <a href={`#/editar/${l.id}`}>Editar</a>
          <button type="button" className="link" onClick={() => aoRemover(l.id)}>Remover</button>
        </>}
      </div>
    </li>
  );
}

export function Carrinho({ linhas, aoMudar, aoRemover }) {
  if (!linhas.length) return vazio();
  const pendente = linhas.some((l) => l.pendente);
  return (
    <section className="estreito">
      <h1>Seu carrinho</h1>
      <ul className="itens">{linhas.map((l) => <Item key={l.id} l={l} aoMudar={aoMudar} aoRemover={aoRemover} />)}</ul>
      <Totais linhas={linhas} />
      <div className="acoes">
        <a className="botao claro" href="#/catalogo">Continuar escolhendo</a>
        {!pendente && <a className="botao" href="#/finalizar">Finalizar pedido</a>}
      </div>
    </section>
  );
}

const campos = [
  ['responsavel', 'Nome do responsável *', 'name'], ['crianca', 'Nome da criança'], ['telefone', 'Telefone', 'tel'],
  ['escola', 'Escola'], ['turma', 'Turma'], ['observacoes', 'Observações gerais'],
];

export function Finalizar({ linhas, cliente, setCliente, aoLimpar }) {
  const [revisando, setRevisando] = useState(false);
  const [erro, setErro] = useState('');
  const [enviado, setEnviado] = useState(false);
  if (!linhas.length) return vazio();
  if (linhas.some((l) => l.pendente)) return <section className="centro"><p className="aviso">Há itens com informação faltando.</p><a className="botao" href="#/carrinho">Voltar ao carrinho</a></section>;

  function revisar(e) {
    e.preventDefault();
    if (!cliente.responsavel?.trim()) { setErro('Informe o nome do responsável.'); e.currentTarget.elements.responsavel.focus(); return; }
    setErro(''); setRevisando(true); window.scrollTo(0, 0);
  }

  const pagamento = config.pagamentos?.find((p) => p.nome === cliente.pagamento);
  const t = totais(linhas);

  if (!revisando) return (
    <section className="estreito">
      <h1>Seus dados</h1>
      <p>Somente o nome do responsável é obrigatório. Preencha o restante se fizer sentido para o seu pedido.</p>
      <form onSubmit={revisar} noValidate>
        {campos.map(([nome, rotulo, auto]) => (
          <label key={nome}>{rotulo}
            {nome === 'observacoes'
              ? <textarea name={nome} rows="3" maxLength="500" value={cliente[nome] || ''} onChange={(e) => setCliente({ ...cliente, [nome]: e.target.value })} />
              : <input name={nome} type={nome === 'telefone' ? 'tel' : 'text'} autoComplete={auto} maxLength="80" value={cliente[nome] || ''} onChange={(e) => setCliente({ ...cliente, [nome]: e.target.value })} />}
          </label>
        ))}
        <label>Forma de pagamento
          <select name="pagamento" value={pagamento?.nome || ''} onChange={(e) => setCliente({ ...cliente, pagamento: e.target.value })}>
            <option value="">A combinar</option>
            {(config.pagamentos || []).map((p) => <option key={p.nome} value={p.nome}>{p.nome}{!p.aConfirmar && Number(p.acrescimo) > 0 ? ` (+ ${percentual(p.acrescimo)})` : ''}</option>)}
          </select>
        </label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="botao">Revisar pedido</button>
      </form>
    </section>
  );

  return (
    <section className="estreito">
      <h1>Resumo do pedido</h1>
      <h2>Dados do cliente</h2>
      <dl>{campos.filter(([n]) => cliente[n]?.trim()).map(([n, r]) => <div key={n}><dt>{r.replace(' *', '')}</dt><dd>{cliente[n]}</dd></div>)}</dl>
      <h2>Produtos</h2>
      <ul className="itens">{linhas.map((l) => <Item key={l.id} l={l} resumo />)}</ul>
      <Totais linhas={linhas} />
      {pagamento && <div className="totais"><p><span>Pagamento: {pagamento.nome}{!pagamento.aConfirmar && pagamento.acrescimo > 0 && ` (+ ${percentual(pagamento.acrescimo)})`}</span>
        {pagamento.aConfirmar ? <strong>Taxa a confirmar no WhatsApp</strong> : t.temFixo && <strong>{moeda(comAcrescimo(t.subtotal, pagamento.acrescimo))}</strong>}</p>
        {pagamento.observacao && <p>Valor {pagamento.observacao}.</p>}</div>}
      {pagamento?.nome === 'Pix' && <ChavePix />}
      <p className="aviso">{config.avisoPagamento} <a href="#/como-comprar">Ver política de compra</a></p>
      <p className="ok">Seu pedido está pronto para envio. Ele só é confirmado depois da resposta da Chicatelier.</p>
      <div className="acoes">
        <button type="button" className="botao claro" onClick={() => setRevisando(false)}>Corrigir dados</button>
        <a className="botao zap" href={linkWhatsapp(config.whatsapp, mensagemPedido(linhas, cliente, pagamento))} target="_blank" rel="noopener noreferrer" onClick={() => setEnviado(true)}>ENVIAR PEDIDO PELO WHATSAPP</a>
      </div>
      {enviado && <div role="status"><p>O WhatsApp foi aberto. Toque em <strong>enviar</strong> na conversa para concluir.</p>
        <button type="button" className="link" onClick={() => { aoLimpar(); location.hash = '#/'; }}>Já enviei: esvaziar o carrinho</button></div>}
    </section>
  );
}
