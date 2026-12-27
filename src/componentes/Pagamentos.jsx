import { useLoja } from '../lib/contexto.js';
import { percentual } from '../lib/pedido.js';

export default function Pagamentos() {
  const { config } = useLoja();
  return (
    <div className="caixa">
      <h3>Formas de pagamento</h3>
      <ul>
        {config.pagamentos.map((p) => (
          <li key={p.nome}><span>{p.nome}</span>
            <span>{p.aConfirmar ? 'taxa a confirmar no WhatsApp' : Number(p.acrescimo) > 0 ? `+ ${percentual(p.acrescimo)}` : 'sem acréscimo'}</span></li>
        ))}
      </ul>
      <p>{config.notaPagamento} Pagamento de 50% para iniciar a produção, ou integral.</p>
    </div>
  );
}
