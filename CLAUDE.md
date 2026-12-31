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
- Cada proyecto nuevo necesita una forma 3D (`components/three/shapes.ts`), sus colores (`lib/projectTheme.ts`) y una imagen fija de 760×760 en `assets/og/<forma>.png` para la tarjeta social.
- BiciMAD: los datos son totales diarios, no viajes individuales, y el 8,3 % se obtiene con la meteorología observada del día, no con una previsión. No lo presentes de otra forma.
