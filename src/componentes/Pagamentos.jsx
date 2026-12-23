import { config } from '../lib/dados.js';
import { comAcrescimo, moeda, percentual } from '../lib/pedido.js';

// valor (em centavos) só é informado quando o produto tem preço definido.
export default function Pagamentos({ valor, aPartirDe }) {
  if (!config.pagamentos?.length) return null;
  return (
    <div className="pagamentos">
      <h3>Formas de pagamento</h3>
      <ul>
        {config.pagamentos.map((p) => (
          <li key={p.nome}>
            <span>{p.nome}</span>
            {p.aConfirmar ? <span>taxa a confirmar no WhatsApp</span> : (
              <span>{Number(p.acrescimo) > 0 ? `+ ${percentual(p.acrescimo)}` : 'sem acréscimo'}
                {valor != null && !p.observacao && <strong> · {aPartirDe && 'a partir de '}{moeda(comAcrescimo(valor, p.acrescimo))}</strong>}</span>
            )}
            {p.observacao && <small>{p.observacao}</small>}
          </li>
        ))}
      </ul>
      <p>{config.notaPagamento}</p>
    </div>
  );
}
