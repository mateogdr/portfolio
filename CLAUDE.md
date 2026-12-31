# Portfolio — instrucciones para Claude

## Commits y PRs
- No añadas líneas `Co-Authored-By`, `Claude-Session` ni "Generated with Claude Code" en commits ni en PRs.
- Haz los commits con el autor `mateogdr <mateogdr.upm@gmail.com>` (en sesiones en la nube, ejecuta antes `git config user.name "mateogdr"` y `git config user.email "mateogdr.upm@gmail.com"`).

## Build local
- `npm run build` necesita `RESEND_API_KEY`; en local usa una falsa: `RESEND_API_KEY=re_dummy npm run build`.
- El contenido del portfolio está en `lib/data.ts`.

## CV
- Al cambiar `public/cv.pdf`, regenera también la imagen de la vista previa:
  `pdftoppm -png -r 220 -singlefile public/cv.pdf /tmp/cvprev` y convierte `/tmp/cvprev.png` a `public/cv-preview.webp` (ancho ~1800 px). Actualiza `width`/`height` en `components/home/CVModal.tsx` si cambian.

## Proyectos
- El orden de `lib/data.ts` es el de la web. Mundo Tenis va siempre el último y tiene `retiredBy: "nasdaq-100"`: desaparece solo al añadir un proyecto con ese id.
- Cada proyecto nuevo necesita su plano técnico en `components/plan/` (versión ancha y versión móvil, registrado en `components/plan/index.tsx`) y su imagen para la tarjeta social (`scripts/og-plans.js`). El plano solo dibuja lo que ya diga `lib/data.ts` o el repositorio del proyecto. Sin plano, el proyecto se muestra solo con texto.
- BiciMAD: los datos son totales diarios, no viajes individuales, y el 8,3 % se obtiene con la meteorología observada del día, no con una previsión. No lo presentes de otra forma.

## Diseño
- Fondo grafito azulado (`night`, `#141a25`), nunca negro puro. Cada sección tiene su propia superficie y su luz; `public/grain.png` evita las bandas de los degradados. Un solo color de acento (`beam`, `#7fa8ff`) y una sola tipografía (Mona Sans, ancha en los títulos). Los estilos comunes están en `app/globals.css`.
- Movimientos lentos, sin rebotes. Con movimiento reducido o sin JavaScript todo se ve completo.
- El bloque de la portada se dibuja en tiempo real con WebGL propio (`lib/block/`), sin librerías. `components/home/Block.tsx` lo abre con el scroll, baja la resolución si el equipo no llega y, si aun así no va fluido, deja la imagen fija. `public/block/closed.webp` y `open.webp` son capturas de ese mismo dibujo: hay que rehacerlas si cambian la geometría o la luz.
- Nada de secciones ancladas: scroll normal. Los proyectos van en una sola sección con pestañas y sus esquemas se dibujan en menos de 1 segundo.
- En `lib/data.ts`, `summary` es la versión corta de los textos del proyecto para la portada: solo resume lo que ya dicen los completos. `availability` es la única frase de disponibilidad.
