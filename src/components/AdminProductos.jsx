import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AdminMenu from "./AdminMenu";
import { api, obtenerProductos, guardarProducto, borrarProducto, obtenerCategorias, subirImagen } from "../api/cliente";
import EditorDescripcion from "./EditorDescripcion";
import { descripcionComoHTML, LIMITE_DESCRIPCION } from "../js/descripcionEnriquecida";
import { validarProducto } from "../js/validacionesProductos";

const formularioVacio = {
  codigo: "", nombre: "", categoria: "", marca: "", modelo: "", precio: "",
  stock: "", stockCritico: "5", imagen: "", descripcionCorta: "", destacado: false,
  descripcionLarga: "", especificacionesTexto: ""
};
function AdminProductos() {
  const [params, setParams] = useSearchParams();
  const seccion = params.get("seccion") || "productos";
  const mostrarFormulario = seccion === "nuevo" || seccion === "editar";
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("");
  const [pagina, setPagina] = useState(1);
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [idEditando, setIdEditando] = useState(null);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [mensaje, setMensaje] = useState("");
  const [errores, setErrores] = useState({});
  const [imagenArchivo, setImagenArchivo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [categoriaNueva, setCategoriaNueva] = useState({ codigo: "", nombre: "" });

  async function cargar() {
    const [lista, cats] = await Promise.all([obtenerProductos(), obtenerCategorias()]);
    setProductos(lista); setCategorias(cats);
  }
  useEffect(() => { cargar().catch(e => setMensaje(e.message)); }, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function manejarCambio(evento) {
    const { name, value, type, checked } = evento.target;
    setFormulario(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }
  function imagenSeleccionada(evento) {
    const file = evento.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setMensaje("La imagen debe ser JPG, PNG o WEBP y pesar como máximo 5 MB.");
      evento.target.value = ""; return;
    }
    setImagenArchivo(file);
    setPreview(URL.createObjectURL(file));
    setMensaje("");
  }
  function limpiarFormulario() {
    setFormulario(formularioVacio);setIdEditando(null);setErrores({});
    setImagenArchivo(null);setPreview(null);
  }
  function manejarEdicion(producto, navegar = true) {
    setIdEditando(producto.id);
    setFormulario({
      codigo: producto.codigo || "", nombre: producto.nombre || "", categoria: producto.categoria || "",
      marca: producto.marca || "", modelo: producto.modelo || "", precio: String(producto.precio ?? ""),
      stock: String(producto.stock ?? ""), stockCritico: String(producto.stockCritico ?? 5),
      imagen: producto.imagen || "", descripcionCorta: producto.descripcionCorta || "",
      descripcionLarga: producto.descripcionLarga || "",
      destacado: Boolean(producto.destacado),
      especificacionesTexto: Object.entries(producto.especificaciones || {}).map(([k, v]) => `${k}=${v}`).join("\n")
    });
    setImagenArchivo(null);setPreview(null);setErrores({});setMensaje("");
    if (navegar) setParams({ seccion: "editar", id: String(producto.id) });
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  useEffect(() => {
    if (seccion === "editar") {
      const producto = productos.find(p => String(p.id) === params.get("id"));
      if (producto && producto.id !== idEditando) manejarEdicion(producto, false);
    } else if (idEditando !== null || seccion === "nuevo") {
      limpiarFormulario();
    }
  // Synchronize the form only when navigating or loading the product list.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seccion, params.get("id"), productos]);

  async function manejarRegistro(evento) {
    evento.preventDefault();setMensaje("");
    const errs = validarProducto({ ...formulario, id: idEditando }, productos);
    if (formulario.codigo.trim().length < 3) errs.codigo = "Código mínimo de 3 caracteres.";
    if (!/^(0|[1-9]\d*)$/.test(formulario.stockCritico)) errs.stockCritico = "Debe ser un entero no negativo.";
    if (!categorias.some(c => c.nombre === formulario.categoria)) errs.categoria = "Selecciona una categoría existente.";
    const especificaciones = {};
    for (const line of formulario.especificacionesTexto.split("\n")) {
      if (!line.trim()) continue;
      const index = line.indexOf("=");
      if (index <= 0 || index === line.length - 1) { errs.especificacionesTexto = "Usa una línea por dato: clave=valor"; break; }
      especificaciones[line.slice(0, index).trim()] = line.slice(index + 1).trim();
    }
    const descripcionLarga = descripcionComoHTML(formulario.descripcionLarga || formulario.descripcionCorta);
    if (descripcionLarga.length > LIMITE_DESCRIPCION) errs.descripcionLarga = "La descripción con formato no puede superar 1500 caracteres.";
    setErrores(errs);
    if (Object.keys(errs).length) { setMensaje("Corrige los campos indicados."); return; }
    const original = productos.find(p => p.id === idEditando);
    const payload = {
      ...formulario, codigo: formulario.codigo.trim(), nombre: formulario.nombre.trim(),
      categoria: formulario.categoria, marca: formulario.marca.trim(), modelo: formulario.modelo.trim(),
      precio: Number(formulario.precio), stock: Number(formulario.stock), stockCritico: Number(formulario.stockCritico),
      imagen: formulario.imagen || "/favicon.svg", descripcionCorta: formulario.descripcionCorta.trim(),
      descripcionLarga, especificaciones, caracteristicas: original?.caracteristicas || [],
      precioAnterior: original?.precioAnterior ?? null, oferta: Boolean(original?.oferta)
    };
    delete payload.especificacionesTexto;
    setOcupado(true);
    try {
      const guardado = await guardarProducto(payload, idEditando);
      if (imagenArchivo) await subirImagen(guardado.id, imagenArchivo);
      await cargar();limpiarFormulario();setParams({});setMensaje("Producto guardado correctamente en MySQL.");
    } catch(e) { setMensaje(e.message); }
    finally { setOcupado(false); }
  }
  async function manejarEliminacion(producto) {
    if (!window.confirm(`¿Eliminar ${producto.nombre}?`)) return;
    try { await borrarProducto(producto.id);await cargar();setMensaje("Producto eliminado."); }
    catch(e) { setMensaje(e.message); }
  }
  async function crearCategoria(evento) {
    evento.preventDefault();
    try {await api("/api/v1/categorias", { method: "POST", body: categoriaNueva });
      setCategoriaNueva({ codigo: "", nombre: "" });await cargar();setMensaje("Categoría creada.");
    } catch(e) {setMensaje(e.message);}
  }
  async function renombrarCategoria(c) {
    const nombre = window.prompt("Nuevo nombre de categoría", c.nombre);
    if (!nombre || nombre === c.nombre) return;
    try { await api(`/api/v1/categorias/${c.id}`, {method:"PUT",body:{nombre}});await cargar();setMensaje("Categoría actualizada."); }
    catch(e) {setMensaje(e.message);}
  }
  async function eliminarCategoria(id) {
    if (!window.confirm("¿Eliminar esta categoría? Solo es posible si no tiene productos.")) return;
    try {await api(`/api/v1/categorias/${id}`, {method:"DELETE"});await cargar();}
    catch(e){setMensaje(e.message);}
  }
  const obtenerEstado = p => Number(p.stock) === 0 ? "Sin stock" : Number(p.stock) <= Number(p.stockCritico) ? "Stock crítico" : "Disponible";

  const filtrados = productos.filter(p => (!filtro || p.categoria === filtro) &&
    [p.nombre, p.codigo, p.marca, p.modelo].some(v => String(v ?? "").toLowerCase().includes(busqueda.trim().toLowerCase())));
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / 10));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = filtrados.slice((paginaActual - 1) * 10, paginaActual * 10);

  return (
    <main className="adminx admin-modern">
      <div className="container">
        <AdminMenu />
        <div className="adminx-header">
          <div><span className="adminx-kicker">GESTIÓN DE CATÁLOGO</span>
            <h1>{mostrarFormulario ? (seccion === "editar" ? "Editar producto" : "Nuevo producto") : seccion === "categorias" ? "Categorías" : "Productos"}</h1>
            <p>{mostrarFormulario ? "Completa la ficha del producto." : seccion === "categorias" ? "Organiza las familias del catálogo." : "Consulta y administra el inventario de la tienda."}</p>
          </div>
          <div className="adminx-header-links">
            {mostrarFormulario ? <Link to="/admin" className="adminx-link-secundario">← Volver a productos</Link> : <Link to="/admin?seccion=nuevo" className="adminx-link-principal">+ Nuevo producto</Link>}
          </div>
        </div>
        {mensaje && <p className="adminx-mensaje admin-notice" role="status">{mensaje}</p>}
        {mostrarFormulario && seccion === "editar" && idEditando === null && <p className="adminx-mensaje">Buscando producto para editar…</p>}
        {mostrarFormulario && (seccion !== "editar" || idEditando !== null) && (
        <section className="adminx-panel">
          <div className="adminx-panel-titulo">
            <div>
              <h2>{idEditando !== null ? "Editar producto" : "Registrar producto"}</h2>
              <p>Completa los datos del producto.</p>
            </div>
          </div>

          <form onSubmit={manejarRegistro} className="row g-3" noValidate>
            {[
              ["codigo", "Código", "text"],
              ["nombre", "Nombre", "text"],
              ["marca", "Marca", "text"],
              ["modelo", "Modelo", "text"],
              ["precio", "Precio", "number"],
              ["stock", "Stock", "number"],
              ["stockCritico", "Stock crítico", "number"]
            ].map(([campo, etiqueta, tipo]) => (
              <div className="col-12 col-md-6" key={campo}>
                <label className="adminx-label" htmlFor={campo}>{etiqueta}</label>
                <input
                  id={campo}
                  name={campo}
                  type={tipo}
                  min={campo === "precio" ? "1" : ["stock", "stockCritico"].includes(campo) ? "0" : undefined}
                  className="adminx-input"
                  value={formulario[campo]}
                  onChange={manejarCambio}
                />
                {errores[campo] && <small className="adminx-error">{errores[campo]}</small>}
              </div>
            ))}

            <div className="col-12 col-md-6">
              <label className="adminx-label" htmlFor="categoriaSelector">Categoría registrada</label>
              <select id="categoriaSelector" name="categoria" className="adminx-input" value={formulario.categoria} onChange={manejarCambio}>
                <option value="">Seleccionar categoría</option>
                {categorias.map(c => <option value={c.nombre} key={c.id}>{c.nombre}</option>)}
              </select>
              {errores.categoria && <small className="adminx-error">{errores.categoria}</small>}
            </div>
            <div className="col-12 col-md-6">
              <label className="adminx-label">Imagen del producto (JPG, PNG o WEBP, hasta 5 MB)</label>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="adminx-input" onChange={imagenSeleccionada} />
              {(preview || formulario.imagen) && <img src={preview || formulario.imagen} alt="Vista previa" style={{height:120,maxWidth:"100%",objectFit:"contain",marginTop:8}} />}
            </div>
            <div className="col-12">
              <label className="adminx-label" htmlFor="especificacionesTexto">Especificaciones técnicas (una por línea, clave=valor)</label>
              <textarea id="especificacionesTexto" name="especificacionesTexto" rows={4} className="adminx-input adminx-textarea" value={formulario.especificacionesTexto} onChange={manejarCambio} placeholder={"socket=AM5\ntipoRam=DDR5\nconsumoW=65"} />
              {errores.especificacionesTexto && <small className="adminx-error">{errores.especificacionesTexto}</small>}
            </div>
            <div className="col-12">
              <label className="adminx-label" htmlFor="descripcionCorta">Descripción corta</label>
              <textarea
                id="descripcionCorta"
                name="descripcionCorta"
                rows="3"
                className="adminx-input adminx-textarea"
                value={formulario.descripcionCorta}
                onChange={manejarCambio}
              />
              {errores.descripcionCorta && <small className="adminx-error">{errores.descripcionCorta}</small>}
            </div>
            <div className="col-12">
              <label className="adminx-label" htmlFor="descripcionLarga">Descripción larga (editor Tiptap)</label>
              <EditorDescripcion valor={formulario.descripcionLarga} disabled={ocupado} onChange={valor => setFormulario(prev => ({ ...prev, descripcionLarga: valor }))} />
              {errores.descripcionLarga && <small className="adminx-error">{errores.descripcionLarga}</small>}
            </div>

            <div className="col-12">
              <label className="adminx-check">
                <input
                  type="checkbox"
                  name="destacado"
                  checked={formulario.destacado}
                  onChange={manejarCambio}
                />
                Mostrar como producto destacado
              </label>
            </div>

            <div className="col-12 adminx-actions">
              <button type="submit" disabled={ocupado} className="adminx-btn-primary">
                {idEditando !== null ? "Guardar cambios" : "Registrar producto"}
              </button>

              {idEditando !== null && (
                <button type="button" className="adminx-btn-secondary" onClick={() => { limpiarFormulario(); setParams({}); }}>
                  Cancelar edición
                </button>
              )}
            </div>
          </form>

        </section>)}

        {seccion === "categorias" && <section className="adminx-panel">
          <div className="adminx-panel-titulo"><h2>Categorías</h2></div>
          <form onSubmit={crearCategoria} className="row g-2 mb-3">
            <div className="col-md-3"><input required pattern="[A-Z0-9_]{2,35}" className="adminx-input" placeholder="Código (ej. RED)" value={categoriaNueva.codigo} onChange={e=>setCategoriaNueva(x=>({...x,codigo:e.target.value.toUpperCase()}))} /></div>
            <div className="col-md-5"><input required className="adminx-input" placeholder="Nombre de categoría" value={categoriaNueva.nombre} onChange={e=>setCategoriaNueva(x=>({...x,nombre:e.target.value}))} /></div>
            <div className="col-md-4"><button className="adminx-btn-primary" type="submit">Agregar categoría</button></div>
          </form>
          <div className="d-flex flex-wrap gap-2">{categorias.map(c=><span className="admin-category" key={c.id}>{c.nombre} <button className="btn btn-sm btn-link" onClick={()=>renombrarCategoria(c)} type="button">Editar</button> <button className="btn btn-sm btn-link text-danger" onClick={()=>eliminarCategoria(c.id)} type="button">Eliminar</button></span>)}</div>
        </section>}
        {!mostrarFormulario && seccion !== "categorias" && <>
          <div className="admin-stat-grid">
            <div><span>Productos registrados</span><strong>{productos.length}</strong></div>
            <div><span>Stock crítico</span><strong>{productos.filter(p => p.stock > 0 && p.stock <= p.stockCritico).length}</strong></div>
            <div><span>Sin stock</span><strong>{productos.filter(p => Number(p.stock) === 0).length}</strong></div>
          </div>
        <section className="adminx-panel">
          <div className="adminx-panel-titulo adminx-panel-titulo-fila">
            <div>
              <h2>Productos registrados</h2>
              <p>{productos.length} productos en el catálogo.</p>
            </div>
          </div>

          <div className="admin-filters">
            <input className="adminx-input" aria-label="Buscar productos" placeholder="Buscar por nombre, código o marca…" value={busqueda} onChange={e => { setBusqueda(e.target.value); setPagina(1); }} />
            <select className="adminx-input" aria-label="Filtrar categoría" value={filtro} onChange={e => { setFiltro(e.target.value); setPagina(1); }}>
              <option value="">Todas las categorías</option>{categorias.map(c => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
            </select>
          </div>
          <div className="table-responsive adminx-tabla-wrap">
            <table className="table adminx-tabla align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((producto) => (
                  <tr key={producto.id}>
                    <td>{producto.id}</td>
                    <td><strong>{producto.nombre}</strong><small className="admin-product-code">{producto.codigo}</small></td>
                    <td>{producto.categoria}</td>
                    <td>${Number(producto.precio).toLocaleString("es-CL")}</td>
                    <td>{producto.stock} (crítico ≤ {producto.stockCritico})</td>
                    <td>
                      <span className={`adminx-estado ${Number(producto.stock) === 0 ? "agotado" : Number(producto.stock) <= Number(producto.stockCritico) ? "bajo" : "disponible"}`}>
                        {obtenerEstado(producto)}
                      </span>
                    </td>
                    <td>
                      <div className="adminx-table-actions">
                        <button type="button" className="adminx-btn-editar" onClick={() => manejarEdicion(producto)}>Editar</button>
                        <button type="button" className="adminx-btn-eliminar" onClick={() => manejarEliminacion(producto)}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {visibles.length === 0 && <tr><td colSpan={7}>No hay productos que coincidan.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="admin-pagination">
            <span>{filtrados.length} resultados · Página {paginaActual} de {totalPaginas}</span>
            <div><button type="button" className="adminx-btn-secondary" disabled={paginaActual <= 1} onClick={() => setPagina(paginaActual - 1)}>Anterior</button> <button type="button" className="adminx-btn-secondary" disabled={paginaActual >= totalPaginas} onClick={() => setPagina(paginaActual + 1)}>Siguiente</button></div>
          </div>
        </section></>}
      </div>
    </main>
  );
}

export default AdminProductos;
