import { NextRequest } from "next/server";

import { analyticsPropia } from "@/lib/analytics";
import { verificarAccesoEnVivo } from "@/lib/en-vivo/acceso";
import { jsonError, respuestaPorPasos } from "@/lib/en-vivo/flujo";
import { esFormato } from "@/lib/en-vivo/geometria";
import { armar, esPieza, piezaConfiable } from "@/lib/en-vivo/pieza";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

/**
 * Pasa una pieza ya hecha a otro formato (En Vivo o Silla Nacional). No llama al modelo: la nota,
 * el texto, la foto y quién sale en ella siguen iguales; sólo se rehace la imagen.
 */
export async function POST(request: NextRequest) {
  const { negado, organizationId, userId } = await verificarAccesoEnVivo();
  if (negado) return jsonError(negado.mensaje, negado.status);

  const body = await request.json().catch(() => null);
  if (!esPieza(body?.pieza)) return jsonError("Falta la pieza.", 400);
  if (!esFormato(body.formato)) return jsonError("Formato desconocido.", 400);
  const formato = body.formato;

  return respuestaPorPasos(async (enviar) => {
    const anterior = await piezaConfiable(body.pieza);
    const pieza = anterior.formato === formato && anterior.imagen ? anterior : await armar({ ...anterior, formato }, organizationId, (paso) => enviar({ tipo: "progreso", paso }));

    const a = await analyticsPropia(body.analyticsId, organizationId, userId).catch(() => null);
    if (a) {
      const usoCanva = pieza.base?.huella !== anterior.base?.huella && pieza.motor === "canva";
      await a.updateSchema({
        formato,
        motor: pieza.motor,
        autofills_canva: (a.schema.autofills_canva ?? 0) + (usoCanva ? 1 : 0),
        updated_at: new Date(),
      });
    }

    enviar({ tipo: "resultado", pieza });
  });
}
