import { Link, useLocation } from "react-router-dom";
import { sesionActual, normalizarUsuario } from "../api/cliente";
import "./AdminPanel.css";

export default function AdminMenu() {
  const { pathname, search } = useLocation();
  const seccion = new URLSearchParams(search).get("seccion") || "productos";
  const usuario = sesionActual()?.usuario;
  const admin = usuario && normalizarUsuario(usuario).rol === "admin";
  const links = [
    ...(admin ? [
      ["/admin", "bi-box-seam", "Productos", pathname === "/admin" && seccion === "productos"],
      ["/admin?seccion=nuevo", "bi-plus-square", "Nuevo producto", pathname === "/admin" && ["nuevo", "editar"].includes(seccion)],
      ["/admin?seccion=categorias", "bi-grid", "Categorías", pathname === "/admin" && seccion === "categorias"],
      ["/admin/usuarios", "bi-people", "Usuarios", pathname === "/admin/usuarios"],
    ] : []),
    ["/admin/boletas", "bi-receipt", "Boletas", pathname === "/admin/boletas"],
  ];
  return <nav className="admin-menu" aria-label="Administración PC-SHOP">
    <div className="admin-menu-brand"><i className="bi bi-speedometer2" aria-hidden="true" /><span>PC-SHOP <small>Panel de gestión</small></span></div>
    <div className="admin-menu-links">{links.map(([to, icon, label, active]) => <Link key={to} to={to} className={active ? "active" : ""} aria-current={active ? "page" : undefined}><i className={`bi ${icon}`} aria-hidden="true" /> {label}</Link>)}</div>
    <Link className="admin-menu-store" to="/">← Tienda</Link>
  </nav>;
}
