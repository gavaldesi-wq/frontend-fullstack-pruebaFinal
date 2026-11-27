export function calcularGiro(anterior, indice, total) {
  const destino = (360 - (indice + 0.5) * (360 / total)) % 360;
  return anterior + 5 * 360 + (destino - anterior % 360 + 360) % 360;
}
