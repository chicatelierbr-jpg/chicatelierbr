import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY; // chave PÚBLICA; a proteção é feita pelo RLS
export const supabase = url && chave ? createClient(url, chave) : null;

export const urlFoto = (caminho) =>
  !caminho || caminho.startsWith('/') || caminho.startsWith('http') || !supabase
    ? caminho || '' : supabase.storage.from('fotos').getPublicUrl(caminho).data.publicUrl;
