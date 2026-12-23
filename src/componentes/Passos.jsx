import { config } from '../lib/dados.js';

export default function Passos() {
  return (
    <ol className="passos">
      {(config.passos || []).map((p) => <li key={p.titulo}><h3>{p.titulo}</h3><p>{p.texto}</p></li>)}
    </ol>
  );
}
