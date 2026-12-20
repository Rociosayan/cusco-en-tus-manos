import { useEffect, useState } from "react";
import { alternarFavorito, CLAVE_FAVORITOS, leerFavoritos } from "@/lib/favoritos";

export function useFavoritos() {
  const [codigos, setCodigos] = useState<string[]>([]);
  const [lista, setLista] = useState(false);

  useEffect(() => {
    setCodigos(leerFavoritos(localStorage.getItem(CLAVE_FAVORITOS)));
    setLista(true);
  }, []);

  useEffect(() => {
    if (!lista) return;
    localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(codigos));
  }, [codigos, lista]);

  return {
    codigos,
    tiene(codigo: string) {
      return codigos.includes(codigo);
    },
    alternar(codigo: string) {
      setCodigos((actual) => alternarFavorito(actual, codigo));
    },
  };
}
