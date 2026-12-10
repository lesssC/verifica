// Textos de la interfaz en español e inglés. Los textos del informe vienen ya traducidos del servidor.
export const LANGS = ["es", "en"];

const one = (n, singular, plural) => (n === 1 ? singular : plural);

export const dict = {
  es: {
    "doc.title": "Verifica — Validador de accesibilidad de PDFs",
    skip: "Ir al resultado",
    intro: "Revisa si un PDF institucional es accesible para lectores de pantalla antes de publicarlo.",
    noscript: "Verifica necesita JavaScript activado para analizar documentos.",
    "file.label": "Documento PDF",
    "file.hint": "Solo archivos PDF, hasta 20 MB.",
    "btn.verify": "Verificar documento",
    "btn.busy": "Analizando…",
    footer: "Piloto de Verifica · criterios basados en WCAG 2.1 y PDF/UA",

    "prefs.title": "Preferencias de lectura",
    "prefs.lang": "Idioma",
    "prefs.theme": "Tema",
    "theme.system": "Del sistema",
    "theme.light": "Claro",
    "theme.dark": "Oscuro",
    "prefs.palette": "Colores de estado",
    "palette.standard": "Estándar (verde, ámbar y rojo)",
    "palette.cvd": "Apta para daltonismo (azul, violeta y naranja)",
    "prefs.font": "Fuente",
    "font.system": "Del sistema",
    "font.atkinson": "Atkinson Hyperlegible",
    "font.dyslexic": "OpenDyslexic",
    "font.hint": "Atkinson Hyperlegible se diseñó para baja visión. OpenDyslexic se diseñó para dislexia; su beneficio varía según la persona.",
    "prefs.size": "Tamaño del texto",
    "size.dec": "Reducir el tamaño del texto",
    "size.inc": "Aumentar el tamaño del texto",
    "size.reset": "Restablecer tamaño",
    "size.value": (n) => `${n} %`,
    "prefs.comfort": "Lectura cómoda",
    "comfort.hint": "Más espacio entre líneas, palabras y letras.",
    "prefs.focus": "Mostrar solo lo que hay que corregir",
    "focus.hint": "Oculta los criterios que cumplen o no aplican y las referencias WCAG.",
    "prefs.reset": "Restablecer preferencias",
    "prefs.reset.done": "Preferencias restablecidas.",
    "prefs.lang.changed": "Idioma: español.",

    "result.title": "Resultado",
    "result.meta": (file, date) => `Archivo: ${file} · ${date}`,
    "verdict.approved": "Documento APROBADO: puede publicarse.",
    "verdict.rejected": (found) => `Documento NO APROBADO: se encontraron ${found}. No debe publicarse hasta corregirlo.`,
    "count.errors": (n) => one(n, "1 error", `${n} errores`),
    "count.warnings": (n) => one(n, "1 advertencia", `${n} advertencias`),
    and: " y ",
    "pages.analyzed": (n) => one(n, "1 página analizada.", `${n} páginas analizadas.`),
    "label.pass": "Cumple",
    "label.fail": "No cumple",
    "label.na": "No aplica",
    "sev.error": "error",
    "sev.warning": "advertencia",
    "pages.label": "Páginas",
    "pages.more": (n) => ` y ${n} más`,
    "fix.label": "Cómo corregirlo:",
    "wcag.ref": (c) => `Criterio WCAG ${c}`,
    omitted: (n) => (n === 0 ? "" : one(n, "Se oculta 1 criterio que cumple o no aplica.", `Se ocultan ${n} criterios que cumplen o no aplican.`)),

    loading: "Analizando el documento. Puede tardar unos segundos si tiene muchas páginas.",
    "live.analyzing": "Analizando el documento…",
    "live.approved": "Verificación terminada. Documento aprobado.",
    "live.rejected": (found) => `Verificación terminada. Documento no aprobado: ${found}.`,

    "val.none": "Elige un archivo PDF para verificar.",
    "val.notPdf": "El archivo no es un PDF. Elige un documento con extensión .pdf.",
    "val.empty": "El archivo está vacío. Elige otro documento.",
    "val.big": (mb) => `El archivo pesa ${mb} MB y el máximo es 20 MB. Comprímelo o elige otro.`,
    "err.retry": " Puedes volver a pulsar «Verificar documento».",
    "err.timeout": "El análisis tardó demasiado y se canceló.",
    "err.network": "No se pudo conectar con Verifica. Revisa tu conexión.",
    "err.tooLarge": "El archivo supera los 20 MB.",
    "err.rate": "Hay demasiadas verificaciones en curso. Espera un momento.",
    "err.server": "Verifica tuvo un problema interno.",
    "err.generic": "No se pudo completar la verificación.",
  },
  en: {
    "doc.title": "Verifica — PDF accessibility checker",
    skip: "Skip to result",
    intro: "Check whether an institutional PDF is accessible to screen readers before publishing it.",
    noscript: "Verifica needs JavaScript turned on to check documents.",
    "file.label": "PDF document",
    "file.hint": "PDF files only, up to 20 MB.",
    "btn.verify": "Check document",
    "btn.busy": "Checking…",
    footer: "Verifica pilot · criteria based on WCAG 2.1 and PDF/UA",

    "prefs.title": "Reading preferences",
    "prefs.lang": "Language",
    "prefs.theme": "Theme",
    "theme.system": "System",
    "theme.light": "Light",
    "theme.dark": "Dark",
    "prefs.palette": "Status colors",
    "palette.standard": "Standard (green, amber and red)",
    "palette.cvd": "Color-blind friendly (blue, violet and orange)",
    "prefs.font": "Font",
    "font.system": "System",
    "font.atkinson": "Atkinson Hyperlegible",
    "font.dyslexic": "OpenDyslexic",
    "font.hint": "Atkinson Hyperlegible was designed for low vision. OpenDyslexic was designed for dyslexia; how much it helps varies from person to person.",
    "prefs.size": "Text size",
    "size.dec": "Decrease text size",
    "size.inc": "Increase text size",
    "size.reset": "Reset size",
    "size.value": (n) => `${n}%`,
    "prefs.comfort": "Comfortable reading",
    "comfort.hint": "More space between lines, words and letters.",
    "prefs.focus": "Show only what needs fixing",
    "focus.hint": "Hides criteria that pass or do not apply, and the WCAG references.",
    "prefs.reset": "Reset preferences",
    "prefs.reset.done": "Preferences reset.",
    "prefs.lang.changed": "Language: English.",

    "result.title": "Result",
    "result.meta": (file, date) => `File: ${file} · ${date}`,
    "verdict.approved": "Document APPROVED: it can be published.",
    "verdict.rejected": (found) => `Document NOT APPROVED: ${found} found. It should not be published until fixed.`,
    "count.errors": (n) => one(n, "1 error", `${n} errors`),
    "count.warnings": (n) => one(n, "1 warning", `${n} warnings`),
    and: " and ",
    "pages.analyzed": (n) => one(n, "1 page checked.", `${n} pages checked.`),
    "label.pass": "Passes",
    "label.fail": "Fails",
    "label.na": "Not applicable",
    "sev.error": "error",
    "sev.warning": "warning",
    "pages.label": "Pages",
    "pages.more": (n) => ` and ${n} more`,
    "fix.label": "How to fix it:",
    "wcag.ref": (c) => `WCAG criterion ${c}`,
    omitted: (n) => (n === 0 ? "" : one(n, "1 criterion that passes or does not apply is hidden.", `${n} criteria that pass or do not apply are hidden.`)),

    loading: "Checking the document. It can take a few seconds if it has many pages.",
    "live.analyzing": "Checking the document…",
    "live.approved": "Check finished. Document approved.",
    "live.rejected": (found) => `Check finished. Document not approved: ${found}.`,

    "val.none": "Choose a PDF file to check.",
    "val.notPdf": "The file is not a PDF. Choose a document with a .pdf extension.",
    "val.empty": "The file is empty. Choose another document.",
    "val.big": (mb) => `The file is ${mb} MB and the maximum is 20 MB. Compress it or choose another one.`,
    "err.retry": " You can press “Check document” again.",
    "err.timeout": "The check took too long and was cancelled.",
    "err.network": "Could not connect to Verifica. Check your connection.",
    "err.tooLarge": "The file is larger than 20 MB.",
    "err.rate": "Too many checks are running. Wait a moment.",
    "err.server": "Verifica had an internal problem.",
    "err.generic": "The check could not be completed.",
  },
};

let current = "es";

export function detectLang() {
  return (navigator.language || "es").toLowerCase().startsWith("en") ? "en" : "es";
}

export function getLang() {
  return current;
}

export function setLang(lang) {
  current = LANGS.includes(lang) ? lang : "es";
  document.documentElement.lang = current;
  document.title = t("doc.title");
}

export function t(key, ...args) {
  const v = dict[current][key] ?? dict.es[key];
  return typeof v === "function" ? v(...args) : (v ?? key);
}

/** Traduce los elementos marcados en el HTML estático. */
export function translateStatic(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll("[data-i18n-label]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nLabel));
  });
}

export function dateFormatter() {
  return new Intl.DateTimeFormat(current === "en" ? "en-US" : "es-PE", { dateStyle: "long", timeStyle: "short" });
}
