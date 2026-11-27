
import { useEffect, useMemo, useState } from "react";

import {
  obtenerProductos,
  validarArmado,
  productosCompatibles
} from "../api/cliente";

import "./Armador.css";
import "./armador-visual.css";
import { resolverImagen } from "../catalogo/imagen";

// =============================================
// CATEGORÍAS DEL ARMADOR
// =============================================

const SECCIONES = [
  {
    codigo: "CPU",
    categoria: "Procesadores",
    titulo: "Procesador",
    icono: "bi-cpu"
  },
  {
    codigo: "PLACA",
    categoria: "Placas Madre",
    titulo: "Placa madre",
    icono: "bi-motherboard"
  },
  {
    codigo: "RAM",
    categoria: "Memoria RAM",
    titulo: "Memoria RAM",
    icono: "bi-memory"
  },
  {
    codigo: "GPU",
    categoria: "Tarjetas Gráficas",
    titulo: "Tarjeta gráfica",
    icono: "bi-gpu-card"
  },
  {
    codigo: "SSD",
    categoria: "SSD",
    titulo: "Almacenamiento",
    icono: "bi-device-ssd"
  },
  {
    codigo: "FUENTE",
    categoria: "Fuentes de Poder",
    titulo: "Fuente de poder",
    icono: "bi-plug"
  },
  {
    codigo: "COOLER",
    categoria: "Refrigeración",
    titulo: "Cooler",
    icono: "bi-fan"
  },
  {
    codigo: "GABINETE",
    categoria: "Gabinetes",
    titulo: "Gabinete",
    icono: "bi-pc-display"
  }
];


// =============================================
// COMPONENTE PRINCIPAL
// =============================================

export default function Armador({ agregarEquipoAlCarrito, carrito = [] }) {

  // -------------------------------------------
  // 1. ESTADOS
  // -------------------------------------------

  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCatalogo, setErrorCatalogo] = useState("");

  const [seleccion, setSeleccion] = useState({});

  const [resultado, setResultado] = useState(null);

  const [compatibles, setCompatibles] = useState({});

  const [soloCompatibles, setSoloCompatibles] = useState(false);

  const [error, setError] = useState("");

  const [errorFiltro, setErrorFiltro] = useState("");

  const [agregado, setAgregado] = useState("");

  const [validando, setValidando] = useState(false);


  // -------------------------------------------
  // 2. PRODUCTOS SELECCIONADOS
  // -------------------------------------------

  const elegidos = useMemo(() => {

    return SECCIONES
      .map(seccion => {

        const idSeleccionado = seleccion[seccion.codigo];

        return productos.find(
          producto => Number(producto.id) === Number(idSeleccionado)
        );

      })
      .filter(Boolean);

  }, [productos, seleccion]);


  // -------------------------------------------
  // 3. TOTAL DEL COMPUTADOR
  // -------------------------------------------

  const total = elegidos.reduce(
    (acumulado, producto) =>
      acumulado + Number(producto.precio || 0),
    0
  );


  // -------------------------------------------
  // 4. COMPROBAR SI ESTÁ COMPLETO
  // -------------------------------------------

  const completo = elegidos.length === SECCIONES.length && SECCIONES.every(
    seccion => Boolean(seleccion[seccion.codigo])
  );


  // -------------------------------------------
  // 5. INTERPRETAR VALIDACIÓN DEL BACKEND
  // -------------------------------------------

  const problemas = resultado?.problemas ?? [];

  const avisos = resultado?.avisos ?? [];

  const esCompatible = resultado?.compatible === true;

  // Si faltan datos importantes, no afirmamos
  // que toda la combinación fue verificada.

  const compatibleVerificado =
    esCompatible &&
    problemas.length === 0 &&
    avisos.length === 0;

  const hayStock = elegidos.every(
    producto => Number(producto.stock) > (carrito.find(p => p.id === producto.id)?.cantidad ?? 0)
  );

  const puedeAgregar =
    completo &&
    !validando &&
    compatibleVerificado &&
    hayStock;


  // =============================================
  // 6. OBTENER PRODUCTOS DESDE MYSQL
  // =============================================

  useEffect(() => {

    let activo = true;

    obtenerProductos()
      .then(datos => {

        if (activo) {
          setProductos(datos);
        }

      })
      .catch(error => {

        if (activo) {
          setErrorCatalogo(
            "No se pudieron cargar los productos: " +
            error.message
          );
        }

      }).finally(() => { if (activo) setCargando(false); });

    return () => {
      activo = false;
    };

  }, []);


  // =============================================
  // 7. VALIDAR COMPATIBILIDAD CON EL BACKEND
  // =============================================

  useEffect(() => {

    let activo = true;

    const componentesSeleccionados = Object.fromEntries(
      Object.entries(seleccion).filter(
        ([, id]) => id !== undefined && id !== null
      )
    );

    // Si no hay piezas, no necesitamos consultar.

    if (Object.keys(componentesSeleccionados).length === 0) {

      setResultado(null);
      setValidando(false);
      setError("");

      return;
    }

    setValidando(true);
    setResultado(null);
    setError("");

    // La compatibilidad se comprueba en Spring Boot.

    validarArmado(componentesSeleccionados)
      .then(respuesta => {

        if (!activo) return;

        setResultado(respuesta);
        setError("");

      })
      .catch(error => {

        if (!activo) return;

        setResultado(null);

        setError(
          "No se pudo validar el computador: " +
          error.message
        );

      })
      .finally(() => {

        if (activo) {
          setValidando(false);
        }

      });

    return () => {
      activo = false;
    };

  }, [seleccion]);


  // =============================================
  // 8. FILTRAR COMPONENTES COMPATIBLES
  // =============================================

  useEffect(() => {

    let activo = true;

    if (!soloCompatibles) {

      setCompatibles({});
      setErrorFiltro("");

      return;
    }

    setCompatibles({});
    setErrorFiltro("");

    Promise.all(

      SECCIONES.map(async seccion => {

        // Solo enviamos los otros componentes.
        // Así se puede reemplazar una pieza.

        const otrosComponentes = SECCIONES
          .filter(
            item =>
              item.codigo !== seccion.codigo &&
              seleccion[item.codigo]
          )
          .map(
            item => Number(seleccion[item.codigo])
          );

        const productosEncontrados =
          await productosCompatibles(
            seccion.codigo,
            otrosComponentes
          );

        return [
          seccion.codigo,
          productosEncontrados.map(
            producto => Number(producto.id)
          )
        ];

      })

    )
      .then(pares => {

        if (activo) {
          setCompatibles(Object.fromEntries(pares));
        }

      })
      .catch(error => {

        if (!activo) return;

        setCompatibles({});

        setErrorFiltro(
          "No se pudo aplicar el filtro: " +
          error.message
        );

      });

    return () => {
      activo = false;
    };

  }, [seleccion, soloCompatibles]);


  // =============================================
  // 9. SELECCIONAR UN COMPONENTE
  // =============================================

  function handleSeleccionarPieza(codigo, valor) {

    setAgregado("");
    setResultado(null);

    setSeleccion(anterior => {

      const nuevaSeleccion = { ...anterior };

      if (valor) {

        nuevaSeleccion[codigo] = Number(valor);

      } else {

        delete nuevaSeleccion[codigo];

      }

      return nuevaSeleccion;

    });
  }


  // =============================================
  // 10. AGREGAR COMPUTADOR AL CARRITO
  // =============================================

  function handleAgregarAlCarrito() {

    if (!puedeAgregar) {
      return;
    }

    if (!agregarEquipoAlCarrito(elegidos.map(producto => ({ producto, cantidad: 1 })))) {
      setAgregado("No hay stock suficiente para agregar el equipo completo.");
      return;
    }
    setAgregado("Los ocho componentes fueron agregados al carrito.");
  }


  // =============================================
  // 11. OBTENER CANDIDATOS POR CATEGORÍA
  // =============================================

  function obtenerCandidatos(seccion) {

    return productos.filter(producto => {

      const perteneceCategoria =
        producto.categoria === seccion.categoria;

      if (!perteneceCategoria) {
        return false;
      }

      if (!soloCompatibles) {
        return true;
      }

      const permitidos = compatibles[seccion.codigo];

      // Mientras no tengamos una lista verificada,
      // conservamos las opciones originales.

      if (!permitidos) {
        return true;
      }

      const seleccionado =
        Number(seleccion[seccion.codigo]) === Number(producto.id);

      return (
        permitidos.includes(Number(producto.id)) ||
        seleccionado
      );

    });
  }


  // =============================================
  // 12. INTERFAZ DEL ARMADOR
  // =============================================

  return (

    <main className="armador armador-pc container py-4 py-lg-5">

      <header className="armador-hero">
        <div><span className="armador-etiqueta">PC-SHOP · ARMADOR 2D</span><h1>Arma tu PC</h1><p>Elige tus componentes y comprueba sus compatibilidades básicas con el servidor.</p></div>
        <i className="bi bi-pc-display-horizontal" aria-hidden="true" />
      </header>
      {cargando && <p role="status">Cargando componentes…</p>}
      {errorCatalogo && <p role="alert" className="alert alert-danger">{errorCatalogo}</p>}
      <div className="armador-progreso mb-4">
        <h2>Tu configuración</h2>
        <label htmlFor="progreso-armado">Categorías seleccionadas: {elegidos.length} de {SECCIONES.length}</label>
        <div className="armador-barra"><progress id="progreso-armado" value={elegidos.length} max={SECCIONES.length}/><span style={{width: `${100 * elegidos.length / SECCIONES.length}%`}} /></div>
        <button className="armador-secundario" type="button" disabled={!elegidos.length} onClick={() => { setSeleccion({}); setResultado(null); setAgregado(""); }}>Reiniciar configuración</button>
      </div>

      {/* ERRORES DE LA API */}

      {error && (

        <div className="alert alert-danger" role="alert">
          {error}
        </div>

      )}

      {errorFiltro && (

        <div className="alert alert-warning" role="alert">
          {errorFiltro}
        </div>

      )}


      {/* FILTRO DE COMPATIBILIDAD */}

      <div className="form-check form-switch mb-4">

        <input
          className="form-check-input"
          id="mostrarCompatibles"
          type="checkbox"
          checked={soloCompatibles}
          onChange={evento =>
            setSoloCompatibles(evento.target.checked)
          }
        />

        <label
          className="form-check-label"
          htmlFor="mostrarCompatibles"
        >
          Mostrar solo componentes compatibles
          con mi selección
        </label>

      </div>


      <div className="row g-4">

        {/* =====================================
            PANEL IZQUIERDO: COMPONENTES
        ===================================== */}

        <div className="col-lg-6">

          <div className="armador-resumen">

            <h2>1. Selecciona tus piezas</h2>

            {SECCIONES.map(seccion => {

              const candidatos =
                obtenerCandidatos(seccion);

              return (

                <details className="armador-categoria mb-3" key={seccion.codigo} open={seccion.codigo === "CPU" || undefined}>
                  <summary><i className={`bi ${seccion.icono} armador-icono`} aria-hidden="true" />
                    <span className="armador-categoria-nombre"><strong>{seccion.titulo}</strong><small>{elegidos.find(p => Number(p.id) === seleccion[seccion.codigo])?.nombre || "Pendiente"}</small></span>
                    {seleccion[seccion.codigo] && <span className="armador-seleccionada"><i className="bi bi-check-circle-fill" /> Seleccionada</span>}
                    <i className="bi bi-chevron-down armador-flecha" aria-hidden="true" />
                  </summary>
                  <fieldset className="armador-opciones"><legend className="visually-hidden">{seccion.titulo}</legend>
                    {candidatos.map(producto => <label className="armador-opcion" key={producto.id}>
                      <input type="radio" name={`armador-${seccion.codigo}`} checked={seleccion[seccion.codigo] === Number(producto.id)} disabled={Number(producto.stock) <= 0} onChange={() => handleSeleccionarPieza(seccion.codigo, producto.id)} />
                      <span className="armador-imagen">{producto.imagen ? <img src={resolverImagen(producto.imagen)} alt="" loading="lazy" /> : <i className="bi bi-image" />}</span>
                      <span><strong>{producto.nombre}</strong><small>${Number(producto.precio).toLocaleString("es-CL")} · Stock: {producto.stock}</small></span>
                    </label>)}
                    {!candidatos.length && <p className="armador-nota">No hay opciones disponibles.</p>}
                    {seleccion[seccion.codigo] && <button type="button" className="armador-secundario" onClick={() => handleSeleccionarPieza(seccion.codigo, "")}>Quitar selección</button>}
                  </fieldset>
                </details>
              );

            })}

          </div>

        </div>


        {/* =====================================
            PANEL DERECHO: COMPUTADOR 2D
        ===================================== */}

        <div className="col-lg-6">

          <div className="armador-resumen armador-vista-panel">

            <h2>2. Tu PC en vista 2D</h2>


            {/* DIBUJO DEL COMPUTADOR */}

            <div
              className="armador-vista"
              aria-label="Representación 2D de los componentes del PC"
            >

              <div className="pc-chasis">

                {/* PLACA MADRE */}

                <div
                  className={
                    `pc-placa ${seleccion.PLACA ? "activo" : ""}`
                  }
                >

                  {/* PROCESADOR */}

                  <div
                    className={
                      `pc-cpu ${seleccion.CPU ? "activo" : ""}`
                    }
                  >
                    <span>CPU</span>
                  </div>


                  {/* MEMORIA RAM */}

                  <div
                    className={
                      `pc-ram ${seleccion.RAM ? "activo" : ""}`
                    }
                  >
                    RAM
                  </div>


                  {/* SSD */}

                  <div
                    className={
                      `pc-ssd ${seleccion.SSD ? "activo" : ""}`
                    }
                  >
                    SSD
                  </div>


                  {/* COOLER */}

                  <div
                    className={
                      `pc-cooler ${seleccion.COOLER ? "activo" : ""}`
                    }
                  >
                    ✧
                  </div>


                  {/* TARJETA GRÁFICA */}

                  <div
                    className={
                      `pc-gpu ${seleccion.GPU ? "activo" : ""}`
                    }
                  >
                    GPU
                  </div>

                </div>


                {/* FUENTE DE PODER */}

                <div
                  className={
                    `pc-fuente ${seleccion.FUENTE ? "activo" : ""}`
                  }
                >
                  FUENTE
                </div>


                {/* GABINETE */}

                <div className="pc-indicador">

                  {seleccion.GABINETE
                    ? "GABINETE SELECCIONADO"
                    : "GABINETE PENDIENTE"}

                </div>

              </div>

            </div>


            <div className="mt-3">{elegidos.map(p => <article className="armador-linea" key={p.id}><span className="armador-imagen">{p.imagen && <img src={resolverImagen(p.imagen)} alt="" />}</span><div><h3>{p.nombre}</h3><p>${Number(p.precio).toLocaleString("es-CL")}</p></div></article>)}</div>
            {/* TOTAL DEL ARMADO */}

            <div className="armador-total">

              <span>
                Total de piezas seleccionadas
              </span>

              <strong>
                ${total.toLocaleString("es-CL")}
              </strong>

            </div>


            {/* =====================================
                ESTADO DE VALIDACIÓN
            ===================================== */}

            {validando && (

              <p className="armador-info mt-3">
                Comprobando compatibilidad...
              </p>

            )}


            {!validando && !resultado && !error && (

              <p className="armador-info mt-3">

                Selecciona componentes para
                comprobar su compatibilidad.

              </p>

            )}


            {/* =====================================
                RESULTADO DE COMPATIBILIDAD
            ===================================== */}

            {!validando && resultado && (

              <div
                className={
                  `alert ${
                    compatibleVerificado
                      ? "alert-success"
                      : esCompatible
                        ? "alert-info"
                        : "alert-warning"
                  } mt-3`
                }
                role="status"
              >

                <strong>

                  {compatibleVerificado

                    ? "Sin incompatibilidades detectadas según las reglas básicas"

                    : esCompatible

                      ? "Compatibilidad parcialmente verificada"

                      : `${problemas.length} problema(s) de compatibilidad`}

                </strong>


                {/* INCOMPATIBILIDADES DETECTADAS */}

                {problemas.length > 0 && (

                  <ul className="mt-2 mb-0">

                    {problemas.map((problema, indice) => (

                      <li key={indice}>

                        <strong>
                          {problema.regla}:
                        </strong>

                        {" "}

                        {problema.mensaje}

                      </li>

                    ))}

                  </ul>

                )}


                {/* AVISOS POR DATOS FALTANTES */}

                {avisos.length > 0 && (

                  <div className="mt-3">

                    <strong>
                      Información no verificada:
                    </strong>

                    <ul className="mt-2 mb-0">

                      {avisos.map((aviso, indice) => (

                        <li key={indice}>
                          {aviso}
                        </li>

                      ))}

                    </ul>

                  </div>

                )}

              </div>

            )}


            {/* INDICAR PIEZAS FALTANTES */}

            {completo && !hayStock && <p className="armador-error" role="alert">No hay stock suficiente considerando las unidades de tu carrito.</p>}
            {!completo && (

              <p className="small text-secondary mt-3">

                Completa las ocho categorías
                para comprar el computador armado.

              </p>

            )}


            {/* DATOS PENDIENTES */}

            {completo && avisos.length > 0 && (

              <p className="small text-warning mt-3">

                Hay especificaciones pendientes
                de verificar antes de agregar
                el armado al carrito.

              </p>

            )}


            {/* AGREGAR AL CARRITO */}

            <button

              type="button"

              className="btn boton-cyan w-100"

              disabled={!puedeAgregar}

              onClick={handleAgregarAlCarrito}

            >

              {validando
                ? "Validando componentes..."
                : "Agregar armado al carrito"}

            </button>


            {/* MENSAJE DE CONFIRMACIÓN */}

            {agregado && (

              <p
                className={agregado.startsWith("No hay") ? "armador-error mt-2" : "armador-estado mt-2"}
                role="status"
              >

                {agregado}

              </p>

            )}

          </div>

        </div>

      </div>

    </main>

  );

}
