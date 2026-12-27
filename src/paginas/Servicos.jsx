import Foto from '../componentes/Foto.jsx';
import { useLoja } from '../lib/contexto.js';
import { grupos } from '../lib/dados.js';
import { linkWhatsapp, textoPreco } from '../lib/pedido.js';

export default function Servicos() {
  const { config, produtos } = useLoja();
  return (
    <>
      <h1>Bordados e serviços</h1>
      {Object.entries(grupos).map(([id, nome]) => (
        <section key={id}>
          <h2>{nome}</h2>
          <div className="grade">
            {produtos.filter((p) => p.tipo === 'servico' && p.grupo === id).map((s) => (
              <article className="cartao" key={s.slug}>
                <Foto src={s.imagens?.[0]?.caminho} alt={s.imagens?.[0]?.alt || s.nome} />
                <h3>{s.nome}</h3>
                <p>{s.descricao}</p>
                {s.preco && <p className="preco">{textoPreco(s)}</p>}
                <a className="botao claro" href={linkWhatsapp(config.whatsapp, `Olá! Gostaria de solicitar um orçamento na CHICATELIER para: ${s.nome}.`)} target="_blank" rel="noopener noreferrer">Solicitar orçamento</a>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
