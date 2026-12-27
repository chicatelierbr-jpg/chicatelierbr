import { useLoja } from '../lib/contexto.js';

export default function Passos() {
  const { config } = useLoja();
  return <ol className="passos">{config.passos.map((p) => <li key={p.titulo}><h3>{p.titulo}</h3><p>{p.texto}</p></li>)}</ol>;
}
