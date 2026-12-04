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

## Alcance del piloto

- No evalúa contraste de color ni el orden de lectura real; solo la presencia y coherencia de la estructura.
- No corrige documentos: reporta qué corregir.
- Pendiente: integración con el flujo de publicación (por ejemplo un paso de CI) y pruebas con estudiantes usuarios de NVDA/JAWS.
