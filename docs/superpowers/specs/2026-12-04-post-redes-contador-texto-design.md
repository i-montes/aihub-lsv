# Post redes: contador de caracteres del texto del post

Fecha: 4 de diciembre de 2026. Rama: `feat/post-redes-contador-texto`.

## Tarea

Debajo del texto del post (la descripción que sale con la imagen) va un contador de caracteres. El máximo es 2.000 caracteres, pero es una guía, no un tope:
- Se puede seguir escribiendo después de 2.000.
- Si el texto pasa de 2.000, el contador se pone rojo.

## Diseño

- El contador va debajo del texto, tanto al editarlo («Editar texto») como al leerlo, para que se vea antes de publicar.
- Formato: `1.234 / 2.000 caracteres`. Si pasa de 2.000, el contador va en rojo y dice cuántos caracteres sobran.
- Se cuentan caracteres como los ve el lector: un emoji cuenta como uno (`[...texto].length`), no como dos unidades de UTF-16.
- Nada cambia en el servidor: publicar no corta ni rechaza el texto por largo. El texto de Instagram ya se corta a 2.200 en `textoInstagram`.

## Pruebas

- La función que cuenta (`contarCaracteres`, en `lib/en-vivo/texto-instagram.ts`, junto a la otra lógica de textos): emojis y tildes cuentan uno.
- La pantalla no tiene pruebas de componentes (como en el resto del repo).
