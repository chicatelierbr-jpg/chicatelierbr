import { config } from '../lib/dados.js';

export default function ChavePix() {
  if (!config.chavePix) return null;
  return (
    <div className="pagamentos">
      <h3>Pix do ateliê</h3>
      <p className="chave">{config.chavePix}</p>
      <p>{config.bancoPix}. Pague somente depois que confirmarmos o valor pelo WhatsApp e confira o nome do recebedor.</p>
    </div>
  );
}
