import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/en-vivo/almacen", async () => (await import("@/lib/en-vivo/__tests__/almacen-memoria")).almacenEnMemoria());

const acceso = vi.fn();
vi.mock("@/lib/en-vivo/acceso", () => ({ verificarAccesoEnVivo: () => acceso() }));
vi.mock("@/lib/en-vivo/conexiones", () => ({ conexionCanva: async () => null }));

const analytics = { fila: null as null | { schema: Record<string, unknown>; updateSchema: ReturnType<typeof vi.fn> } };
const analyticsPropia = vi.fn(async () => analytics.fila);
vi.mock("@/lib/analytics", () => ({ analyticsPropia: (...a: unknown[]) => analyticsPropia(...(a as [])) }));

import { archivos } from "@/lib/en-vivo/__tests__/almacen-memoria";
import type { Pieza } from "@/lib/en-vivo/tipos";
import { POST } from "../route";

const pieza = (cambios: Partial<Pieza> = {}): Pieza => ({
  formato: "en-vivo",
  url: "https://www.lasillavacia.com/nota",
  titularNota: "Nota",
  titular: "El Congreso hunde la reforma",
  texto: "Texto",
  foto: null,
  cabezas: [],
  etiquetas: [],
  ajustes: { foto: { dx: 0, dy: 0 }, etiquetas: [] },
  encuadre: null,
  ubicadas: [],
  base: null,
  imagen: null,
  motor: "plantilla",
  diseno: null,
  avisos: [],
  avisosGeometria: [],
  ...cambios,
});

async function pedir(body: Record<string, unknown>) {
  const r = await POST(new NextRequest("http://localhost/api/en-vivo/formato", { method: "POST", body: JSON.stringify(body) }));
  if (r.headers.get("Content-Type")?.includes("ndjson")) {
    const eventos = (await r.text()).split("\n").filter(Boolean).map((l) => JSON.parse(l));
    return { status: r.status, eventos, resultado: eventos.find((e) => e.tipo === "resultado") };
  }
  return { status: r.status, json: await r.json() };
}

beforeEach(() => {
  archivos.clear();
  acceso.mockResolvedValue({ negado: null, organizationId: "silla", userId: "u1", role: "USER" });
  analytics.fila = null;
  analyticsPropia.mockClear();
});

describe("POST /api/en-vivo/formato", () => {
  it("niega el paso a quien no tiene la herramienta", async () => {
    acceso.mockResolvedValue({ negado: { mensaje: "No", status: 403 } });
    expect((await pedir({ pieza: pieza(), formato: "silla-nacional" })).status).toBe(403);
  });

  it("rechaza un formato desconocido o una pieza que no es pieza", async () => {
    expect((await pedir({ pieza: pieza(), formato: "otro" })).status).toBe(400);
    expect((await pedir({ pieza: { url: 1 }, formato: "silla-nacional" })).status).toBe(400);
  });

  it(
    "rehace la imagen en el otro formato y lo anota en las analíticas propias",
    async () => {
      analytics.fila = { schema: { autofills_canva: 0 }, updateSchema: vi.fn() };
      const r = await pedir({ pieza: pieza(), formato: "silla-nacional", analyticsId: "a1" });
      expect(r.resultado.pieza.formato).toBe("silla-nacional");
      expect(archivos.has(r.resultado.pieza.imagen)).toBe(true);
      expect(analyticsPropia).toHaveBeenCalledWith("a1", "silla", "u1");
      expect(analytics.fila.updateSchema).toHaveBeenCalledWith(expect.objectContaining({ formato: "silla-nacional", motor: "plantilla" }));
    },
    60_000,
  );
});
