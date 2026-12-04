# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Dos públicos que usan la misma interfaz:
- **Personal institucional** (admisión, comunicaciones, TI de institutos y universidades) que publica guías y cronogramas de matrícula en PDF y necesita saber, antes de publicar, si un lector de pantalla podrá leerlos.
- **Estudiantes con discapacidad visual** que usan lector de pantalla o braille y quieren comprobar por sí mismos si un documento es legible, sin depender de terceros.

## Product Purpose
Verificar la accesibilidad de documentos PDF institucionales antes de su publicación y entregar un reporte en lenguaje claro de qué corregir, para que estudiantes con discapacidad visual accedan por sí mismos a fechas, montos y plazos durante la matrícula. Éxito: un documento solo se publica cuando es legible con lector de pantalla, y quien lo corrige entiende qué hacer sin ser especialista en accesibilidad.

## Positioning
Control de calidad de accesibilidad que se coloca antes de publicar, en el flujo de matrícula, y explica cada falla en lenguaje simple con su corrección. No es un visor ni un remediador de PDFs: dice si el documento puede publicarse y por qué.

## Operating Context
- Documentos reales: guías y cronogramas de matrícula en PDF, con fechas, montos, plazos y tablas.
- Se prueba con lectores de pantalla (NVDA, JAWS, VoiceOver) y con braille.
- Contexto académico: proyecto final del curso *Formación Profesional con Enfoque en Discapacidad e Inclusión*; se presenta en un video expositivo, por lo que los resultados deben verse claros también en una grabación de pantalla.

## Capabilities and Constraints
- Aplicación web Node + TypeScript; `POST /api/verify` recibe el PDF y devuelve un reporte JSON; interfaz estática en `public/`.
- Criterios verificados: texto real, PDF etiquetado, idioma, título, encabezados, tablas con encabezados, imágenes con texto alternativo (referencias WCAG 2.1 / PDF/UA).
- Un documento con algún error queda "no aprobado"; las advertencias no bloquean.
- Límite de 20 MB por archivo. Español como único idioma de la interfaz.
- Fuera de alcance del piloto: contraste de color, orden de lectura real, corrección automática del PDF, integración con un flujo de publicación real.
- Terminología fija: "aprobado / no aprobado", "error" y "advertencia", "cumple / no cumple / no aplica".

## Brand Commitments
Nombre: **Verifica**. Voz clara y directa, sin jerga técnica de PDF; las fallas se explican por su efecto en quien lee con lector de pantalla.

## Evidence on Hand
- Repositorio: https://github.com/lesssC/verifica, con PDFs de ejemplo en `fixtures/` (accesible, sin etiquetas, escaneado, tabla sin encabezados).
- Una prueba real con una guía de matrícula de 21 páginas, rechazada por 2 páginas sin texto legible, falta de idioma, título que es nombre de archivo y ausencia de encabezados.
- No hay usuarios reales, instituciones clientes, testimonios ni métricas de impacto; no deben inventarse.

## Product Principles
1. La autonomía del estudiante es el criterio de éxito: la herramienta existe para que nadie dependa de terceros para leer una fecha o un monto.
2. Cada falla se explica por su efecto en la persona y viene con su corrección.
3. El veredicto es claro y accionable: se puede publicar o no, y por qué.
4. La herramienta debe cumplir la accesibilidad que exige a otros.
5. Honestidad sobre los límites: si no puede evaluar algo, lo dice en vez de aprobarlo.

## Accessibility & Inclusion
Meta: WCAG 2.1 AA en la interfaz. Debe poder usarse solo con teclado y con lector de pantalla (NVDA, JAWS), con contraste mínimo AA, foco visible y sin depender del color para comunicar el estado.
