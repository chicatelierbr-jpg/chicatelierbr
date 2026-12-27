import { useRef, useState } from 'react';
import Foto from './Foto.jsx';
import { urlFoto } from '../lib/supabase.js';

export default function Galeria({ produto }) {
  const fotos = (produto.imagens || []).map((f, i) => ({ src: f.caminho, alt: f.alt || `${produto.nome}, foto ${i + 1}` }));
  const [atual, setAtual] = useState(0);
  const janela = useRef(null);
  const foto = fotos[atual];
  if (!foto) return <Foto alt={produto.nome} />;
  return (
    <div>
      <button type="button" className="ampliar" onClick={() => janela.current.showModal()} aria-label="Ampliar foto">
        <Foto src={foto.src} alt={foto.alt} />
      </button>
      {fotos.length > 1 && (
        <div className="miniaturas">
          {fotos.map((f, i) => (
            <button type="button" key={f.src} className={i === atual ? 'ativa' : ''} onClick={() => setAtual(i)} aria-label={`Ver: ${f.alt}`}>
              <img src={urlFoto(f.src)} alt="" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={janela} className="zoom" onClick={() => janela.current.close()}>
        <img src={urlFoto(foto.src)} alt={foto.alt} />
        <button type="button" className="botao">Fechar</button>
      </dialog>
    </div>
  );
}
