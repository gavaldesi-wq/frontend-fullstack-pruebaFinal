export function agregarLineas(carrito, lineas) {
  const siguiente = carrito.map(p => ({ ...p }));
  for (const { producto, cantidad = 1 } of lineas) {
    const unidades = Number(cantidad);
    const stock = Number(producto?.stock);
    if (producto?.id == null || !Number.isInteger(unidades) || unidades <= 0 || !Number.isFinite(stock)) return null;
    const indice = siguiente.findIndex(p => String(p.id) === String(producto.id));
    const acumulado = (indice < 0 ? 0 : Number(siguiente[indice].cantidad)) + unidades;
    if (!Number.isInteger(acumulado) || acumulado > stock) return null;
    const linea = { ...producto, cantidad: acumulado };
    if (indice < 0) siguiente.push(linea); else siguiente[indice] = linea;
  }
  return siguiente;
}
export function recuperarCarrito(raw) {
  try { const datos = JSON.parse(raw || "[]"); return Array.isArray(datos) ? datos.filter(p => p?.id != null && Number.isInteger(p.cantidad) && p.cantidad > 0) : []; }
  catch { return []; }
}
