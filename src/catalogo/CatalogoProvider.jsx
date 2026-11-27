import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { CatalogoContext } from "./contexto";
import { obtenerProductos } from "../api/cliente";
export default function CatalogoProvider({ children }) {
  const { pathname } = useLocation();
  const [estado, setEstado] = useState({ productos: [], cargando: true, error: "" });
  const [intento, setIntento] = useState(0);
  const recargar = useCallback(() => setIntento(i => i + 1), []);
  useEffect(() => {
    let activo = true;
    setEstado(e => ({ ...e, cargando: true, error: "" }));
    obtenerProductos().then(productos => {
      if (!Array.isArray(productos)) throw new Error("Respuesta de catálogo inválida.");
      if (activo) setEstado({ productos, cargando: false, error: "" });
    }).catch(error => { if (activo) setEstado({ productos: [], cargando: false, error: error.message }); });
    return () => { activo = false; };
  }, [intento, pathname]);
  return <CatalogoContext.Provider value={{ ...estado, recargar }}>{children}</CatalogoContext.Provider>;
}
