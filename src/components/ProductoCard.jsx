import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { resolverImagen } from "../catalogo/imagen";

export default function ProductoCard({ producto, agregarAlCarrito }) {
  const [mensaje, setMensaje] = useState("");
  const temporizador = useRef(null);
  useEffect(() => () => clearTimeout(temporizador.current), []);

  const { id, nombre, precio, precioAnterior, oferta, stock } = producto;
  const imagen = resolverImagen(producto.imagen);
  const agotado = !(stock > 0);
  const stockCritico = !agotado && stock <= (producto.stockCritico ?? 5);
  const precioRebajado = oferta && Number.isFinite(precioAnterior) && precioAnterior > precio && precio >= 0;
  const descuento = precioRebajado ? Math.round((1 - precio / precioAnterior) * 100) : 0;
  const agregado = mensaje === "agregado";

  function manejarAgregar() {
    if (agotado) return;
    clearTimeout(temporizador.current);

    let aceptado = false;
    try {
      aceptado = agregarAlCarrito(producto) === true;
    } catch {
      // Si falla la actualización local, el botón conserva su estado de compra.
    }

    setMensaje(aceptado ? "agregado" : "error");
    if (aceptado) temporizador.current = setTimeout(() => setMensaje(""), 1500);
  }

  return (
    <div className="col-12 col-sm-6 col-lg-4">
      <article className="tarjeta-producto">
        <div className="contenedor-imagen-producto">
          {oferta && <span className="etiqueta-oferta">{descuento > 0 ? `−${descuento}%` : "Oferta"}</span>}

          <Link to={`/producto/${id}`} aria-label={`Ver ${nombre}`}>
            {imagen ? <img src={imagen} alt="" loading="lazy" /> :
              <span className="producto-sin-imagen"><i className="bi bi-image" aria-hidden="true" /> Sin imagen</span>}
          </Link>
        </div>

        <div className="contenido-producto">
          <h3 className="nombre-producto" title={nombre}>{nombre}</h3>
          <span className={`producto-stock ${agotado ? "agotado" : stockCritico ? "critico" : "disponible"}`}>
            <span aria-hidden="true" />
            {agotado ? "Agotado" : stockCritico ? `Stock crítico: ${stock}` : "Disponible"}
          </span>

          <div className="producto-precios">
            <div className="producto-precio-referencia">
              {precioRebajado && <p className="precio-anterior"><span className="visually-hidden">Antes: </span>${precioAnterior.toLocaleString("es-CL")}</p>}
            </div>
            <p className="precio-producto">${precio.toLocaleString("es-CL")}</p>
          </div>

          <p className="descripcion-producto">{producto.descripcionCorta}</p>

          <Link to={`/producto/${id}`} className="boton-ver-producto">Ver producto</Link>
          <button type="button" className={`boton-agregar-card${agregado ? " agregado" : ""}`}
            disabled={agotado} onClick={manejarAgregar}>
            <i className={`bi ${agregado ? "bi-check-lg" : "bi-cart3"}`} aria-hidden="true" />
            {agregado ? "Agregado al carrito" : agotado ? "Sin stock" : "Agregar al carrito"}
          </button>
          <span className={mensaje === "error" ? "producto-carrito-error" : "visually-hidden"} role="status">
            {agregado ? `${nombre} agregado al carrito.` : mensaje === "error" ? "No se pudo agregar: revisa el stock disponible." : ""}
          </span>
        </div>
      </article>
    </div>
  );
}
