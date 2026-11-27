import { useEffect, useState } from "react";
import AdminMenu from "./AdminMenu";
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
  return <main className="adminx admin-modern"><div className="container"><AdminMenu />
    <div className="adminx-header"><div><span className="adminx-kicker">GESTIÓN DE PEDIDOS</span><h1>Boletas y pedidos</h1><p>{boletas.length} boletas registradas</p></div></div>
    <section className="adminx-panel">
    {mensaje && <div role="status" className="alert alert-info">{mensaje}</div>}
    <div className="table-responsive adminx-tabla-wrap"><table className="table adminx-tabla align-middle">
      <thead><tr><th>Número</th><th>Comprador</th><th>Fecha</th><th>Total</th><th>Estado</th><th>Actualizar estado</th></tr></thead>
      <tbody>{boletas.map(b=><tr key={b.id}>
        <td>{b.id}</td><td>{b.correoCliente}</td><td>{new Date(b.fecha).toLocaleString("es-CL")}</td>
        <td>${b.total.toLocaleString("es-CL")}</td><td>{b.estado}</td>
        <td><select className="adminx-input" aria-label={`Estado de boleta ${b.id}`} value={b.estado} onChange={e=>actualizar(b.id,e.target.value)}>
          {b.estado === "PENDIENTE" && <option value="PENDIENTE">PENDIENTE</option>}
          {ESTADOS.map(e=><option key={e} value={e}>{e}</option>)}</select></td>
      </tr>)}</tbody>
    </table></div>
  </section></div></main>;
}
