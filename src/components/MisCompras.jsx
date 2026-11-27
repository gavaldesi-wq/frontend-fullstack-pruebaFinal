import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { misCompras } from "../api/cliente";
export default function MisCompras() {
  const [compras, setCompras] = useState([]); const [error, setError] = useState("");
  useEffect(() => {misCompras().then(setCompras).catch(e => setError(e.message));}, []);
  return <main className="container py-5"><h1 className="titulo-seccion">Mis compras</h1>
    <p>Boletas registradas en el servidor con precios históricos de compra.</p>
    {error && <div role="alert" className="alert alert-danger">{error}</div>}
    {!compras.length && !error && <p>No tienes compras registradas.</p>}
    {compras.map(b => <section className="card p-3 mb-3" key={b.id}>
      <div className="d-flex flex-wrap justify-content-between gap-2"><strong>Boleta N° {b.id}</strong>
        <span>Estado: <strong>{b.estado}</strong></span><span>{new Date(b.fecha).toLocaleString("es-CL")}</span></div>
      <ul className="mt-3">{b.items.map((i, n) => <li key={n}>{i.cantidad} × {i.nombre} · ${i.subtotal.toLocaleString("es-CL")}</li>)}</ul>
      <p><strong>Total: ${b.total.toLocaleString("es-CL")}</strong></p>
    </section>)}
    <Link to="/productos" className="btn boton-cyan">Seguir comprando</Link>
  </main>;
}
