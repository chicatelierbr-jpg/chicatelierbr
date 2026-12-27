import { createContext, useContext } from 'react';
export const Loja = createContext(null);
export const useLoja = () => useContext(Loja);
