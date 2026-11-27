const iconos = {
  exito: "check-circle",
  error: "exclamation-circle",
  advertencia: "exclamation-triangle",
};

export default function Aviso({ tipo = "exito", children }) {
  return (
    <div className={`aviso-estado aviso-${tipo}`} role={tipo === "error" ? "alert" : "status"} aria-atomic="true">
      {children && <><i className={`bi bi-${iconos[tipo]}`} aria-hidden="true" /><div>{children}</div></>}
    </div>
  );
}
