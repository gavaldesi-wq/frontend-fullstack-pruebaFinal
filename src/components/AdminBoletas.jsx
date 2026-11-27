import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/cliente";
const ESTADOS = ["PAGADA", "ENVIADA", "ENTREGADA", "CANCELADA"];
export default function AdminBoletas() {
  const [boletas, setBoletas] = useState([]);const [mensaje, setMensaje] = useState("");
  async function cargar(){setBoletas(await api("/api/v1/boletas"));}
  useEffect(()=>{cargar().catch(e=>setMensaje(e.message));},[]);
  async function actualizar(id, estado){
    if(!window.confirm(`¿Cambiar boleta ${id} a ${estado}?`))return;
    try{await api(`/api/v1/boletas/${id}/estado`,{method:"PUT",body:{estado}});await cargar();setMensaje(`Boleta ${id} actualizada.`);}
    catch(e){setMensaje(e.message);}
  }
  return <main className="container py-5"><h1 className="titulo-seccion">Administración de boletas</h1>
    <Link to="/admin" className="btn btn-outline-primary mb-3">Administración de productos</Link>
    {mensaje && <div role="status" className="alert alert-info">{mensaje}</div>}
    <div className="table-responsive"><table className="table table-striped align-middle">
      <thead><tr><th>Número</th><th>Comprador</th><th>Fecha</th><th>Total</th><th>Estado</th><th>Actualizar estado</th></tr></thead>
      <tbody>{boletas.map(b=><tr key={b.id}>
        <td>{b.id}</td><td>{b.correoCliente}</td><td>{new Date(b.fecha).toLocaleString("es-CL")}</td>
        <td>${b.total.toLocaleString("es-CL")}</td><td>{b.estado}</td>
        <td><select className="form-select" aria-label={`Estado de boleta ${b.id}`} value={b.estado} onChange={e=>actualizar(b.id,e.target.value)}>
          {b.estado === "PENDIENTE" && <option value="PENDIENTE">PENDIENTE</option>}
          {ESTADOS.map(e=><option key={e} value={e}>{e}</option>)}</select></td>
      </tr>)}</tbody>
    </table></div>
  </main>;
}
