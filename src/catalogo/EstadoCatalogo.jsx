import { useCatalogo } from "./contexto";
import Aviso from "../components/Aviso";

export default function EstadoCatalogo() {
  const { cargando, error, productos, recargar } = useCatalogo();
  if (cargando) return (
    <div className="container estado-catalogo-carga" role="status">
      <span>Cargando catálogo…</span>
      <div className="estado-catalogo-esqueleto" aria-hidden="true" />
    </div>
  );
  if (error) return (
    <div className="container">
      <Aviso tipo="error">{error} <button type="button" className="btn aviso-reintentar" onClick={recargar}>Reintentar</button></Aviso>
    </div>
  );
  if (!productos.length) return <div className="container"><Aviso tipo="advertencia">El catálogo está vacío.</Aviso></div>;
  return null;
}
