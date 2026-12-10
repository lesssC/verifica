# Verifica

Piloto de un validador de accesibilidad para documentos PDF institucionales (guías y cronogramas de matrícula). Revisa el PDF **antes de publicarlo** y entrega un reporte en lenguaje claro de qué corregir, para que estudiantes con discapacidad visual que usan lector de pantalla o braille puedan leer fechas, montos y plazos sin depender de terceros.

## Qué verifica

| Criterio | WCAG | Severidad |
|---|---|---|
| Texto real (no imagen escaneada) | 1.4.5 | Error |
| PDF etiquetado (estructura y orden de lectura) | 1.3.1 | Error |
| Idioma definido | 3.1.1 | Error |
| Título del documento | 2.4.2 | Advertencia |
| Encabezados presentes y en orden | 2.4.6 | Advertencia |
| Tablas con celdas de encabezado | 1.3.1 | Error |
| Imágenes con texto alternativo | 1.1.1 | Error |

Un documento con algún **error** queda *no aprobado*; las advertencias no bloquean pero se reportan.

## Uso

```bash
npm install
npm run dev          # http://localhost:3000
npm test
npm run fixtures     # regenera los PDFs de ejemplo en fixtures/
```

API: `POST /api/verify` con el PDF como cuerpo (`content-type: application/pdf`) devuelve el reporte en JSON.

## Pruebas de accesibilidad de la interfaz

La propia interfaz apunta a WCAG 2.1 AA. Esto es lo que se ha comprobado y lo que no.

**Pruebas manuales**

| Fecha | Herramienta | Qué se comprobó | Resultado |
|---|---|---|---|
| 2026-12-04 | Narrador de Windows (Win + Ctrl + Enter), solo con teclado | La pantalla de verificar se escucha y, al terminar, el foco pasa al resultado y este se escucha | Correcto |
| 2026-12-10 | Narrador de Windows, NVDA y JAWS, solo con teclado | Subir un PDF y escuchar el resultado; abrir el engranaje y el panel de preferencias; navegar con teclado por toda la página | Correcto, según la persona que lo probó (detalle de lo anunciado no registrado) |

**Comprobaciones automáticas y de render** (Chromium, tema claro y oscuro)

- Contraste de texto medido sobre el render real: mínimo 7.2:1 en claro y 6.0:1 en oscuro.
- Anillo de foco con teclado: de 7.5 a 10:1 según el tema.
- Sin desbordes de 320 a 2560 px y con zoom de texto al 200 %.
- Un solo envío aunque se haga clic varias veces seguidas.
- Se revisó la apariencia en Firefox en tema claro y oscuro.

**Todavía no probado**

- VoiceOver (macOS e iOS). Las pruebas con lectores de pantalla las hizo la autora del proyecto, no personas usuarias de lector de pantalla en su día a día.
- Dispositivos móviles reales (solo se emuló en el navegador).
- Pruebas con estudiantes con discapacidad visual.

## Preferencias de lectura

Un engranaje en el header abre un panel (no modal: Esc, el botón de cerrar o un clic fuera lo cierran y el foco vuelve al engranaje). Cada opción lleva un icono dibujado en SVG (sprite en `public/index.html`) o, en las fuentes, una muestra «Aa» escrita con la fuente que representa. Las preferencias se guardan en el navegador de la persona, sin enviar nada al servidor) permite:

- **Idioma**: español o inglés. Cambia la interfaz y también los mensajes del informe (`?lang=es|en` en la API).
- **Tema**: claro, oscuro o del sistema, elegido con un botón y no solo por el sistema o el navegador.
- **Colores de estado**: estándar o apta para daltonismo (azul / naranja / violeta). Se eligió con simulación de protanopía, deuteranopía y tritanopía; la paleta estándar verde/ámbar/rojo se confundía en deuteranopía. El estado nunca depende solo del color: siempre va con texto.
- **Fuente**: del sistema, Atkinson Hyperlegible (baja visión) u OpenDyslexic (dislexia). Se sirven desde el proyecto, licencia SIL OFL (`public/fonts/`). El beneficio de OpenDyslexic varía entre personas y no está probado para todas.
- **Tamaño del texto**: del 80 % al 200 %.
- **Lectura cómoda** y **mostrar solo lo que hay que corregir**: más espacio entre líneas, palabras y letras, y menos tarjetas. Son ayudas pensadas para TDAH, no una "fuente para TDAH", que no existe.

No probado: estas opciones no se han validado con personas con dislexia, TDAH, daltonismo ni usuarias de lector de pantalla.

## CI/CD

Un solo repositorio, con workflows que se disparan según la parte que cambió (filtros por ruta, sin separar carpetas):

| Cambia… | CI (en PR y en `main`) | CD (al fusionar en `main`) |
|---|---|---|
| `public/**`, `src/browser.ts` | tipos, pruebas y empaquetado del navegador | publica **GitHub Pages** |
| `src/server.ts`, `Dockerfile`, `test/**`, `scripts/**`, `fixtures/**` | tipos, pruebas y construcción de la imagen Docker | publica la imagen en **ghcr.io** |
| `src/core.ts`, `src/messages.ts`, `package*.json` (compartido) | todo lo anterior | ambos despliegues |
| Solo documentación (`*.md`, `.impeccable/`) | no ejecuta nada | no despliega |

- `ci.yml`: el job `changes` decide qué partes tocó el cambio y el job final **`CI`** siempre corre; falla solo si alguno de los jobs ejecutados falló. Ese es el chequeo para marcar como requerido en las reglas de `main`, porque los jobs omitidos por los filtros no lo bloquean.
- `cd.yml`: construye y publica `ghcr.io/lesssc/verifica` con `latest` y `sha-<commit>`. Ejecutar la imagen: `docker run -p 3000:3000 ghcr.io/lesssc/verifica:latest`.
- `pages.yml`: ver la sección siguiente. Ambos CD también se pueden lanzar a mano (`workflow_dispatch`).
- Aún no hay despliegue automático del servidor a un host: la imagen queda lista para desplegarse donde se elija.

## Publicación como página (GitHub Pages)

La interfaz también se publica como sitio estático (`.github/workflows/pages.yml`, al fusionar en `main`). Ahí **el análisis corre en el navegador**: `pdf-lib` y `pdf.js` se empaquetan con esbuild (`npm run build:web` → `public/vendor/`, no versionado) y el PDF no se envía a ningún servidor.

- La lógica es la misma que usa el servidor (`src/core.ts`); se comprobó que el informe es idéntico en ambos caminos, en español e inglés, con los 4 PDFs de `fixtures/` y dos PDFs reales.
- El servidor Node y la imagen Docker siguen disponibles; la interfaz también analiza en el navegador cuando se sirve desde ellos, y `POST /api/verify` queda como API para integrar con otros sistemas.
- Límite: PDFs muy grandes pueden tardar en equipos modestos; el análisis tiene un tiempo máximo de 90 s.
- Para probar en local: `npm run dev` (compila el paquete del navegador antes de arrancar).

## Alcance del piloto

- No evalúa contraste de color ni el orden de lectura real; solo la presencia y coherencia de la estructura.
- No corrige documentos: reporta qué corregir.
- Pendiente: integración con el flujo de publicación (por ejemplo un paso de CI) y pruebas con estudiantes usuarios de NVDA/JAWS.
