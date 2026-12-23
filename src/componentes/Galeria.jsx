import { useRef, useState } from 'react';
import Foto from './Foto.jsx';

export default function Galeria({ produto }) {
  const fotos = [
    produto.foto && { src: produto.foto, alt: produto.fotoAlt || produto.nome },
    ...(produto.galeria || []).map((g, i) => g.imagem && { src: g.imagem, alt: g.alt || `${produto.nome}, foto ${i + 2}` }),
  ].filter(Boolean);
  const [atual, setAtual] = useState(0);
  const janela = useRef(null);
  const foto = fotos[atual];
  if (!foto) return <Foto alt={produto.nome} className="principal" />;
  return (
    <div className="galeria">
      <button type="button" className="ampliar" onClick={() => janela.current.showModal()} aria-label="Ampliar foto">
        <Foto src={foto.src} alt={foto.alt} className="principal" />
      </button>
      {fotos.length > 1 && (
        <div className="miniaturas">
          {fotos.map((f, i) => (
            <button type="button" key={f.src} className={i === atual ? 'ativa' : ''} onClick={() => setAtual(i)} aria-label={`Ver: ${f.alt}`}>
              <img src={f.src} alt="" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={janela} className="zoom" onClick={() => janela.current.close()}>
        <img src={foto.src} alt={foto.alt} />
        <button type="button" className="botao">Fechar</button>
      </dialog>
    </div>
  );
}
