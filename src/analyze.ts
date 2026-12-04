import { PDFDocument, PDFName, PDFDict, PDFBool, PDFString, PDFHexString } from "pdf-lib";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

export type Severity = "error" | "warning";
export type Status = "pass" | "fail" | "n/a";

export interface CheckResult {
  id: string;
  title: string;
  wcag: string;
  status: Status;
  severity: Severity;
  /** Qué encontró Verifica, en lenguaje simple. */
  message: string;
  /** Cómo corregirlo. Vacío si pasa. */
  fix: string;
  /** Páginas afectadas (1-based). */
  pages: number[];
}

export interface Report {
  verdict: "approved" | "rejected";
  pageCount: number;
  summary: { passed: number; errors: number; warnings: number };
  checks: CheckResult[];
}

interface StructNode {
  role?: string;
  alt?: string;
  children?: StructNode[];
  type?: string;
}

const MIN_CHARS_PER_PAGE = 20;

function walk(node: StructNode | null | undefined, fn: (n: StructNode) => void) {
  if (!node) return;
  fn(node);
  node.children?.forEach((c) => walk(c, fn));
}

function readText(v: unknown): string {
  if (v instanceof PDFString || v instanceof PDFHexString) return v.decodeText().trim();
  return "";
}

function res(
  base: Omit<CheckResult, "status" | "message" | "fix" | "pages">,
  status: Status,
  message: string,
  fix = "",
  pages: number[] = [],
): CheckResult {
  return { ...base, status, message, fix, pages };
}

export async function analyzePdf(data: Uint8Array): Promise<Report> {
  // pdf-lib: metadatos del catálogo (idioma, título, marcado)
  const lib = await PDFDocument.load(data, { ignoreEncryption: true, updateMetadata: false });
  const catalog = lib.catalog;
  const lang = readText(catalog.get(PDFName.of("Lang")));
  const markInfo = catalog.lookupMaybe(PDFName.of("MarkInfo"), PDFDict);
  const marked = markInfo?.get(PDFName.of("Marked")) === PDFBool.True;
  const title = lib.getTitle()?.trim() ?? "";
  const viewer = catalog.lookupMaybe(PDFName.of("ViewerPreferences"), PDFDict);
  const displayTitle = viewer?.get(PDFName.of("DisplayDocTitle")) === PDFBool.True;
  const hasStructRoot = catalog.has(PDFName.of("StructTreeRoot"));

  // pdf.js: texto real y árbol de estructura
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(data),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  }).promise;

  const pageCount = doc.numPages;
  const noTextPages: number[] = [];
  const trees: { page: number; root: StructNode | null }[] = [];

  for (let p = 1; p <= pageCount; p++) {
    const page = await doc.getPage(p);
    const text = await page.getTextContent();
    const chars = text.items.reduce(
      (n, it) => n + ("str" in it ? it.str.replace(/\s/g, "").length : 0),
      0,
    );
    if (chars < MIN_CHARS_PER_PAGE) noTextPages.push(p);
    const root = (await page.getStructTree()) as StructNode | null;
    trees.push({ page: p, root });
  }
  await doc.destroy();

  const checks: CheckResult[] = [];

  // 1. Texto real (no escaneado)
  const textBase = { id: "texto-real", title: "El texto es real, no una imagen", wcag: "1.4.5", severity: "error" as const };
  if (noTextPages.length === 0) {
    checks.push(res(textBase, "pass", "Todas las páginas contienen texto que un lector de pantalla puede leer."));
  } else {
    const all = noTextPages.length === pageCount;
    checks.push(
      res(
        textBase,
        "fail",
        all
          ? "El documento no contiene texto legible: parece una imagen escaneada. Un lector de pantalla no podrá leer fechas, montos ni plazos."
          : `${noTextPages.length} de ${pageCount} páginas no tienen texto legible (posibles imágenes escaneadas). Su contenido no llegará al lector de pantalla.`,
        "Exporta el documento desde el programa original (Word, InDesign, etc.) como PDF, o aplica OCR y vuelve a etiquetarlo.",
        noTextPages,
      ),
    );
  }

  // 2. PDF etiquetado
  const tagBase = { id: "etiquetado", title: "El PDF está etiquetado (estructura lógica)", wcag: "1.3.1", severity: "error" as const };
  const hasTree = trees.some((t) => t.root && (t.root.children?.length ?? 0) > 0);
  if (marked && hasStructRoot && hasTree) {
    checks.push(res(tagBase, "pass", "El documento tiene estructura de etiquetas y orden de lectura definido."));
  } else {
    checks.push(
      res(
        tagBase,
        "fail",
        "El PDF no está etiquetado. Sin etiquetas, el lector de pantalla lee el contenido en un orden impredecible o no lo lee.",
        'Al exportar a PDF activa la opción "Crear PDF etiquetado" o "Etiquetas de accesibilidad".',
      ),
    );
  }

  // 3. Idioma
  const langBase = { id: "idioma", title: "El idioma del documento está definido", wcag: "3.1.1", severity: "error" as const };
  checks.push(
    lang
      ? res(langBase, "pass", `Idioma declarado: ${lang}.`)
      : res(
          langBase,
          "fail",
          "No se declaró el idioma. El lector de pantalla puede pronunciar el texto con una voz equivocada.",
          'Define el idioma del documento (por ejemplo "es-PE") en las propiedades del PDF.',
        ),
  );

  // 4. Título
  const titleBase = { id: "titulo", title: "El documento tiene título", wcag: "2.4.2", severity: "warning" as const };
  if (title && /\.(pdf|docx?|pptx?|indd)$/i.test(title)) {
    checks.push(
      res(
        titleBase,
        "fail",
        `El título "${title}" parece el nombre del archivo, no un título descriptivo. El lector de pantalla lo anunciará tal cual.`,
        'Reemplázalo por un título claro, por ejemplo "Guía de matrícula en línea 2027-I", en las propiedades del PDF.',
      ),
    );
  } else if (title && displayTitle) {
    checks.push(res(titleBase, "pass", `Título: "${title}".`));
  } else if (title) {
    checks.push(
      res(
        titleBase,
        "fail",
        "Hay un título, pero no se muestra en la barra del visor; el lector puede anunciar solo el nombre del archivo.",
        'Activa "Mostrar título del documento" en las propiedades de inicio del PDF.',
      ),
    );
  } else {
    checks.push(
      res(
        titleBase,
        "fail",
        "El documento no tiene título en sus propiedades.",
        'Escribe un título descriptivo (por ejemplo "Guía de matrícula 2027-I") en las propiedades del PDF.',
      ),
    );
  }

  // Árbol de estructura: solo si existe
  const tablesNoTh: number[] = [];
  const tablesTotal = { n: 0 };
  const figuresNoAlt: number[] = [];
  const figuresTotal = { n: 0 };
  let headingCount = 0;
  let skipped = false;
  let prevLevel = 0;

  for (const { page, root } of trees) {
    walk(root, (n) => {
      const role = n.role ?? "";
      const h = /^H([1-6])$/.exec(role);
      if (h || role === "H") {
        headingCount++;
        const lvl = h ? Number(h[1]) : 1;
        if (prevLevel && lvl > prevLevel + 1) skipped = true;
        prevLevel = lvl;
      }
    });
    walk(root, (n) => {
      if (n.role === "Table") {
        tablesTotal.n++;
        let th = false;
        walk(n, (c) => {
          if (c.role === "TH") th = true;
        });
        if (!th) tablesNoTh.push(page);
      }
      if (n.role === "Figure") {
        figuresTotal.n++;
        if (!n.alt || !n.alt.trim()) figuresNoAlt.push(page);
      }
    });
  }

  // 5. Encabezados
  const headBase = { id: "encabezados", title: "Hay encabezados y siguen un orden", wcag: "2.4.6", severity: "warning" as const };
  if (!hasTree) {
    checks.push(res(headBase, "n/a", "No se puede evaluar: el PDF no tiene estructura."));
  } else if (headingCount === 0) {
    checks.push(
      res(
        headBase,
        "fail",
        "No hay encabezados. Quien usa lector de pantalla no puede saltar entre secciones como Fechas, Pagos o Requisitos.",
        "Aplica estilos de título (Título 1, Título 2…) en el documento original antes de exportar.",
      ),
    );
  } else if (skipped) {
    checks.push(
      res(
        headBase,
        "fail",
        "Los niveles de encabezado saltan (por ejemplo de H1 a H3), lo que confunde la navegación.",
        "Usa los niveles en orden: Título 1, luego Título 2, luego Título 3.",
      ),
    );
  } else {
    checks.push(res(headBase, "pass", headingCount === 1 ? "Se encontró 1 encabezado." : `Se encontraron ${headingCount} encabezados en orden.`));
  }

  // 6. Tablas con encabezados (fechas y montos suelen ir en tablas)
  const tblBase = { id: "tablas", title: "Las tablas tienen celdas de encabezado", wcag: "1.3.1", severity: "error" as const };
  if (!hasTree || tablesTotal.n === 0) {
    checks.push(res(tblBase, "n/a", hasTree ? "No se encontraron tablas etiquetadas. Si el documento muestra tablas con fechas o montos, no están marcadas como tablas y el lector las leerá como texto suelto." : "No se puede evaluar: el PDF no tiene estructura."));
  } else if (tablesNoTh.length) {
    const pg = [...new Set(tablesNoTh)];
    checks.push(
      res(
        tblBase,
        "fail",
        `${tablesNoTh.length} de ${tablesTotal.n} ${tablesTotal.n === 1 ? "tabla no tiene" : "tablas no tienen"} encabezados de columna. El lector no puede asociar cada monto o fecha con su categoría.`,
        "Marca la primera fila (o columna) como encabezado de tabla antes de exportar.",
        pg,
      ),
    );
  } else {
    checks.push(res(tblBase, "pass", tablesTotal.n === 1 ? "La tabla tiene encabezados." : `Las ${tablesTotal.n} tablas tienen encabezados.`));
  }

  // 7. Imágenes con texto alternativo
  const figBase = { id: "imagenes", title: "Las imágenes tienen texto alternativo", wcag: "1.1.1", severity: "error" as const };
  if (!hasTree || figuresTotal.n === 0) {
    checks.push(res(figBase, "n/a", hasTree ? "No se encontraron imágenes etiquetadas. Si el documento tiene imágenes informativas, no están marcadas como figuras con texto alternativo." : "No se puede evaluar: el PDF no tiene estructura."));
  } else if (figuresNoAlt.length) {
    checks.push(
      res(
        figBase,
        "fail",
        `${figuresNoAlt.length} de ${figuresTotal.n} ${figuresTotal.n === 1 ? "imagen no tiene" : "imágenes no tienen"} texto alternativo.`,
        "Describe cada imagen informativa, o márcala como decorativa (artefacto) si no aporta información.",
        [...new Set(figuresNoAlt)],
      ),
    );
  } else {
    checks.push(res(figBase, "pass", figuresTotal.n === 1 ? "La imagen tiene texto alternativo." : `Las ${figuresTotal.n} imágenes tienen texto alternativo.`));
  }

  const errors = checks.filter((c) => c.status === "fail" && c.severity === "error").length;
  const warnings = checks.filter((c) => c.status === "fail" && c.severity === "warning").length;
  const passed = checks.filter((c) => c.status === "pass").length;

  return {
    verdict: errors === 0 ? "approved" : "rejected",
    pageCount,
    summary: { passed, errors, warnings },
    checks,
  };
}
