import { useState } from 'react';
import ChavePix from '../componentes/ChavePix.jsx';
import { useLoja } from '../lib/contexto.js';
import { linkWhatsapp, mensagemPedido, moeda, quantidadeValida, textoPagamento, textoValorLinha, totais } from '../lib/pedido.js';

const Vazio = () => (
  <section className="centro"><h1>Seu carrinho está vazio</h1><p>Escolha um produto e ele aparecerá aqui.</p>
    <a className="botao" href="#/catalogo">Conheça nossos produtos</a></section>
);

function Totais({ linhas }) {
  const t = totais(linhas);
  return (
    <div className="totais">
      {t.minimo > 0 && <p><span>Estimativa inicial</span><strong>a partir de {moeda(t.minimo)}</strong></p>}
      {t.semPreco && <p><span>Itens sem preço inicial</span><strong>Valor a confirmar</strong></p>}
      <p className="miudo">O orçamento final é confirmado pela CHICATELIER.</p>
    </div>
  );
}

function Itens({ linhas, aoMudar, aoRemover }) {
  return (
    <ul className="itens">
      {linhas.map((l) => (
        <li key={l.id}>
          <div>
            <h3>{l.produto.nome}</h3>
            {l.modelo && <p>Modelo: {l.modelo}</p>}
            {l.tamanho && <p>Tamanho: {l.tamanho}</p>}
            {l.personalizacao && <p>Personalização: {l.personalizacao}</p>}
            {!aoMudar && <p>Quantidade: {l.quantidade}</p>}
            {l.pendente && <p className="erro">Falta escolher uma opção. Toque em “Editar”.</p>}
          </div>
          <div className="lado">
            <strong>{textoValorLinha(l)}</strong>
            {aoMudar && <>
              <label>Qtd. <input type="number" min="1" max="999" inputMode="numeric" value={l.quantidade} onChange={(e) => aoMudar(l.id, quantidadeValida(e.target.value))} /></label>
              <a href={`#/editar/${l.id}`}>Editar</a>
              <button type="button" className="link" onClick={() => aoRemover(l.id)}>Remover</button>
            </>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Carrinho({ linhas, aoMudar, aoRemover }) {
  if (!linhas.length) return <Vazio />;
  return (
    <section className="estreito">
      <h1>Seu carrinho</h1>
      <Itens linhas={linhas} aoMudar={aoMudar} aoRemover={aoRemover} />
      <Totais linhas={linhas} />
      <div className="acoes">
        <a className="botao claro" href="#/catalogo">Continuar escolhendo</a>
        {!linhas.some((l) => l.pendente) && <a className="botao" href="#/finalizar">Finalizar pedido</a>}
      </div>
    </section>
  );
}

export function Finalizar({ linhas, cliente, setCliente, aoLimpar }) {
  const { config } = useLoja();
  const [revisando, setRevisando] = useState(false);
  const [erro, setErro] = useState('');
  const [enviado, setEnviado] = useState(false);
  if (!linhas.length) return <Vazio />;
  if (linhas.some((l) => l.pendente)) return <section className="centro"><p className="aviso">Há itens com opção faltando.</p><a className="botao" href="#/carrinho">Voltar ao carrinho</a></section>;
  const pagamento = config.pagamentos.find((p) => p.nome === cliente.pagamento);
  const campo = (e) => setCliente({ ...cliente, [e.target.name]: e.target.value });

  function revisar(e) {
    e.preventDefault();
    if (!cliente.responsavel?.trim()) { setErro('Informe o seu nome.'); e.currentTarget.elements.responsavel.focus(); return; }
    setErro(''); setRevisando(true); window.scrollTo(0, 0);
  }

  if (!revisando) return (
    <section className="estreito">
      <h1>Seus dados</h1>
      <form onSubmit={revisar} noValidate>
        <label>Seu nome *<input name="responsavel" autoComplete="name" maxLength="80" value={cliente.responsavel || ''} onChange={campo} /></label>
        <label>Telefone (opcional)<input name="telefone" type="tel" autoComplete="tel" maxLength="30" value={cliente.telefone || ''} onChange={campo} /></label>
        <label>Forma de pagamento preferida
          <select name="pagamento" value={pagamento?.nome || ''} onChange={campo}>
            <option value="">A combinar</option>
            {config.pagamentos.map((p) => <option key={p.nome} value={p.nome}>{p.nome}</option>)}
          </select>
        </label>
        <label>Observações gerais<textarea name="observacoes" rows="3" maxLength="500" value={cliente.observacoes || ''} onChange={campo} /></label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="botao">Revisar pedido</button>
      </form>
    </section>
  );

  return (
    <section className="estreito">
      <h1>Revise seu pedido</h1>
      <p><strong>{cliente.responsavel}</strong>{cliente.telefone && ` · ${cliente.telefone}`}</p>
      <Itens linhas={linhas} />
      <Totais linhas={linhas} />
      {pagamento && <p>Pagamento preferido: {textoPagamento(pagamento)}</p>}
      {pagamento?.nome === 'Pix' && <ChavePix />}
      {cliente.observacoes && <p>Observações: {cliente.observacoes}</p>}
      <p className="aviso">A produção começa após a confirmação do pagamento (50% ou integral). <a href="#/politicas">Ver políticas</a></p>
      <div className="acoes">
        <button type="button" className="botao claro" onClick={() => setRevisando(false)}>Corrigir dados</button>
        <a className="botao zap" href={linkWhatsapp(config.whatsapp, mensagemPedido(linhas, cliente, pagamento))} target="_blank" rel="noopener noreferrer" onClick={() => setEnviado(true)}>ENVIAR PEDIDO PELO WHATSAPP</a>
      </div>
      {enviado && <div role="status"><p>O WhatsApp foi aberto. Toque em <strong>enviar</strong> na conversa para concluir.</p>
        <button type="button" className="link" onClick={() => { aoLimpar(); location.hash = '#/'; }}>Já enviei: esvaziar o carrinho</button></div>}
    </section>
  );
}
