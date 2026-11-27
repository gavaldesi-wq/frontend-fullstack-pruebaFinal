// Las imágenes de /img se sirven mediante el gateway (proxy Vite/Nginx).
const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export function resolverImagen(ruta) {
  return typeof ruta === "string" && ruta.startsWith("/img/") ? base + ruta : ruta;
}
