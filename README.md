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

**Comprobaciones automáticas y de render** (Chromium, tema claro y oscuro)

- Contraste de texto medido sobre el render real: mínimo 7.2:1 en claro y 6.0:1 en oscuro.
- Anillo de foco con teclado: de 7.5 a 10:1 según el tema.
- Sin desbordes de 320 a 2560 px y con zoom de texto al 200 %.
- Un solo envío aunque se haga clic varias veces seguidas.
- Se revisó la apariencia en Firefox en tema claro y oscuro.

**Todavía no probado**

- NVDA, JAWS y VoiceOver. El Narrador de Windows no sustituye a los lectores que usa la mayoría de personas con discapacidad visual.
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

- **CI** (`.github/workflows/ci.yml`): en cada PR hacia `main` y en cada push a `main` revisa tipos (`npm run typecheck`), corre las pruebas (`npm test`) y comprueba que la imagen Docker construye.
- **CD** (`.github/workflows/cd.yml`): al fusionar en `main` construye la imagen y la publica en `ghcr.io/lesssc/verifica` con las etiquetas `latest` y `sha-<commit>`.
- Ejecutar la imagen: `docker run -p 3000:3000 ghcr.io/lesssc/verifica:latest`.
- Aún no hay despliegue automático a un servidor: la imagen queda lista para desplegarse donde se elija.

## Alcance del piloto

- No evalúa contraste de color ni el orden de lectura real; solo la presencia y coherencia de la estructura.
- No corrige documentos: reporta qué corregir.
- Pendiente: integración con el flujo de publicación (por ejemplo un paso de CI) y pruebas con estudiantes usuarios de NVDA/JAWS.
