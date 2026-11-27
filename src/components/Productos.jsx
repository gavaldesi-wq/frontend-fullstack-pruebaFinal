import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCatalogo } from "../catalogo/contexto";
import ProductoCard from "./ProductoCard";
import "./productos.css";

export default function Productos({ agregarAlCarrito }) {
  const { productos, cargando, error, recargar } = useCatalogo();
  const [parametros, setParametros] = useSearchParams();
  const [orden, setOrden] = useState("normal");

  const busqueda = parametros.get("buscar") || "";
  const categoria = parametros.get("categoria") || "Todas";
  const soloOfertas = parametros.get("ofertas") === "true";
  const hayFiltros = Boolean(busqueda || categoria !== "Todas" || soloOfertas || orden !== "normal");
  const categorias = ["Todas", ...new Set(productos.map((producto) => producto.categoria))];
  if (!categorias.includes(categoria)) categorias.push(categoria);

  function cambiarFiltro(clave, valor) {
    const siguiente = new URLSearchParams(parametros);
    if (valor) siguiente.set(clave, valor);
    else siguiente.delete(clave);
    setParametros(siguiente);
  }

  function limpiarFiltros() {
    const siguiente = new URLSearchParams(parametros);
    ["buscar", "categoria", "ofertas"].forEach((clave) => siguiente.delete(clave));
    if (siguiente.toString() !== parametros.toString()) setParametros(siguiente);
    setOrden("normal");
  }

  const texto = busqueda.toLowerCase();
  const lista = productos.filter((producto) =>
    (categoria === "Todas" || producto.categoria === categoria) &&
    (!soloOfertas || producto.oferta === true) &&
    [producto.nombre, producto.categoria, producto.marca || ""]
      .some((campo) => campo.toLowerCase().includes(texto))
  );
  if (orden === "menorPrecio") lista.sort((a, b) => a.precio - b.precio);
  if (orden === "mayorPrecio") lista.sort((a, b) => b.precio - a.precio);

  const cambiarCategoria = (valor) => cambiarFiltro("categoria", valor === "Todas" ? "" : valor);
  const disponible = !cargando && !error;

  return (
    <main className="container catalogo-productos py-4 py-lg-5">
      <h1 className="titulo-seccion titulo-pagina-productos">Productos</h1>

      <div className="row g-4">
        <aside className="col-12 col-lg-3" aria-labelledby="titulo-filtros-catalogo">
          <div className="panel-filtros-productos catalogo-filtros">
            <div className="catalogo-filtros-encabezado">
              <h2 id="titulo-filtros-catalogo" className="titulo-filtros">
                <i className="bi bi-sliders" aria-hidden="true" /> Filtros
              </h2>
              <button className="catalogo-limpiar" type="button" onClick={limpiarFiltros} aria-disabled={!hayFiltros}>
                Limpiar filtros
              </button>
            </div>

            <div className="d-none d-lg-block">
              <p id="categorias-catalogo" className="subtitulo-filtro">Categorías</p>
              <div className="lista-categorias" role="group" aria-labelledby="categorias-catalogo">
                {categorias.map((opcion) => (
                  <button key={opcion} type="button"
                    className={`boton-categoria${categoria === opcion ? " activo" : ""}`}
                    aria-pressed={categoria === opcion}
                    onClick={() => cambiarCategoria(opcion)}
                  >
                    {opcion}
                  </button>
                ))}
              </div>
            </div>

            <label className="catalogo-categoria-movil d-lg-none">
              Categoría
              <select className="selector-orden" value={categoria} onChange={(evento) => cambiarCategoria(evento.target.value)}>
                {categorias.map((opcion) => <option key={opcion}>{opcion}</option>)}
              </select>
            </label>

            <hr className="separador-filtros" />
            <label className="filtro-oferta">
              <input type="checkbox" checked={soloOfertas} onChange={() => cambiarFiltro("ofertas", soloOfertas ? "" : "true")} />
              Solo productos en oferta
            </label>
          </div>
        </aside>

        <section className="col-12 col-lg-9" aria-label="Resultados del catálogo">
          <div className="barra-productos">
            <div>
              <p className="cantidad-productos" role="status">
                {cargando ? "Cargando catálogo…" : disponible
                  ? `${lista.length} ${lista.length === 1 ? "producto encontrado" : "productos encontrados"}`
                  : "Catálogo no disponible"}
              </p>
              {busqueda && <p className="catalogo-busqueda mb-0">Búsqueda: <strong>{busqueda}</strong></p>}
            </div>

            <select className="selector-orden" aria-label="Ordenar productos" value={orden}
              onChange={(evento) => setOrden(evento.target.value)}>
              <option value="normal">Orden predeterminado</option>
              <option value="menorPrecio">Precio: menor a mayor</option>
              <option value="mayorPrecio">Precio: mayor a menor</option>
            </select>
          </div>

          {cargando && (
            <div className="row g-3" aria-hidden="true">
              {[1, 2, 3].map((id) => <div key={id} className="col-12 col-sm-6 col-xl-4"><div className="catalogo-esqueleto" /></div>)}
            </div>
          )}

          {!cargando && error && (
            <div className="sin-productos catalogo-estado" role="alert">
              <i className="bi bi-wifi-off" aria-hidden="true" />
              <h2>No se pudo cargar el catálogo</h2>
              <p>{error}</p>
              <button type="button" className="btn catalogo-accion" onClick={recargar}>Reintentar</button>
            </div>
          )}

          {disponible && (lista.length ? (
            <div className="row g-3 catalogo-lista" key={categoria}>
              {lista.map((producto) => (
                <ProductoCard key={producto.id} producto={producto} agregarAlCarrito={agregarAlCarrito} />
              ))}
            </div>
          ) : (
            <div className="sin-productos catalogo-estado">
              <i className="bi bi-search" aria-hidden="true" />
              <h2>{productos.length ? "No encontramos productos" : "El catálogo está vacío."}</h2>
              <p>{productos.length ? "Prueba otra categoría o limpia los filtros." : "Los productos aparecerán aquí cuando estén disponibles."}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
