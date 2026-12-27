import { urlFoto } from '../lib/supabase.js';

// Mostra a foto inteira (sem cortes). Sem foto, mostra um aviso discreto.
export default function Foto({ src, alt, className = '' }) {
  if (!src) return <span className={`foto sem-foto ${className}`} role="img" aria-label={`${alt}: foto em breve`}>Foto em breve</span>;
  return <span className={`foto ${className}`}><img src={urlFoto(src)} alt={alt} loading="lazy" /></span>;
}
