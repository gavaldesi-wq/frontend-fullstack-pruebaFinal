import DOMPurify from "dompurify";

export const LIMITE_DESCRIPCION = 1500;
const etiquetas = ["p", "br", "strong", "b", "em", "i", "s", "strike", "h2", "h3", "ul", "ol", "li", "blockquote", "hr", "code", "pre"];

export function sanitizarDescripcion(html) {
  return DOMPurify.sanitize(String(html ?? ""), { ALLOWED_TAGS: etiquetas, ALLOWED_ATTR: [], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false });
}

export function descripcionComoHTML(valor) {
  const texto = String(valor ?? "");
  if (!texto.trim()) return "";
  // Los registros antiguos contienen texto plano. No interpretarlo como HTML arbitrario.
  if (/^\s*<(p|h2|h3|ul|ol|blockquote|pre|hr)(?:\s|>)/i.test(texto)) return sanitizarDescripcion(texto);
  const seguro = texto.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return seguro.split(/\r?\n/).map(linea => `<p>${linea}</p>`).join("");
}
