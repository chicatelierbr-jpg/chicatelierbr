import ChavePix from '../componentes/ChavePix.jsx';
import Pagamentos from '../componentes/Pagamentos.jsx';
import Passos from '../componentes/Passos.jsx';
import { config } from '../lib/dados.js';

export default function ComoComprar() {
  return (
    <div className="estreito">
      <section><h1>Como comprar</h1><Passos /><a className="botao" href="#/catalogo">Escolher produtos</a></section>
      <section><Pagamentos /><ChavePix /></section>
      <section>
        <h2>Política de compra</h2>
        {(config.politica || []).map((p) => <div key={p.titulo}><h3>{p.titulo}</h3><p>{p.texto}</p></div>)}
      </section>
    </div>
  );
}
