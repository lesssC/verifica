export type Lang = "es" | "en";
export const LANGS: readonly Lang[] = ["es", "en"];

export function parseLang(v: string | null | undefined): Lang {
  return v === "en" ? "en" : "es";
}

/** Textos del informe y de los errores de la API, por idioma. */
export interface Messages {
  titles: Record<"textoReal" | "etiquetado" | "idioma" | "titulo" | "encabezados" | "tablas" | "imagenes", string>;
  textoReal: { pass: string; all: string; some: (n: number, total: number) => string; fix: string };
  etiquetado: { pass: string; fail: string; fix: string };
  idioma: { pass: (lang: string) => string; fail: string; fix: string };
  titulo: {
    filename: (title: string) => string;
    filenameFix: string;
    pass: (title: string) => string;
    hidden: string;
    hiddenFix: string;
    none: string;
    noneFix: string;
  };
  encabezados: {
    noStructure: string;
    none: string;
    noneFix: string;
    skipped: string;
    skippedFix: string;
    pass: (n: number) => string;
  };
  tablas: {
    noStructure: string;
    none: string;
    fail: (bad: number, total: number) => string;
    fix: string;
    pass: (n: number) => string;
  };
  imagenes: {
    noStructure: string;
    none: string;
    fail: (bad: number, total: number) => string;
    fix: string;
    pass: (n: number) => string;
  };
  errors: { invalidPdf: string; unreadable: string; tooLarge: string; internal: string; notFound: string; method: string };
}

const es: Messages = {
  titles: {
    textoReal: "El texto es real, no una imagen",
    etiquetado: "El PDF está etiquetado (estructura lógica)",
    idioma: "El idioma del documento está definido",
    titulo: "El documento tiene título",
    encabezados: "Hay encabezados y siguen un orden",
    tablas: "Las tablas tienen celdas de encabezado",
    imagenes: "Las imágenes tienen texto alternativo",
  },
  textoReal: {
    pass: "Todas las páginas contienen texto que un lector de pantalla puede leer.",
    all: "El documento no contiene texto legible: parece una imagen escaneada. Un lector de pantalla no podrá leer fechas, montos ni plazos.",
    some: (n, total) => `${n} de ${total} páginas no tienen texto legible (posibles imágenes escaneadas). Su contenido no llegará al lector de pantalla.`,
    fix: "Exporta el documento desde el programa original (Word, InDesign, etc.) como PDF, o aplica OCR y vuelve a etiquetarlo.",
  },
  etiquetado: {
    pass: "El documento tiene estructura de etiquetas y orden de lectura definido.",
    fail: "El PDF no está etiquetado. Sin etiquetas, el lector de pantalla lee el contenido en un orden impredecible o no lo lee.",
    fix: 'Al exportar a PDF activa la opción "Crear PDF etiquetado" o "Etiquetas de accesibilidad".',
  },
  idioma: {
    pass: (lang) => `Idioma declarado: ${lang}.`,
    fail: "No se declaró el idioma. El lector de pantalla puede pronunciar el texto con una voz equivocada.",
    fix: 'Define el idioma del documento (por ejemplo "es-PE") en las propiedades del PDF.',
  },
  titulo: {
    filename: (title) => `El título "${title}" parece el nombre del archivo, no un título descriptivo. El lector de pantalla lo anunciará tal cual.`,
    filenameFix: 'Reemplázalo por un título claro, por ejemplo "Guía de matrícula en línea 2027-I", en las propiedades del PDF.',
    pass: (title) => `Título: "${title}".`,
    hidden: "Hay un título, pero no se muestra en la barra del visor; el lector puede anunciar solo el nombre del archivo.",
    hiddenFix: 'Activa "Mostrar título del documento" en las propiedades de inicio del PDF.',
    none: "El documento no tiene título en sus propiedades.",
    noneFix: 'Escribe un título descriptivo (por ejemplo "Guía de matrícula 2027-I") en las propiedades del PDF.',
  },
  encabezados: {
    noStructure: "No se puede evaluar: el PDF no tiene estructura.",
    none: "No hay encabezados. Quien usa lector de pantalla no puede saltar entre secciones como Fechas, Pagos o Requisitos.",
    noneFix: "Aplica estilos de título (Título 1, Título 2…) en el documento original antes de exportar.",
    skipped: "Los niveles de encabezado saltan (por ejemplo de H1 a H3), lo que confunde la navegación.",
    skippedFix: "Usa los niveles en orden: Título 1, luego Título 2, luego Título 3.",
    pass: (n) => (n === 1 ? "Se encontró 1 encabezado." : `Se encontraron ${n} encabezados en orden.`),
  },
  tablas: {
    noStructure: "No se puede evaluar: el PDF no tiene estructura.",
    none: "No se encontraron tablas etiquetadas. Si el documento muestra tablas con fechas o montos, no están marcadas como tablas y el lector las leerá como texto suelto.",
    fail: (bad, total) => `${bad} de ${total} ${total === 1 ? "tabla no tiene" : "tablas no tienen"} encabezados de columna. El lector no puede asociar cada monto o fecha con su categoría.`,
    fix: "Marca la primera fila (o columna) como encabezado de tabla antes de exportar.",
    pass: (n) => (n === 1 ? "La tabla tiene encabezados." : `Las ${n} tablas tienen encabezados.`),
  },
  imagenes: {
    noStructure: "No se puede evaluar: el PDF no tiene estructura.",
    none: "No se encontraron imágenes etiquetadas. Si el documento tiene imágenes informativas, no están marcadas como figuras con texto alternativo.",
    fail: (bad, total) => `${bad} de ${total} ${total === 1 ? "imagen no tiene" : "imágenes no tienen"} texto alternativo.`,
    fix: "Describe cada imagen informativa, o márcala como decorativa (artefacto) si no aporta información.",
    pass: (n) => (n === 1 ? "La imagen tiene texto alternativo." : `Las ${n} imágenes tienen texto alternativo.`),
  },
  errors: {
    invalidPdf: "El archivo no es un PDF válido.",
    unreadable: "No se pudo leer el PDF. Puede estar dañado o protegido con contraseña.",
    tooLarge: "El archivo supera los 20 MB.",
    internal: "Error interno.",
    notFound: "No encontrado",
    method: "Método no permitido",
  },
};

const en: Messages = {
  titles: {
    textoReal: "The text is real, not an image",
    etiquetado: "The PDF is tagged (logical structure)",
    idioma: "The document language is set",
    titulo: "The document has a title",
    encabezados: "Headings exist and follow an order",
    tablas: "Tables have header cells",
    imagenes: "Images have alternative text",
  },
  textoReal: {
    pass: "Every page contains text a screen reader can read.",
    all: "The document has no readable text: it looks like a scanned image. A screen reader will not be able to read dates, amounts or deadlines.",
    some: (n, total) => `${n} of ${total} pages have no readable text (possibly scanned images). Their content will not reach the screen reader.`,
    fix: "Export the document from its original program (Word, InDesign, etc.) as PDF, or apply OCR and tag it again.",
  },
  etiquetado: {
    pass: "The document has tag structure and a defined reading order.",
    fail: "The PDF is not tagged. Without tags, a screen reader reads the content in an unpredictable order, or not at all.",
    fix: 'When exporting to PDF, turn on "Create tagged PDF" or "Accessibility tags".',
  },
  idioma: {
    pass: (lang) => `Declared language: ${lang}.`,
    fail: "No language was declared. A screen reader may read the text with the wrong voice.",
    fix: 'Set the document language (for example "es-PE") in the PDF properties.',
  },
  titulo: {
    filename: (title) => `The title "${title}" looks like the file name, not a descriptive title. A screen reader will announce it as is.`,
    filenameFix: 'Replace it with a clear title, for example "Online enrollment guide 2027-I", in the PDF properties.',
    pass: (title) => `Title: "${title}".`,
    hidden: "There is a title, but it is not shown in the viewer's title bar; the reader may announce only the file name.",
    hiddenFix: 'Turn on "Show document title" in the PDF initial view properties.',
    none: "The document has no title in its properties.",
    noneFix: 'Write a descriptive title (for example "Enrollment guide 2027-I") in the PDF properties.',
  },
  encabezados: {
    noStructure: "Cannot be evaluated: the PDF has no structure.",
    none: "There are no headings. Screen reader users cannot jump between sections such as Dates, Payments or Requirements.",
    noneFix: "Apply heading styles (Heading 1, Heading 2…) in the original document before exporting.",
    skipped: "Heading levels skip (for example from H1 to H3), which makes navigation confusing.",
    skippedFix: "Use the levels in order: Heading 1, then Heading 2, then Heading 3.",
    pass: (n) => (n === 1 ? "1 heading found." : `${n} headings found, in order.`),
  },
  tablas: {
    noStructure: "Cannot be evaluated: the PDF has no structure.",
    none: "No tagged tables were found. If the document shows tables with dates or amounts, they are not marked as tables and the reader will read them as loose text.",
    fail: (bad, total) => `${bad} of ${total} ${total === 1 ? "table has" : "tables have"} no column headers. The reader cannot link each amount or date to its category.`,
    fix: "Mark the first row (or column) as a table header before exporting.",
    pass: (n) => (n === 1 ? "The table has headers." : `All ${n} tables have headers.`),
  },
  imagenes: {
    noStructure: "Cannot be evaluated: the PDF has no structure.",
    none: "No tagged images were found. If the document has informative images, they are not marked as figures with alternative text.",
    fail: (bad, total) => `${bad} of ${total} ${total === 1 ? "image has" : "images have"} no alternative text.`,
    fix: "Describe each informative image, or mark it as decorative (artifact) if it adds no information.",
    pass: (n) => (n === 1 ? "The image has alternative text." : `All ${n} images have alternative text.`),
  },
  errors: {
    invalidPdf: "The file is not a valid PDF.",
    unreadable: "The PDF could not be read. It may be damaged or password-protected.",
    tooLarge: "The file is larger than 20 MB.",
    internal: "Internal error.",
    notFound: "Not found",
    method: "Method not allowed",
  },
};

export const messages: Record<Lang, Messages> = { es, en };
