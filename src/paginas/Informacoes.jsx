import ChavePix from '../componentes/ChavePix.jsx';
import Pagamentos from '../componentes/Pagamentos.jsx';
import Passos from '../componentes/Passos.jsx';
import { useLoja } from '../lib/contexto.js';

export function ComoComprar() {
  return (
    <div className="estreito">
      <section><h1>Como comprar</h1><Passos />
        <p className="aviso">Produtos personalizados podem ter valores diferentes conforme as escolhas realizadas.</p>
        <div className="acoes"><a className="botao" href="#/catalogo">Escolher produtos</a><a className="botao claro" href="#/politicas">Ver políticas</a></div>
      </section>
      <section><Pagamentos /><ChavePix /></section>
    </div>
  );
}

export function Politicas() {
  const { config } = useLoja();
  return (
    <section className="estreito">
      <h1>Políticas de compras e entregas</h1>
      {config.politica.map((p) => <div key={p.titulo}><h3>{p.titulo}</h3><p>{p.texto}</p></div>)}
    </section>
  );
}
