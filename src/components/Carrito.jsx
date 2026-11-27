import { useEffect, useRef, useState } from "react";
import { resolverImagen } from "../catalogo/imagen";
import Aviso from "./Aviso";
import { Link } from "react-router-dom";

function Carrito({
  carrito,
  eliminarDelCarrito,
  aumentarCantidad,
  disminuirCantidad
}) {

  const [aviso, setAviso] = useState("");
  const titulo = useRef(null);
  const contenido = useRef(null);
  const restaurarFoco = useRef(false);

  useEffect(() => {
    if (!restaurarFoco.current) return;
    restaurarFoco.current = false;
    titulo.current?.focus({ preventScroll: true });
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const salida = contenido.current?.animate?.([{ opacity: .8 }, { opacity: 1 }], {
      duration: 180,
      easing: "ease-out",
    });
    return () => salida?.cancel();
  }, [carrito]);

  function cambiarCantidad(producto, diferencia) {
    const actualizar = diferencia > 0 ? aumentarCantidad : disminuirCantidad;
    if (actualizar(producto.id) !== true) { setAviso("No hay más unidades disponibles para este producto."); return; }
    setAviso(`${producto.nombre}: cantidad actualizada a ${Number(producto.cantidad) + diferencia}.`);
  }

  function quitarProducto(producto) {
    if (eliminarDelCarrito(producto.id) !== true) return;
    restaurarFoco.current = true;
    setAviso(`${producto.nombre} se quitó del carrito.`);
  }

  const cantidadProductos = carrito.reduce(
    (total, producto) =>
      total + (Number(producto.cantidad) || 0),
    0
  );

  const unidades = `${cantidadProductos} ${cantidadProductos === 1 ? "producto" : "productos"}`;

  const total = carrito.reduce(
    (acumulado, producto) =>
      acumulado +
      producto.precio * (Number(producto.cantidad) || 0),
    0
  );

  const totalFormateado =
    total.toLocaleString("es-CL");

  if (carrito.length === 0) {
    return (
      <main className="pagina-carrito">
        <div className="container">
        <Aviso tipo={aviso.startsWith("No hay") ? "advertencia" : "exito"}>{aviso}</Aviso>

          <div className="carrito-vacio" ref={contenido}>

            <i className="bi bi-cart3"></i>

            <h1 ref={titulo} tabIndex={-1}>Tu carrito está vacío</h1>

            <p>
              Agrega productos para comenzar tu compra.
            </p>

            <Link
              to="/productos"
              className="boton-carrito-principal"
            >
              Ver productos
              <i className="bi bi-arrow-right"></i>
            </Link>

          </div>

        </div>
      </main>
    );
  }

  return (
    <main className="pagina-carrito">

      <div className="container">
        <Aviso tipo={aviso.startsWith("No hay") ? "advertencia" : "exito"}>{aviso}</Aviso>

        <div className="encabezado-carrito">

          <div>
            <h1 ref={titulo} tabIndex={-1}>Carrito de Compras</h1>

            <p>
              Revisa tus productos y continúa con tu compra.
            </p>
          </div>

        </div>


        <div className="layout-carrito">


          <div className="carrito-productos">

            <div className="cabecera-carrito-productos">

              <h2>
                <i className="bi bi-cart3"></i>
                Tu Carrito
              </h2>

              <span>
                {unidades}
              </span>

            </div>


            <div className="lista-carrito-productos" ref={contenido}>

              {carrito.map((producto) => {

                const precio =
                  producto.precio.toLocaleString("es-CL");

                const subtotal =
                  (
                    producto.precio *
                    (Number(producto.cantidad) || 0)
                  ).toLocaleString("es-CL");

                return (

                  <div
                    className="producto-carrito-nuevo"
                    key={producto.id}
                  >

                    <div className="carrito-producto-info">

                      {producto.imagen ? <img
                        src={resolverImagen(producto.imagen)}
                        alt=""
                        className="carrito-producto-imagen"
                      /> : <span className="carrito-producto-imagen carrito-sin-imagen" aria-hidden="true"><i className="bi bi-image" /></span>}

                      <div>

                        <h3>
                          {producto.nombre}
                        </h3>

                        <span>
                          {producto.categoria}
                        </span>

                      </div>

                    </div>


                    <div className="carrito-precio">
                      ${precio}
                    </div>


                    <div className="control-cantidad-carrito">

                      <button
                        type="button"
                        aria-label={`Disminuir cantidad de ${producto.nombre}`}
                        disabled={Number(producto.cantidad) <= 1}
                        onClick={() => cambiarCantidad(producto, -1)}
                      >
                        −
                      </button>

                      <span aria-label={`Cantidad: ${producto.cantidad}`}>
                        <b key={producto.cantidad} className="carrito-cantidad-valor">{producto.cantidad}</b>
                      </span>

                      <button
                        type="button"
                        aria-label={`Aumentar cantidad de ${producto.nombre}`}
                        disabled={Number(producto.cantidad) >= Number(producto.stock)}
                        onClick={() => cambiarCantidad(producto, 1)}
                      >
                        +
                      </button>

                    </div>


                    <div className="carrito-subtotal">
                      ${subtotal}
                    </div>


                    <button
                      type="button"
                      className="boton-eliminar-carrito"
                      aria-label={`Quitar ${producto.nombre} del carrito`}
                      onClick={() => quitarProducto(producto)}
                    >
                      <i className="bi bi-trash3" aria-hidden="true"></i>
                    </button>

                  </div>

                );

              })}

            </div>


            <div className="carrito-seguir">

              <Link
                to="/productos"
                className="boton-seguir-comprando"
              >
                <i className="bi bi-arrow-left"></i>
                Seguir comprando
              </Link>

            </div>

          </div>


          <aside className="resumen-carrito-nuevo">

            <div className="titulo-resumen-carrito">

              <i className="bi bi-receipt"></i>

              <h2>
                Resumen
              </h2>

            </div>


            <div className="fila-resumen">

              <span>
                Subtotal ({unidades})
              </span>

              <strong>
                ${totalFormateado}
              </strong>

            </div>


            <div className="fila-resumen">

              <span>
                Envío
              </span>

              <span className="texto-envio">
                Calculado en el siguiente paso
              </span>

            </div>


            <div className="separador-resumen"></div>


            <div className="total-carrito-nuevo">

              <span>
                Total
              </span>

              <strong>
                ${totalFormateado}
              </strong>

            </div>


            <Link
              to="/checkout"
              className="boton-carrito-principal"
            >
              CONTINUAR COMPRA
              <i className="bi bi-arrow-right"></i>
            </Link>


            <div className="seguridad-carrito">

              <i className="bi bi-shield-check"></i>

              <div>
                <strong>
                  Compra segura
                </strong>

                <span>
                  Tus datos están protegidos.
                </span>
              </div>

            </div>

          </aside>

        </div>

      </div>

    </main>
  );
}

export default Carrito;