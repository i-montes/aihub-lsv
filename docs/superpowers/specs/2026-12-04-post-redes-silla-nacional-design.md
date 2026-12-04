# Post redes: modo Silla Nacional

Fecha: 4 de diciembre de 2026. Rama: `feat/post-redes-silla-nacional`.

## Tarea

Post redes hoy arma sólo la pieza En Vivo. La redacción quiere un segundo formato, **Silla Nacional**, para las historias de la sección: la misma foto de portada, con un diseño un poco distinto (el de Canva). En la pantalla se escoge si la pieza es En Vivo o Silla Nacional.

## El formato, medido en Canva

Diseño de referencia: «Plantilla Silla Nacional – app web (no editar)» (DAHcx34XlV0), copia de la plantilla de la redacción. Las medidas se leyeron con la lectura estructurada del diseño, no a ojo:

| | En Vivo | Silla Nacional |
| --- | --- | --- |
| Capa fija | `plantilla/capa.png` | `plantilla/capa-silla-nacional.png` (degradado y grano iguales, sillas del logo azules `#338bfd`, recuadro azul «HISTORIA») |
| Etiqueta de sección | enVivo, x 66–345, y 781–839 | HISTORIA, x 55–436, y 782–830 |
| Titular | x 68, desde y 831,6, 931 de ancho, tamaño 110 | x 55, desde y 828,6, 932 de ancho, tamaño 124 |
| Común | MARTIN, interlineado 0,94, color `#e4dfd1`, hasta 4 renglones | igual |

La capa se exportó de Canva con fondo transparente (1080x1350), quitando la foto y el titular.

## Diseño

- `Pieza.formato`: `"en-vivo" | "silla-nacional"`. Una pieza vieja o sin el campo se toma como En Vivo (`piezaConfiable`).
- `plantilla.ts`: un formato por entrada (capa, posición, ancho y tamaño del titular). En Silla Nacional el tamaño baja hasta 88 para caber en 4 renglones (en En Vivo, hasta 76).
- `geometria.ts`: las zonas que una etiqueta de nombre no puede tapar dependen del formato (la etiqueta HISTORIA es más ancha y el titular empieza más a la izquierda).
- `pieza.ts`: el formato entra en la huella de la base, así que cambiarlo rehace la base. Canva (el plan B con service app) sólo arma En Vivo: Silla Nacional siempre va con la plantilla del servidor.
- Rutas:
  - `generar` recibe `formato`.
  - Nueva `POST /api/en-vivo/formato` (`{ pieza, formato, analyticsId }`) cambia el formato de una pieza ya hecha sin llamar al modelo. No vuelve a leer la nota ni a mirar la foto.
- Pantalla: un selector «En Vivo | Silla Nacional» arriba de Generar. Si ya hay pieza, cambiarlo la rehace en el otro formato. El archivo descargado se llama `silla-nacional-…` en ese formato.
- Analíticas: columna `formato` en `analytics_en_vivo` (migración `add_formato_analytics_en_vivo.sql`, valor por defecto `en-vivo`). Se guarda al generar y se actualiza al cambiar de formato. **La migración tiene que correr en producción antes de desplegar**: si no, las filas nuevas no se guardan.

## Fuera de alcance

- La segunda foto (evidencia) sigue con el logo de En Vivo.
- El texto del post es el mismo en los dos formatos.

## Pruebas

- `plantilla.test.ts`: Silla Nacional da 1080x1350, dibuja la capa azul y el titular más a la izquierda que En Vivo.
- `geometria`: una etiqueta no tapa el recuadro HISTORIA.
- `pieza.test.ts`: el formato cambia la huella, `piezaConfiable` deja En Vivo si falta o es otro valor.
- La ruta `formato`: acceso, formato inválido, rearma y actualiza analíticas propias.
