import { describe, it, expect } from "vitest";
import { calcularGiro } from "../src/js/ruleta";
describe("Destino de giro GSAP", () => {
  it("realiza al menos cinco vueltas completas", () => {
    expect(calcularGiro(0, 2, 6)).toBeGreaterThanOrEqual(1800);
  });
  it("alinea cada premio con el puntero superior tras giros repetidos", () => {
    let anterior = 0;
    for (let i = 0; i < 6; i++) {
      const siguiente = calcularGiro(anterior, i, 6);
      expect((siguiente + (i + .5) * 60) % 360).toBe(0);
      expect(siguiente - anterior).toBeGreaterThanOrEqual(1800);
      anterior = siguiente;
    }
  });
});
