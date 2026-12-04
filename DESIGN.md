---
name: Verifica
description: Validador de accesibilidad de PDFs institucionales, con veredicto claro y cada criterio como una línea de acta con su sello de estado.
colors:
  canvas: "oklch(99% 0.004 255)"
  surface: "oklch(95.5% 0.01 255)"
  text: "oklch(20% 0.02 255)"
  text-secondary: "oklch(42% 0.02 255)"
  line: "oklch(52% 0.03 255)"
  action: "oklch(38% 0.15 262)"
  action-hover: "oklch(32% 0.15 262)"
  on-action: "oklch(99% 0 0)"
  ok: "oklch(42% 0.12 150)"
  bad: "oklch(45% 0.18 27)"
  warn: "oklch(46% 0.11 65)"
  ok-fill: "oklch(42% 0.12 150)"
  bad-fill: "oklch(45% 0.18 27)"
  warn-fill: "oklch(46% 0.11 65)"
  neutral-fill: "oklch(42% 0.02 255)"
  on-status: "oklch(99% 0 0)"
  print-ink: "#000000"
  print-ink-soft: "#222222"
  print-paper: "#ffffff"
typography:
  display:
    fontFamily: "system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.6
  headline:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1.6875rem"
    fontWeight: 700
    lineHeight: 1.6
  title:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.4
  caption:
    fontFamily: "system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: "0.35rem"
  md: "0.5rem"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.on-action}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0.6rem"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.action-hover}"
    textColor: "{colors.on-action}"
  form-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "1rem"
  check-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1rem"
  verdict:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "1rem"
  status-tag-ok:
    backgroundColor: "{colors.ok-fill}"
    textColor: "{colors.on-status}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 0.5rem"
  status-tag-error:
    backgroundColor: "{colors.bad-fill}"
    textColor: "{colors.on-status}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 0.5rem"
  status-tag-warning:
    backgroundColor: "{colors.warn-fill}"
    textColor: "{colors.on-status}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 0.5rem"
---

# Design System: Verifica

## Overview

**Creative North Star: "El Sello de Revisión"**

Verifica es una oficina que revisa un documento y firma el resultado. Arriba va el veredicto, que se lee de un vistazo; debajo, cada criterio es una línea del acta con su sello de estado: una etiqueta que dice con palabras si cumple o no. La interfaz no decora: ordena, nombra y explica. Su carácter es sobrio y confiable, pensado para personal institucional que debe decidir si un PDF puede publicarse y para estudiantes con discapacidad visual que quieren comprobarlo por sí mismos.

Es un sistema de herramienta (modo Operar): el contenido manda y el color significa estado o acción, nunca ornamento. Los textos son directos y explican el efecto de cada falla en quien lee con lector de pantalla. Rechazo confirmado: no se usan iconos ni emojis para comunicar el estado; el estado se dice con palabras.

**Key Characteristics:**
- Una columna de lectura centrada, con la tarea (subir y verificar) arriba y el informe debajo.
- Un solo color de acción (azul) y tres tonos de estado (verde, ámbar, rojo) que viven solo en el sello y en un borde fino.
- Todo estado lleva texto además de color; nunca solo color.
- Superficies planas y neutras: la jerarquía sale de bordes, sellos y tamaño, no de sombras ni de fondos de color.
- Tema claro y oscuro compuestos aparte, y una versión de impresión en blanco y negro.

## Colors

Una paleta fría y azulada para la estructura, con el azul reservado a la acción y al foco, y tres tonos semánticos de estado. Las tarjetas y el veredicto son neutros: el color de estado aparece solo en el sello y en el borde. Los valores están en OKLCH, que es la fuente normativa del proyecto.

### Primary
- **Azul de Sello** (`oklch(38% 0.15 262)`): el botón "Verificar documento", el anillo de foco, la selección de texto y el color de acento de los controles del navegador. Su contraste con el lienzo es de 10:1.
- **Azul de Sello Profundo** (`oklch(32% 0.15 262)`): el estado hover y activo del botón.
- **Blanco de Tinta** (`oklch(99% 0 0)`): texto sobre el botón de acción.

### Neutral
- **Papel Frío** (`oklch(99% 0.004 255)`): el lienzo de la página.
- **Superficie de Acta** (`oklch(95.5% 0.01 255)`): el panel del formulario y las tarjetas sin estado.
- **Tinta** (`oklch(20% 0.02 255)`): texto principal, 17.6:1 sobre el lienzo.
- **Tinta Secundaria** (`oklch(42% 0.02 255)`): ayudas, fecha y archivo, referencias WCAG; 8.2:1 sobre el lienzo.
- **Línea de Regla** (`oklch(52% 0.03 255)`): bordes del formulario y de los controles; 5.3:1.

### Semantic (estados)
Cada estado tiene una "tinta" (borde y texto de error sobre el lienzo) y un "relleno" (el sello). Las tarjetas y el veredicto no llevan fondo de color.
- **Verde de Aprobado** (`oklch(42% 0.12 150)`): borde de los criterios que cumplen y del veredicto aprobado; relleno del sello "Cumple" (`ok-fill`).
- **Rojo de Rechazo** (`oklch(45% 0.18 27)`): borde de los errores y del veredicto no aprobado, y texto de los mensajes de error; relleno del sello (`bad-fill`).
- **Ámbar de Advertencia** (`oklch(46% 0.11 65)`): borde de las advertencias que no bloquean; relleno del sello (`warn-fill`).
- **Gris de "No aplica"** (`oklch(42% 0.02 255)`, `neutral-fill`): sello de los criterios que no aplican.
- **Blanco de Estado** (`oklch(99% 0 0)`): texto sobre todos los sellos, en ambos temas.

**Tema oscuro.** Se activa con `prefers-color-scheme: dark` y reasigna los mismos roles, compuesto aparte y no invertido: lienzo `oklch(18% 0.012 255)`, superficie `oklch(23.5% 0.016 255)`, texto `oklch(94% 0.01 255)`. La acción pasa a un azul más profundo `oklch(55% 0.16 262)` con texto blanco (4.8:1) y el foco a un azul claro `oklch(75% 0.12 255)`. Las tintas de estado se aclaran para leerse sobre el fondo oscuro (verde `oklch(74% 0.13 150)`, rojo `oklch(74% 0.14 27)`, ámbar `oklch(78% 0.12 80)`) y los sellos usan rellenos más profundos con texto blanco. En impresión, todos los roles pasan a tinta negra (`print-ink`, con `print-ink-soft` para el texto secundario) sobre papel blanco (`print-paper`), y el estado se distingue por el texto del sello.

### Named Rules
**La Regla del Sello.** Ningún estado se comunica solo con color: cada tono de estado va acompañado de una etiqueta con texto ("Cumple", "No cumple (error)", "No cumple (advertencia)").

**La Regla del Acento Único.** El azul de acción es el único color de marca y aparece solo en la acción principal, el foco y la selección. Los estados tienen sus propios tonos y no usan el azul.

## Typography

**Display Font:** la fuente del sistema (`system-ui`, con sans-serif de respaldo)
**Body Font:** la misma fuente del sistema
**Label/Mono Font:** ninguna distinta

**Character:** una sola familia nativa y legible, sin personalidad añadida. Se elige por legibilidad, rendimiento (cero descargas) y porque respeta la fuente que la persona ya configuró en su sistema.

### Hierarchy
- **Display** (700, 2.25rem, 1.6): el nombre "Verifica" en el encabezado.
- **Headline** (700, 1.6875rem, 1.6): el título "Resultado".
- **Title** (700, 1.125rem, 1.4): el nombre de cada criterio, que es un encabezado de nivel 3.
- **Body** (400, 1.125rem, 1.6): todo el texto corrido; 18 px como mínimo, con medida máxima de 70ch dentro de las tarjetas.
- **Label** (700, 1.125rem, 1.4): el botón, las etiquetas de estado y el veredicto.
- **Caption** (400, 0.9rem, 1.6): archivo y fecha, referencia WCAG de cada criterio y pie de página.

### Named Rules
**La Regla del Cuerpo Mínimo.** Ningún texto baja de 0.9rem y el cuerpo nunca baja de 1.125rem; los títulos de criterio nunca son más pequeños que el cuerpo.

## Layout

Una sola columna centrada de 52rem como máximo, con 1rem de margen (o el área segura del dispositivo si es mayor). El formulario va arriba y el informe debajo, sin navegación. El ritmo usa una escala de 0.5, 0.75, 1, 1.5 y 2rem: separación estrecha dentro de una tarjeta y generosa entre bloques.

Comportamiento responsive: por debajo de 30rem la etiqueta de estado pasa sobre el título del criterio y el relleno de las tarjetas baja a 0.75rem; desde 40rem el botón y el campo de archivo dejan de estirarse (el botón mide al menos 14rem y el campo hasta 34rem, alineados a la izquierda). En móvil, tras verificar, el resultado se lleva al inicio de la vista. La interfaz no tiene desbordes de 320 a 2560 px y aguanta el zoom de texto al 200 %.

## Elevation & Depth

El sistema es plano: no usa sombras ni fondos de color. La profundidad se transmite con tres recursos: bordes (1px en las tarjetas, 2px en el formulario, 3px en el veredicto), el sello de estado y el contraste de tamaño y peso. El veredicto lleva el borde más grueso para ser lo primero que se lee.

### Named Rules
**La Regla Plana.** Las superficies son planas en reposo y no hay sombras; la única respuesta a un estado de interacción es un cambio de color en el botón y el anillo de foco.

## Shapes

Esquinas suavemente redondeadas con dos radios: **0.5rem** para contenedores (formulario, tarjetas, veredicto) y **0.35rem** para controles y etiquetas (botón, selector de archivo, sello de estado). Bordes sólidos, sin recortes ni siluetas especiales. El anillo de foco es un contorno sólido de 3px con 3px de separación, nunca un halo.

## Components

Cada componente es un elemento de un acta: sobrio, nombrado y sin adorno.

### Buttons
- **Shape:** esquina suave de 0.35rem, borde de 2px del mismo color que el fondo.
- **Primary:** fondo Azul de Sello, texto Blanco de Tinta en negrita, relleno de 0.6rem; mide 52 px de alto y 14rem de ancho mínimo en pantallas anchas.
- **Hover / Active:** el fondo pasa a Azul de Sello Profundo; el hover solo actúa en dispositivos con puntero, y el estado activo responde al toque.
- **Focus:** contorno de 3px en el azul de foco (el de acción en claro, un azul más claro en oscuro) con 3px de separación.
- **Busy / Disabled:** durante el análisis el texto cambia a "Analizando…" y el botón queda con `aria-disabled` al 60 % de opacidad, sin perder el foco.

### Status Tags (sellos de estado)
- **Style:** pastilla de texto en negrita con el relleno del estado como fondo y Blanco de Estado como texto (también en oscuro, con rellenos más profundos); radio de 0.35rem; relleno horizontal de 0.5rem.
- **Variants:** "Cumple" (verde), "No cumple (error)" (rojo), "No cumple (advertencia)" (ámbar); los criterios que no aplican llevan un sello neutro en Tinta Secundaria.
- **Mobile:** el sello se coloca sobre el título, no a su lado.

### Cards / Containers
- **Corner Style:** 0.5rem.
- **Background:** la Superficie de Acta, neutra, para todos los estados.
- **Border:** 1px en la tinta del estado (verde, rojo o ámbar; gris para "No aplica"); sin borde lateral de color.
- **Internal Padding:** 0.75rem 1rem (0.75rem en móvil); texto con medida máxima de 70ch.
- **Contenido:** sello y título, mensaje, páginas afectadas si las hay, "Cómo corregirlo" y, al final, la referencia WCAG en pequeño.

### Verdict
- **Style:** bloque de 3px de borde en la tinta del estado, fondo neutro y texto en negrita de color Tinta, con el resumen completo ("Documento NO APROBADO: se encontraron 2 errores y 1 advertencia…").

### Inputs / Fields
- **Style:** el selector de archivo nativo con el botón temado (fondo de lienzo, borde de 2px en Línea de Regla, radio 0.35rem), dentro de un panel de Superficie de Acta con borde de 2px y radio 0.5rem.
- **Focus:** el mismo contorno azul de 3px que el botón.
- **Error:** contorno rojo de 3px con el mensaje justo debajo, ligado con `aria-describedby` y marcado con `aria-invalid`.

### Navigation
No hay navegación. Existe un enlace "Ir al resultado" que solo aparece mientras hay un resultado visible.

## Do's and Don'ts

### Do:
- **Do** acompañar cada estado con una palabra: "Cumple", "No cumple (error)", "No cumple (advertencia)".
- **Do** reservar el azul de acción (`oklch(38% 0.15 262)`) para la acción principal, el foco y la selección.
- **Do** dejar las tarjetas y el veredicto en fondo neutro; el color de estado va en el sello y en el borde.
- **Do** mantener el contraste de texto en AA o más (hoy el mínimo medido es de 6.8:1) y el del foco en 3:1 o más.
- **Do** definir todo color mediante los tokens de rol y reasignarlos por tema; nunca escribir un color suelto.
- **Do** usar los dos radios (0.5rem y 0.35rem) y la escala de espaciado de 0.5 a 2rem.
- **Do** probar cada cambio con teclado, con lector de pantalla y en 320 px.

### Don't:
- **Don't** usar iconos ni emojis para comunicar el estado; el estado se dice con palabras (decisión confirmada).
- **Don't** usar color como única señal de un estado.
- **Don't** añadir sombras ni degradados; el sistema es plano.
- **Don't** teñir el fondo de las tarjetas con el color del estado: en oscuro se vuelve marrón o vino y pesa.
- **Don't** poner un borde lateral de color mayor a 1px en tarjetas, listas o alertas.
- **Don't** usar texto menor a 0.9rem ni títulos de criterio menores que el cuerpo.
- **Don't** hacer el botón una barra de ancho completo en pantallas anchas.
