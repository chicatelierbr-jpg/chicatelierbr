import { useEffect, useState } from 'react';

export function usarSalvo(chave, inicial) {
  const [valor, setValor] = useState(() => {
    try { return JSON.parse(localStorage.getItem(chave)) ?? inicial; } catch { return inicial; }
  });
  useEffect(() => {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* navegação privada */ }
  }, [chave, valor]);
  return [valor, setValor];
}
