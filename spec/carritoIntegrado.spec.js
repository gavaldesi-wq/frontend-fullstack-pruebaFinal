import { describe, it, expect } from "vitest";
import { agregarLineas, recuperarCarrito } from "../src/js/carrito";
const producto = { id: 1, stock: 2, precio: 100 };
describe("Carrito integrado", () => {
  it("acumula unidades hasta el stock", () => { const uno = agregarLineas([], [{ producto }]); expect(agregarLineas(uno, [{ producto }])[0].cantidad).toBe(2); });
  it("rechaza exceso de stock", () => expect(agregarLineas([{ ...producto, cantidad: 2 }], [{ producto }])).toBeNull());
  it("rechaza cantidades inválidas", () => { for (const cantidad of [0, -1, 1.5, NaN]) expect(agregarLineas([], [{ producto, cantidad }])).toBeNull(); });
  it("no agrega parcialmente un armado", () => { const carrito = []; expect(agregarLineas(carrito, [{ producto }, { producto: { id: 2, stock: 0 } }])).toBeNull(); expect(carrito).toEqual([]); });
  it("recupera almacenamiento inválido", () => expect(recuperarCarrito("{oops")).toEqual([]));
});
