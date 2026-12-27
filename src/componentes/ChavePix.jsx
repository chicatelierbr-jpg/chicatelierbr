import { useLoja } from '../lib/contexto.js';

export default function ChavePix() {
  const { config } = useLoja();
  if (!config.chavePix) return null;
  return (
    <div className="caixa">
      <h3>Pix do ateliê</h3>
      <p className="chave">{config.chavePix}</p>
      <p>{config.bancoPix}. Pague somente depois que confirmarmos o valor pelo WhatsApp e confira o nome do recebedor.</p>
    </div>
  );
}
