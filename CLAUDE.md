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
- Cada proyecto nuevo necesita una forma 3D (`components/three/shapes.ts`), sus colores (`lib/projectTheme.ts`) y sus imágenes fijas: con el build de producción en marcha, `node scripts/forms.js http://localhost:3000` las genera todas (`public/forms/` para cuando no hay WebGL y `assets/og/` para la tarjeta social). El build necesita que exista `assets/og/<forma>.png`: la primera vez, copia otra.
- Las formas usan siempre las mismas 216 piezas y se tienen que entender sin explicación; los nombres y valores son etiquetas HTML (`labels`), no parte del 3D. Solo dibujan lo que ya diga `lib/data.ts` o el repositorio del proyecto.
- El 3D ocupa su propia caja (`components/three/Form.tsx`): nunca va detrás ni delante del texto, en ningún ancho.
- La disponibilidad se escribe solo en `personalInfo.availability` (`lib/data.ts`).
- BiciMAD: los datos son totales diarios, no viajes individuales, y el 8,3 % se obtiene con la meteorología observada del día, no con una previsión. No lo presentes de otra forma.
