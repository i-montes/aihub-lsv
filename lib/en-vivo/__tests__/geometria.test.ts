import { describe, expect, it } from "vitest";

import { esFormato, ubicarEtiquetas, type Caja } from "../geometria";

const choca = (a: Caja, b: Caja) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;
const caja = (r: { left: number; top: number; width: number; height: number }): Caja => ({ x1: r.left, y1: r.top, x2: r.left + r.width, y2: r.top + r.height });

// Una cabeza baja y a la izquierda: debajo de la barbilla, la etiqueta caería sobre la etiqueta de sección.
const cabeza: Caja = { x1: 300, y1: 560, x2: 420, y2: 680 };
const HISTORIA: Caja = { x1: 55, y1: 782, x2: 436, y2: 830 };

describe("geometría por formato", () => {
  it("en Silla Nacional la etiqueta no tapa el recuadro HISTORIA", () => {
    const { etiquetas } = ubicarEtiquetas([{ persona: "Gustavo Petro", cargo: "Presidente", cabeza }], [cabeza], "silla-nacional");
    expect(etiquetas).toHaveLength(1);
    expect(choca(caja(etiquetas[0].recuadro), HISTORIA)).toBe(false);
  });

  it("En Vivo sigue siendo el formato por defecto", () => {
    const porDefecto = ubicarEtiquetas([{ persona: "Gustavo Petro", cargo: "Presidente", cabeza }], [cabeza]);
    const enVivo = ubicarEtiquetas([{ persona: "Gustavo Petro", cargo: "Presidente", cabeza }], [cabeza], "en-vivo");
    expect(porDefecto).toEqual(enVivo);
  });

  it("reconoce sólo los dos formatos", () => {
    expect(esFormato("en-vivo")).toBe(true);
    expect(esFormato("silla-nacional")).toBe(true);
    expect(esFormato("otro")).toBe(false);
    expect(esFormato(undefined)).toBe(false);
  });
});
